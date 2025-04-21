const { PrismaClient } = require("@prisma/client");

const database = new PrismaClient();

async function main() {
    try {
        // Supprimer toutes les catégories existantes
        await database.category.deleteMany();
        console.log("Anciennes catégories supprimées avec succès.");

        // Liste des nouvelles catégories à créer
        const categories = [
            { name: "Anglais" },
            { name: "Biologie" },
            { name: "Chimie" },
            { name: "Economie" },
            { name: "Éducation civique et morale" },
            { name: "Français" },
            { name: "Geologie" },
            { name: "Géographie" },
            { name: "Grammaire" },
            { name: "Histoire" },
            { name: "Informatique" },
            { name: "Mathématiques" },
            { name: "Philosophie" },
            { name: "Physique" },
            { name: "Sciences" },
            { name: "Voir les autres" }
        ];

        const classes = [
            { nom: "6ème" },
            { nom: "7ème" },
            { nom: "8ème" },
            { nom: "8ème" },
            { nom: "9ème" },
            { nom: "10ème" },
            { nom: "11ème SS" },
            { nom: "11ème SE" },
            { nom: "11ème SM" },
            { nom: "12ème SS" },
            { nom: "12ème SE" },
            { nom: "12ème SM" },
            { nom: "Terminal SS" },
            { nom: "Terminal SE" },
            { nom: "Terminal SM" },
            { nom: "Autre" },

          ];

          for (const classe of classes) {
            await database.classe.upsert({
              where: { nom: classe.nom },
              update: {},
              create: { nom: classe.nom }
            });
            console.log(`Classe '${classe.nom}' créée.`);
          }

        // Créer les nouvelles catégories
        for (const category of categories) {
            await database.category.create({
                data: category
            });
            console.log(`Catégorie '${category.name}' créée.`);
        }

        console.log("Seeding terminé avec succès. Toutes les catégories ont été remplacées.");
    } catch (error) {
        console.log("Erreur lors du remplacement des catégories", error);
    } finally {
        await database.$disconnect();
    }
}

main();