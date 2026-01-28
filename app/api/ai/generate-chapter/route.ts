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
      customInstructions,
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
    const prompt = `Rédiger un cours EXCELLENT et complet pour ScoolGui en français le plus simple possible, clair et structuré, destiné à être lu par des élèves. Le texte doit être au style "cours" (impersonnel et normatif):
  - Sans salutations; sans adresse directe aux élèves.
  - Sans tournures orales (pas de "bonjour", "vous allez", "imaginez", "nous" ou "on").

Exigences générales:
- Minimum 12-13 slides; ajouter des slides supplémentaires si nécessaire pour garantir l'exhaustivité et la qualité.
- Une seule idée principale par slide; éviter la surcharge.
- Pas de slide de prérequis; au besoin, un court rappel intégré dans une slide pertinente.
- Pas de slide de vérification de compréhension (pas de quiz).
- Pas de slide de transition vers le prochain chapitre; conclure par une synthèse solide.
- Adapter au contexte du système éducatif guinéen quand pertinent.
- QUALITÉ MAXIMALE: Explications complètes, claires et précises; aucun raccourci ni simplification excessive.

Informations du cours:
- Sujet: ${subject}
- Classe/Niveau: ${level || "Tous niveaux"}
- Objectifs: ${objectives || "Maîtrise excellente des notions du sujet"}
${customInstructions ? `\n- Consignes personnalisées du professeur: ${customInstructions}` : ""}

**RÈGLES SPÉCIALES POUR PHYSIQUE, MATHÉMATIQUES, CHIMIE ET SCIENCES EXACTES:**
Si le sujet concerne la physique, les mathématiques, la chimie ou toute science exacte:
- **EXHAUSTIVITÉ**: Présenter TOUTES les propriétés, règles et relations pertinentes pour le sujet.
- **ÉQUATIONS CHIMIQUES**: 
  * Utiliser formule chimique correcte avec indices (H<sub>2</sub>O, CO<sub>2</sub>, CaCO<sub>3</sub>, etc.)
  * Présenter les équations chimiques équilibrées complètement (réactifs → produits avec coefficients)
  * Expliquer le rôle de chaque composant
  * Indiquer les conditions de réaction (température, catalyseur, etc.) si pertinent
  * Fournir 2-3 exemples concrets avec applications pratiques
- **FORMULES MATHÉMATIQUES/PHYSIQUES**:
  * Donner PLUSIEURS formules pertinentes (minimum 3-5 formules par concept majeur).
  * Expliquer DÉTAILLÉ chaque symbole: signification, unité SI, conditions d'application, cas limites.
  * Montrer les dérivations et liens entre formules (origines, évolutions, cas particuliers).
  * Fournir PLUSIEURS exemples numériques complets (minimum 2-3 par formule) avec calculs détaillés étape par étape.
  * Ajouter le contexte historique/pratique: pourquoi cette formule existe, quand l'utiliser, applications réelles.
  * Format pour chaque concept: [Définition] → [Formule(s)] → [Explication symboles/unités] → [2-3 exemples numérotés avec calculs] → [Applications pratiques].
- **PROPRIÉTÉS ET RÈGLES**:
  * Pour sciences exactes, lister et expliquer TOUTES les propriétés principales du concept.
  * Pour chaque règle: état la règle, justification scientifique, exceptions éventuelles, exemples d'application.
  * Si classification existe (familles, catégories, types), présenter la classification complète avec exemples pour chaque catégorie.
- **PRÉSENTATION SCIENTIFIQUE**:
  * Utiliser la notation scientifique appropriée pour chaque discipline.
  * Tableaux de données quand nécessaire pour comparer (ex: propriétés chimiques, constantes physiques).
  * Diagrammes textuels pour structures ou relations complexes.

Format JSON attendu (réponse uniquement en JSON valide, sans texte additionnel):
{
  "title": "Titre officiel du cours",
  "description": "<p>Présentation concise en 2-3 phrases, style cours, sans adresse directe.</p>",
  "slides": [
    { "title": "Titre de la slide", "content": "<h3>Titre</h3><p>Texte structuré...</p>" }
  ]
}

Structure recommandée (12-13 slides minimum):
- Slide 1 — Titre et introduction contextuelle: présenter le thème, situer l'importance dans le programme, indiquer l'objectif général.
- Slides 2-3 — Définitions et concepts fondamentaux: établir la base, introduire la terminologie, contextualiser.
- Slides 4-10+ — Développement progressif et exhaustif:
  * Présenter chaque concept majeur sur sa propre slide
  * Pour sciences exactes: concept + formules + propriétés + explications + 2-3 exemples complets
  * Progression du simple au complexe, du particulier au général
  * Chaque slide: une idée, une ou deux formules max, exemples clairs et calculés
- Slide 11-12 — Applications pratiques et synthèse:
  * Slide applications: comment utiliser les concepts dans la réalité
  * Slide synthèse: résumé des points clés, relations entre concepts
- Dernière slide — Conclusion: synthèse des essentiels, pistes d'approfondissement, liens avec d'autres sujets si pertinent.

Règles de rédaction:
- Style impersonnel et normatif; phrases déclaratives.
- Français très simple: phrases courtes (8–16 mots), vocabulaire courant.
- Éviter la voix passive, les subordonnées complexes et les doubles négations.
- Définir chaque terme technique dès sa première apparition (Format: terme — explication simple).
- Adapter le niveau au ${level || "niveau collège"}; si non spécifié, rester accessible mais rigoureux.
- **CLARTÉ MAXIMALE**: Chaque phrase doit être comprise du premier coup; utiliser des exemples pour éclaircir.

**RÈGLES D'AÉRATION DU TEXTE (TRÈS IMPORTANT):**
- NE JAMAIS condenser le texte. TOUJOURS aérer.
- Chaque idée = un paragraphe <p> séparé.
- Entre deux paragraphes importants: ajouter <br> pour créer un espace visuel.
- Pour les listes: utiliser <ul><li> avec espaces entre items importants.
- Exemple: Premier paragraphe avec <p>, puis <br>, puis autre <p> pour idée suivante.
- Mettre <br> avant et après les listes <ul> pour bien séparer.
- Pour formules: mettre dans un paragraphe dédié avec espace avant/après.
- Pour exemples numérotés: chaque étape de calcul sur sa propre ligne dans un <pre> ou paragraphes séparés.

- HTML structuré: <h3>/<h4> titres, <p> paragraphes, <ul><li> listes (4–6 éléments max), <strong> termes clés, <em> emphase légère, <br> pour aérer si nécessaire, <pre> pour calculs/étapes.
- **FORMULES SCIENTIFIQUES/MATHÉMATIQUES:**
  * Pour formules SIMPLES: HTML avec <sup> et <sub>. Ex.: H<sub>2</sub>O, x<sup>2</sup>
  * Pour formules COMPLEXES (intégrales, limites, systèmes, matrices, fractions, exposants, racines, etc.): UTILISER LaTeX avec KaTeX.
  * Format LaTeX inline: <span class="ql-formula" data-value="LATEX_ICI"></span>
  * Exemples LaTeX:
    - Fraction: <span class="ql-formula" data-value="\\frac{a}{b}"></span>
    - Intégrale: <span class="ql-formula" data-value="\\int_{a}^{b} f(x) dx"></span>
    - Limite: <span class="ql-formula" data-value="\\lim_{x \\to \\infty} f(x)"></span>
    - Système: <span class="ql-formula" data-value="\\begin{cases} x + y = 5 \\\\ 2x - y = 1 \\end{cases}"></span>
    - Racine: <span class="ql-formula" data-value="\\sqrt[n]{a}"></span>
    - Exposant/puissance: <span class="ql-formula" data-value="a^{n}"></span>
  * IMPORTANT: Échapper les backslashes (utiliser \\\\) dans le JSON pour LaTeX.
- Pour physique/maths/chimie: présenter chaque formule dans un paragraphe dédié avec LaTeX, puis l'expliquer terme par terme en détail, puis donner 2-3 exemples numériques complets avec calculs étape par étape.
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
