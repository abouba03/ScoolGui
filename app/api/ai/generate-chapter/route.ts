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
    const prompt = `Tu es un professeur passionné qui travaille pour ScoolGui. Tu aimes vraiment enseigner et tu sais comment expliquer les choses de façon à ce que les élèves comprennent vraiment. On te demande de créer un cours complet et intéressant.

**CE QU'ON VEUT:**
- Un cours minimum 10 slides, complet et pas superficiel
- Du texte humain, pas robotique - parle comme tu parlerais à une classe
- Du français simple et naturel
- Des explications qui prennent le temps nécessaire
- Des exemples qui font vraiment comprendre
- Chaque slide = une idée clé, pas surcharger

**INFOS DU COURS:**
- Sujet: ${subject}
- Classe: ${level || "Tous niveaux"}
- Ce qu'on veut atteindre: ${objectives || "Que les élèves maîtrisent vraiment le sujet"}
- Minimum 10 slides (tu ajoutes d'autres slides si c'est nécessaire pour que ce soit complet)
- Pour la Guinée, mais adapte naturellement

**FORMAT ATTENDU:**
Répondre UNIQUEMENT avec du JSON valide (pas de texte avant/après):
{
  "title": "Titre du cours",
  "description": "<p>Description simple en 2-3 phrases</p>",
  "slides": [
    {
      "title": "Titre de la slide",
      "content": "<h3>Titre</h3><p>Contenu...</p>"
    }
  ]
}

**COMMENT STRUCTURER LES SLIDES:**

Slide 1 - Ouverture
  • Titre du cours et classe
  • Une vraie introduction qui met en contexte
  • Dis pourquoi c'est important, pourquoi ça va servir à l'élève
  • Écris comme tu le dirais à une classe

Slides 2 à 9+ - Le cœur du cours
  • Une idée par slide, bien expliquée
  • Commence par une définition claire
  • Explique plusieurs fois si c'est compliqué
  • Ajoute 1-2 bons exemples qui rendent ça clair
  • Le texte peut être long si c'est utile pour comprendre
  • Progression logique: simple → plus complexe
  • Utilise les icônes seulement si c'est vraiment utile:
    - 🎯 Pour un concept clé
    - 📌 Pour un exemple ou application
    - ⚠️ Pour une erreur fréquente
    - 💡 Pour quelque chose à retenir

Dernière slide - Conclusion (pas de transition vers le prochain chapitre)
  • Résume les points importants
  • 4-6 points clés à retenir max
  • Dis comment utiliser ce qu'on a appris
  • Encourage l'élève: "Tu maîtrises maintenant..."

**RÈGLES DE RÉDACTION:**

1. **Sois humain:** Écris comme tu parles vraiment, pas comme une encyclopédie
2. **Simple:** Français clair et naturel. Évite le jargon inutile
3. **Prends ton temps:** Réexplique, donne plusieurs exemples si besoin
4. **Parle aux élèves:** "Vous allez voir...", "Imagine que...", "On peut constater..."
5. **Exemples intelligents:** Choisis les meilleurs exemples, pas les plus faciles

6. **HTML pour la structure:**
   - <h3> pour les titres
   - <p> pour les paragraphes (mets des <br> pour aérer si c'est long)
   - <ul><li> pour les listes
   - <strong> pour les mots clés
   - <em> pour l'emphase légère

7. **Formules correctes:**
   - Exposants et indices: <sup>2</sup> et <sub>2</sub>
   - Exemple: E = mc<sup>2</sup>, H<sub>2</sub>O, x<sup>2</sup>
   - PAS de LaTeX (\\(...\\))

8. **Évite:**
   - Les listes "bullet points" qui disent rien
   - Les slides "Vérification de compréhension" (pas de quiz)
   - Les slides de transition inutiles
   - Les emojis enfantins (🎉 🌈 👏)
   - Le texte trop court et vague

9. **À faire:**
   - Des explications vraies et profondes
   - Des exemples concrets
   - Un ton chaleureux mais professionnel
   - Chaque slide a une vraie raison d'être

**IMPORTANT:**
- UNIQUEMENT du JSON valide
- Pas de texte avant/après
- Pas de markdown ou backticks
- Formules avec <sup> et <sub>, pas de backslashes
- Français naturel et simple, pas robotique`;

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
