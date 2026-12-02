import { getUserFullContext } from "@/lib/user-context";
import { NextRequest, NextResponse } from "next/server";
import callDeepSeek from '@/lib/deepseek-api'
import fs from 'fs'
import { getMentorAccess, mentorAccessError } from "@/lib/mentor-access";

// Heuristics: treat very short or single-word answers as ambiguous and ask for clarification
function isAmbiguousMessage(text: string) {
  if (!text) return true
  const t = text.trim()
  if (t.length <= 3) return true
  // single-word common short replies
  if (/^\p{L}{1,6}$/u.test(t) && !/\s/.test(t)) return true
  // numeric-only or tiny tokens
  if (/^[0-9]+$/.test(t)) return true
  return false
}

// Basic normalization to improve KaTeX/chemical subscripts rendering.
// - Wraps common chemical formulas like H2O -> $H_2O$ (only isolated tokens)
// - Wraps simple math tokens like x^2, x_2 into $x^2$ when standalone
function normalizeMathAndChemistry(reply: string) {
  if (!reply || typeof reply !== 'string') return reply

  // do not touch existing math or code blocks
  // keep track of ranges inside $...$ or ``` code blocks to avoid double-wrapping
  const protectedRanges: Array<[number, number]> = []
  // find inline $...$
  for (const m of reply.matchAll(/\$(?:[^$]|\\\$)+\$/g)) {
    protectedRanges.push([m.index || 0, (m.index || 0) + m[0].length])
  }
  // find code fences ```...```
  for (const m of reply.matchAll(/```[\s\S]*?```/g)) {
    protectedRanges.push([m.index || 0, (m.index || 0) + m[0].length])
  }

  function isProtected(i: number) {
    return protectedRanges.some(([s, e]) => i >= s && i < e)
  }

  // token-level replacement: only replace tokens not inside protected ranges
  const tokenRegex = /\b([A-Z][a-z]?\d+[A-Za-z0-9]*)\b|\b([a-zA-Z]+(?:[\^_]\d+)+)\b/g
  let out = ''
  let lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = tokenRegex.exec(reply)) !== null) {
    const idx = m.index
    if (isProtected(idx)) continue
    out += reply.slice(lastIndex, idx)
    const token = m[0]
    // chemical-like token (starts with capital letter and has digits)
    if (/^[A-Z][a-z]?\d/.test(token)) {
      // transform H2O -> $H_2O$ (add underscore before digits)
      const transformed = token.replace(/([A-Za-z]+)(\d+)/g, (_: string, p1: string, p2: string) => `${p1}_${p2}`)
      out += `$${transformed}$`
    } else if (/[\^_]\d+/.test(token)) {
      out += `$${token}$`
    } else {
      out += token
    }
    lastIndex = idx + token.length
  }
  out += reply.slice(lastIndex)

  return out
}

