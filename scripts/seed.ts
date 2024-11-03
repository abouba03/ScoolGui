const { PrismaClient } = require("@prisma/client");

const database = new PrismaClient();

async function main() {
    try {
        const categories = [
            { name: "Français" },
            { name: "Mathématiques" },
            { name: "Éducation civique et morale (ECM)" },
            { name: "Sciences naturelles" },
            { name: "Initiation aux langues locales" },
            { name: "Lecture et écriture" },

            { name: "Histoire" },
            { name: "Géographie" },
            { name: "Physique" },
            { name: "Chimie" },
            { name: "Sciences de la Vie et de la Terre (SVT)" },
            { name: "Économie de base" },
            { name: "Anglais" },
            { name: "Arts plastiques" },

            { name: "Philosophie" },
            { name: "Sciences économiques" },
            { name: "Biologie" },
            { name: "Informatique" },
            { name: "Gestion de l'entreprise" },
            { name: "Techniques commerciales" },
            { name: "Sciences sociales" },
            { name: "Éducation physique et sportive (EPS)" },
        ];

        for (const category of categories) {
            const existingCategory = await database.category.findUnique({
                where: { name: category.name }
            });
            if (!existingCategory) {
                await database.category.create({
                    data: category
                });
                console.log(`Catégorie '${category.name}' ajoutée avec succès.`);
            } else {
                console.log(`La catégorie '${category.name}' existe déjà.`);
            }
        }

        console.log("Seeding terminé avec succès.");
    } catch (error) {
        console.log("Erreur lors du semis des catégories de base de données", error);
    } finally {
        await database.$disconnect();
    }
}

main();
