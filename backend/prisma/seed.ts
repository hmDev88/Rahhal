import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { seedPlaces } from '../src/database/seedData';

export async function seedDatabase(client: PrismaClient) {
  for (const place of seedPlaces) {
    await client.place.upsert({
      where: { id: place.id },
      update: place,
      create: place,
    });
  }
}

async function main() {
  const prisma = new PrismaClient();
  await seedDatabase(prisma);
  await prisma.$disconnect();
  console.log(`Seeded ${seedPlaces.length} RAHHAL places.`);
}

if (require.main === module) {
  main().catch(async (error) => {
    console.error(error);
    process.exit(1);
  });
}
