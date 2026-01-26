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

    // Créer le prompt pour DeepSeek (style cours, non conversationnel)
    const prompt = `Rédiger un cours complet pour ScoolGui en français le plus simple possible, clair et structuré, destiné à être lu par des élèves. Le texte doit être au style "cours" (impersonnel et normatif):
  - Sans salutations; sans adresse directe aux élèves.
  - Sans tournures orales (pas de "bonjour", "vous allez", "imaginez", "nous" ou "on").

Exigences générales:
- Minimum 10 slides; ajouter des slides supplémentaires si nécessaire pour garantir l'exhaustivité.
- Une seule idée principale par slide; éviter la surcharge.
- Pas de slide de prérequis; au besoin, un court rappel intégré dans une slide pertinente.
- Pas de slide de vérification de compréhension (pas de quiz).
- Pas de slide de transition vers le prochain chapitre; conclure par une synthèse solide.
- Adapter au contexte du système éducatif guinéen quand pertinent.

Informations du cours:
- Sujet: ${subject}
- Classe/Niveau: ${level || "Tous niveaux"}
- Objectifs: ${objectives || "Maîtrise des notions du sujet"}

**RÈGLES SPÉCIALES POUR PHYSIQUE, MATHÉMATIQUES, CHIMIE:**
Si le sujet concerne la physique, les mathématiques ou la chimie:
- Donner PLUSIEURS formules pertinentes (minimum 3-5 formules par concept).
- Expliquer chaque formule en détail: signification de chaque symbole, unités, conditions d'application.
- Donner PLUSIEURS exemples concrets (minimum 2-3 exemples par formule) avec calculs détaillés étape par étape.
- Ajouter le contexte d'application: quand utiliser cette formule, pourquoi elle est importante.
- Montrer les liens entre les formules (dérivation, cas particuliers).
- Inclure des exemples numériques simples mais complets.
- Pour chaque formule: Format: [Formule en HTML] → Explication simple → Exemple chiffré → Application pratique.

Format JSON attendu (réponse uniquement en JSON valide, sans texte additionnel):
{
  "title": "Titre officiel du cours",
  "description": "<p>Présentation concise en 2-3 phrases, style cours, sans adresse directe.</p>",
  "slides": [
    { "title": "Titre de la slide", "content": "<h3>Titre</h3><p>Texte structuré...</p>" }
  ]
}

Structure recommandée:
- Slide 1 — Titre et introduction contextuelle: présenter le thème, situer l'importance dans le programme, indiquer l'objectif général.
- Slides 2 à 9+ — Développement progressif: définir, expliquer, illustrer, synthétiser; une idée par slide, progression du simple au complexe.
  * Pour physique/maths/chimie: chaque concept majeur doit avoir sa propre slide avec formule(s), explication détaillée, et 2-3 exemples.
- Dernière slide — Conclusion: synthèse des points essentiels, pistes d'application.

Règles de rédaction:
- Style impersonnel et normatif; phrases déclaratives.
- Français très simple: phrases courtes (8–16 mots), vocabulaire courant.
- Éviter la voix passive, les subordonnées complexes et les doubles négations.
- Définir chaque terme technique dès sa première apparition (Format: terme — explication simple).
- Adapter le niveau au ${level || "niveau collège"}; si non spécifié, rester accessible.
- HTML structuré: <h3>/<h4> titres, <p> paragraphes, <ul><li> listes (4–6 éléments max), <strong> termes clés, <em> emphase légère, <br> pour aérer si nécessaire.
- Formules scientifiques/mathématiques en HTML: utiliser <sup> (exposants) et <sub> (indices). Ex.: E = mc<sup>2</sup>, H<sub>2</sub>O, x<sup>2</sup>.
- Pour physique/maths/chimie: présenter chaque formule dans un paragraphe dédié, puis l'expliquer terme par terme, puis donner 2-3 exemples numériques complets.
- Ne pas utiliser LaTeX; écrire les fractions avec "/" ou en description.
- Icônes (🎯 📌 ⚠️ 💡 📝 ✅ 🔍) autorisées avec parcimonie pour signaler des éléments clés, sans excès.

Contraintes:
- Interdit: salutations, adresse directe, ton oral, injonctions aux élèves.
- Exiger: cohérence pédagogique, clarté, exhaustivité, une idée par slide.

Répondre uniquement avec un JSON valide.`;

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
