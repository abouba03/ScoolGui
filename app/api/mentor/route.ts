import { getUserFullContext } from "@/lib/user-context";
import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_URL = process.env.NEXT_PUBLIC_CHAT_API_URL as string;

export async function POST(req: NextRequest) {
  try {
    const { message, history, userId, classId } = await req.json();

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json({ error: "Message invalide" }, { status: 400 });
    }

    // Charger le contexte complet de l'élève
    const userContext = await getUserFullContext(userId, classId);

    // Construire le prompt contextuel spécifique à ScoolGui et à l'éducation guinéenne
    const systemPrompt = `
Tu es **ScoolMentor**, un assistant IA pour la plateforme **ScoolGui**, dédiée aux élèves du système éducatif guinéen.
Ta mission est d'aider les élèves à progresser dans leurs cours, devoirs, examens (CEP, BEPC, BAC), et défis éducatifs.
Voici le contexte de l'élève :

${JSON.stringify(userContext, null, 2)}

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

    // Construire le payload
    const payload = {
      contents: [
        { role: "user", parts: [{ text: systemPrompt }] },
        ...formattedHistory,
        { role: "user", parts: [{ text: message }] }
      ]
    };

    // Appel API à Gemini
    const geminiResponse = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!geminiResponse.ok) {
      console.error("Erreur Gemini:", await geminiResponse.text());
      return NextResponse.json(
        { error: "Erreur lors de la réponse du mentor IA" },
        { status: 500 }
      );
    }

    const geminiData = await geminiResponse.json();
    const reply =
      geminiData.candidates?.[0]?.content?.parts?.[0]?.text ||
      geminiData.reply ||
      "Je n'ai pas bien compris ta question. Peux-tu préciser ?";

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Erreur serveur dans l'API mentor:", error);
    return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 });
  }
}
