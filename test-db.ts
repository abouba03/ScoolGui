// test-db.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    const result = await prisma.$queryRaw`SELECT NOW()`;
    console.log('✅ Connexion réussie ! Heure actuelle dans la DB :', result);
  } catch (error: any) {
    console.error('❌ Connexion échouée :', error?.message || error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