export async function POST(req: NextRequest) {
  try {
    const { message, history, classId } = await req.json();

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json({ error: "Message invalide" }, { status: 400 });
    }
    if (typeof classId !== "string" || !classId) {
      return NextResponse.json({ error: "Classe virtuelle requise." }, { status: 400 });
    }

    const access = await getMentorAccess(classId);
    if (!access.authorized) {
      const result = mentorAccessError(access.user, access.classroom);
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    const userContext = await getUserFullContext(access.user!.id, classId);

    // Ensure the userContext actually matches the requested classId
    if (classId && userContext?.virtualClassroom && String(userContext.virtualClassroom.id) !== String(classId)) {
      return NextResponse.json({ error: "Le contexte fourni ne correspond pas à cette classe virtuelle" }, { status: 400 })
    }

    // If the message is too short or ambiguous, ask a clarifying question before calling the LLM
    if (isAmbiguousMessage(message)) {
      const sample = message.trim()
      const clar = sample ? `Ta question est courte ("${sample}"). Peux-tu préciser ce que tu veux dire, par exemple: quel chapitre, quel exercice ou quel résultat tu attends ?` : 'Peux-tu préciser ta question (ex: chapitre, exercice, point précis) ?'
      return NextResponse.json({ reply: `Petite précision nécessaire : ${clar}` })
    }

    // Construire le prompt contextuel spécifique à ScoolGui et à l'éducation guinéenne
    const systemPrompt = `
Tu es **ScoolMentor**, un assistant IA pour la plateforme **ScoolGui**, dédiée aux élèves du système éducatif guinéen.
Ta mission est d'aider les élèves à progresser dans leurs cours, devoirs, examens (CEP, BEPC, BAC), et défis éducatifs.
Voici le contexte de l'élève : (un résumé du contexte est joint séparément)

📝 **Instructions :**
- Donne des réponses pédagogiques claires et bienveillantes.
- Adapte ton langage au niveau de l'élève (collège, lycée...).
- Encourage l'élève à persévérer.
- Propose si possible des exemples simples et concrets adaptés à la Guinée.
- Réponds toujours en français, au format **Markdown**, de manière structurée (titres, listes, exemples).
- Si la question n'est pas liée à l'éducation, recentre poliment la discussion.

Voici l'historique de la conversation (utile pour garder le contexte) :
`;

    // Historique formaté
    const formattedHistory = Array.isArray(history)
      ? history.filter(
          (msg: { role: "user" | "mentor"; text: string }) =>
            msg.text && typeof msg.text === "string" && msg.text.trim()
        ).map(
          (msg: { role: "user" | "mentor"; text: string }) => ({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.text }]
          })
        )
      : [];

  // Build a single prompt string for DeepSeek (keep it concise)
    const safeContext = JSON.stringify(userContext, null, 2).slice(0, 8000)
    // Add an explicit, compact list of the virtual course IDs and titles for this class
    const courseList = Array.isArray(userContext?.virtualCourses)
      ? userContext.virtualCourses.map((c: any) => `- ${c.id} | ${c.title}`).join('\n')
      : ''

    const fullPrompt = `${systemPrompt}\n\nContexte de l'élève (résumé):\n${safeContext}\n\nCours dans cette classe (ID | titre):\n${courseList}\n\nHistorique:\n${formattedHistory.map(h=>JSON.stringify(h)).join('\n')}\n\nQuestion élève:\n${message}`

    // Call DeepSeek helper
    let deepseekResult: any = null
    try {
      try { fs.appendFileSync('deepseek-debug.log', `[${new Date().toISOString()}] DeepSeek prompt length=${fullPrompt.length}\n`) } catch(e){}
      deepseekResult = await callDeepSeek(fullPrompt, { timeoutMs: 10000 })
    } catch (e: any) {
      try { fs.appendFileSync('deepseek-debug.log', `[${new Date().toISOString()}] callDeepSeek error: ${String(e)}\n`) } catch(e){}
      return NextResponse.json({ error: 'Erreur lors de la génération de la réponse' }, { status: 500 })
    }

    // Extract reply robustly from DeepSeek result
    let reply = ''
    try {
      if (deepseekResult?.parsed && typeof deepseekResult.parsed === 'object') {
        const p = deepseekResult.parsed
        const choices = p.choices || p.outputs || p.candidates || null
        if (Array.isArray(choices) && choices[0]) {
          reply = choices[0].message?.content || choices[0].content || choices[0].text || choices[0]
        } else if (p.reply) reply = p.reply
      }
      if (!reply && deepseekResult?.raw) reply = String(deepseekResult.raw)
    } catch (e) {
      reply = ''
    }

    // Post-process reply to improve math/chemistry rendering
    try {
      reply = normalizeMathAndChemistry(String(reply || ''))
    } catch (e) {
      // ignore normalization errors
    }

    if (!reply) reply = "Je n'ai pas bien compris ta question. Peux-tu préciser ?"
    return NextResponse.json({ reply })
  } catch (error) {
    console.error("Erreur serveur dans l'API mentor:", error);
    return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 });
  }
}
