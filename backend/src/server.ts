import { createApp } from './app';
import { prisma } from './database/prisma';

const port = Number(process.env.PORT ?? 4000);
const app = createApp(prisma);

const server = app.listen(port, () => {
  console.log(`RAHHAL backend listening on http://localhost:${port}`);
});

async function shutdown() {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
