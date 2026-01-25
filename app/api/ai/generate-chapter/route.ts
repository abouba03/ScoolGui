import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";
import { callDeepSeek } from "@/lib/deepseek-api";

export async function POST(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Vérifier que l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { clerkId },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await req.json();
    const {
      chapterId,
      courseId,
      subject,
      level,
      objectives,
      numberOfSlides = 10,
    } = body;

    // Validation
    if (!chapterId || !courseId || !subject) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Vérifier que le chapitre existe
    const chapter = await prisma.virtualCourseChapter.findUnique({
      where: { id: chapterId, courseId },
    });

    if (!chapter) {
      return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
    }

    // Créer le prompt pour DeepSeek
    const prompt = `Tu es un excellent professeur ScoolGui qui conçoit des chapitres de cours en slides pour le système éducatif guinéen.

**MISSION:** Créer un chapitre pédagogique complet en slides avec des explications approfondies et une progression logique.

**INFORMATIONS DU CHAPITRE:**
- Sujet: ${subject}
- Classe: ${level || "Non spécifié"}
- Objectifs pédagogiques: ${objectives || "Comprendre et maîtriser le sujet"}
- Nombre de slides: ${numberOfSlides}
- Programme: Système éducatif guinéen

**FORMAT JSON ATTENDU:**
{
  "title": "Titre officiel du chapitre (clair et académique)",
  "description": "<p>Présentation concise du chapitre en <strong>2-3 phrases maximum</strong>, expliquant le contenu et son importance dans le programme.</p>",
  "slides": [
    {"title": "Introduction au chapitre", "content": "..."},
    {"title": "Objectifs d'apprentissage", "content": "..."},
    {"title": "Notion 1...", "content": "..."}
  ]
}

**STRUCTURE OBLIGATOIRE DES SLIDES:**

Slide 1 — Titre du chapitre
   - Titre officiel et classe
   - Contexte général

Slide 2 — Introduction
   - Mise en contexte du chapitre
   - Pourquoi ce chapitre est important
   - À quoi il va servir
   - Texte fluide et motivant, pas de liste

Slide 3 — Objectifs d'apprentissage
   - "À la fin de ce chapitre, l'élève sera capable de :"
   - Liste claire avec <ul><li>Comprendre...</li><li>Expliquer...</li></ul>

Slide 4 — Rappels/Prérequis (si pertinent)
   - Notions précédentes nécessaires
   - Brève explication

Slides 5-${numberOfSlides - 3} — Explication progressive (LE CŒUR)
   - UNE idée clé par slide
   - Explication DÉTAILLÉE et PÉDAGOGIQUE
   - Phrases longues AUTORISÉES si elles aident à comprendre
   - Reformulation et réexplication si nécessaire
   - Exemple clair (choisir le MEILLEUR exemple, pas forcément guinéen)
   - Ton oral : "Prenons le temps de bien comprendre..."
   
   Slides spéciales à intégrer (STYLE PROFESSIONNEL ENGAGEANT):
   - 🎯 Objectif principal / Point clé à atteindre
   - 📌 Notion importante / Concept fondamental
   - ⚠️ Attention / Erreur fréquente ou piège à éviter
   - 💡 À retenir / Point essentiel
   - 📝 Exemple pratique / Application concrète
   - ✅ Vérification de compréhension
   - 🔍 Analyse approfondie / Étude détaillée

Slide ${numberOfSlides - 2} — Exemple détaillé
   - Exemple concret expliqué pas à pas
   - Lien direct avec la notion

Slide ${numberOfSlides - 1} — Synthèse
   - Résumé des points clés
   - Notions essentielles à retenir

Slide ${numberOfSlides} — Transition
   - Lien avec le prochain chapitre
   - Ce que l'élève va découvrir ensuite

**RÈGLES D'ÉCRITURE (IMPÉRATIF):**

1. **Profondeur > Brièveté:** Des phrases longues sont acceptées si elles clarifient
2. **Ton du "bon professeur":** Expliquer comme à l'oral, prendre le temps, anticiper les incompréhensions
3. **Exemples intelligents:** Choisir l'exemple qui rend la notion la plus évidente (universel et académique)
4. **Progression pédagogique:** définition → compréhension → application → consolidation
5. **Auto-suffisant:** L'élève doit comprendre sans aide extérieure
6. **Lisible à voix haute:** Le texte doit pouvoir être lu naturellement
7. **HTML structuré professionnel:** 
   - <h3> pour les titres principaux
   - <h4> pour les sous-titres
   - <p> pour les paragraphes (bien espacés)
   - <ul><li> pour les listes
   - <strong> pour les termes clés
   - <em> pour l'emphase légère
   - <div class="callout-info"> ou <div class="callout-warning"> pour les encadrés
8. **Formules mathématiques/scientifiques:**
   - IMPORTANT: Utiliser des balises HTML <sup> et <sub> pour les formules
   - Exemples de notation correcte:
     * Mathématiques: x<sup>2</sup>, a<sub>n</sub>, √x, fraction a/b
     * Physique: E = mc<sup>2</sup>, F = ma, v = d/t
     * Chimie: H<sub>2</sub>O, CO<sub>2</sub>, 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O
   - Pour des formules complexes, les écrire clairement en HTML structuré
   - NE PAS utiliser LaTeX (\\( \\) ou \\[ \\]) car cela cause des erreurs de parsing JSON
9. **Icônes professionnelles contextuelles:** 
   - Utiliser des icônes pertinentes pour structurer : 🎯 📌 ⚠️ 💡 📝 ✅ 🔍 📊 🌍 🔬 ⚡ 🏛️
   - Les placer stratégiquement (pas sur chaque ligne)
   - Privilégier la clarté à la décoration
   - Exemples d'usage intelligent :
     * "🎯 Objectif principal : Comprendre..."
     * "⚠️ Attention : Ne pas confondre..."
     * "💡 Point clé : Cette notion..."
     * "🔍 Analyse : Examinons de plus près..."
   - NE PAS utiliser de badges textuels [OBJECTIF], [FOCUS], etc.
10. **Mise en page claire:** Utiliser des sauts de ligne <br> si nécessaire pour aérer

**QUALITÉ SCOOLGUI (STYLE ACADÉMIQUE ENGAGEANT):**

✗ Slide moyen: "Définition courte, exemple rapide, on passe"
✗ Slide enfantin: "🎉🌈 Super! Bravo! 👏✨" (à éviter)
✗ Formule incorrecte: "E = mc2" (sans exposant) ou avec LaTeX \\( \\) (cause erreur JSON)
✓ Slide ScoolGui: "Définition expliquée avec 🎯 objectif clair, formules HTML E = mc<sup>2</sup>, H<sub>2</sub>O, transitions logiques, structurer (revient a la ligne si necessaire)"

**RAPPELS ESSENTIELS:**
- Chaque slide = UNE idée, bien structurer (revient a la ligne si necessaire)
- Compréhension prioritaire
- Respecter le programme d'étude guinéen
- Explications calmes et logiques
- Pas de contenu générique
- Style professionnel mais engageant
- Icônes contextuelles (🎯 📌 ⚠️ 💡 📝 ✅ 🔍) utilisées avec parcimonie
- Formules HTML uniquement: <sup> <sub> (PAS de LaTeX \\( \\) ou \\[ \\])
- Pas de badges textuels [FOCUS], [OBJECTIF], etc.
- Éviter les emojis enfantins (🎉 🌈 👏 ✨ 🥳)

**IMPORTANT:** Réponds UNIQUEMENT avec le JSON valide (pas de markdown, pas de backticks). Formules avec <sup> et <sub>, pas de backslashes.`;

    console.log("[AI_GENERATE_CHAPTER] Calling DeepSeek...");

    // Appeler DeepSeek avec plus de tokens pour un contenu complet
    const response = await callDeepSeek(prompt, { timeoutMs: 90000 });

    let generatedContent;
    try {
      // Essayer de parser la réponse
      const content = response.parsed?.choices?.[0]?.message?.content || response.raw;
      
      // Nettoyer la réponse si elle contient du texte avant/après le JSON
      let jsonContent = content.trim();
      
      // Extraire le JSON entre { et }
      const jsonStart = jsonContent.indexOf("{");
      const jsonEnd = jsonContent.lastIndexOf("}");
      
      if (jsonStart !== -1 && jsonEnd !== -1) {
        jsonContent = jsonContent.substring(jsonStart, jsonEnd + 1);
      }

      // Parser le JSON (qui peut contenir des \n échappés)
      generatedContent = JSON.parse(jsonContent);

      // Validation du format
      if (!generatedContent.title || !generatedContent.description || !Array.isArray(generatedContent.slides)) {
        throw new Error("Invalid response format from AI");
      }

      // Vérifier qu'il y a au moins une slide
      if (generatedContent.slides.length === 0) {
        throw new Error("No slides generated");
      }

    } catch (parseError: any) {
      console.error("[AI_GENERATE_CHAPTER] Parse error:", parseError.message);
      console.error("[AI_GENERATE_CHAPTER] Raw response:", response.raw?.substring(0, 500));
      
      // Essayer un parsing plus agressif en cas d'échec
      try {
        const content = response.parsed?.choices?.[0]?.message?.content || response.raw;
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        
        if (jsonMatch) {
          generatedContent = JSON.parse(jsonMatch[0]);
          
          if (generatedContent.title && generatedContent.description && Array.isArray(generatedContent.slides)) {
            console.log("[AI_GENERATE_CHAPTER] Recovered with aggressive parsing");
          } else {
            throw new Error("Invalid format after recovery");
          }
        } else {
          throw new Error("No JSON found");
        }
      } catch (recoveryError) {
        return NextResponse.json(
          { 
            error: "L'IA a généré une réponse invalide. Réessayez.",
            details: parseError.message,
          },
          { status: 500 }
        );
      }
    }

    console.log("[AI_GENERATE_CHAPTER] Content generated successfully");

    // Mettre à jour le chapitre avec le contenu généré
    // Convertir les slides en HTML complet
    const slideContent = {
      slides: generatedContent.slides.map((slide: any) => {
        // Créer un HTML formaté pour chaque slide
        return `<div class="slide-content">
  <h2 class="slide-title" style="font-size: 1.5rem; font-weight: bold; margin-bottom: 1rem; color: #1f2937;">${slide.title}</h2>
  <div class="slide-body" style="line-height: 1.6;">${slide.content}</div>
</div>`;
      }),
    };

    const updatedChapter = await prisma.virtualCourseChapter.update({
      where: { id: chapterId },
      data: {
        title: generatedContent.title,
        description: generatedContent.description,
        slideContent: slideContent,
        displayType: "SLIDES", // Forcer le type SLIDES
      },
    });

    console.log("[AI_GENERATE_CHAPTER] Chapter updated successfully");

    return NextResponse.json({
      success: true,
      data: {
        title: generatedContent.title,
        description: generatedContent.description,
        slidesCount: generatedContent.slides.length,
        chapter: updatedChapter,
      },
    });

  } catch (error: any) {
    console.error("[AI_GENERATE_CHAPTER] Error:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error.message },
      { status: 500 }
    );
  }
}
