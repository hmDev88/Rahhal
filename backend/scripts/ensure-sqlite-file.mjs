import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config();

const databaseUrl = process.env.DATABASE_URL || 'file:./dev.db';

if (!databaseUrl.startsWith('file:')) {
  process.exit(0);
}

const rawPath = databaseUrl.replace(/^file:/, '').replace(/^"|"$/g, '');
const schemaDir = path.join(process.cwd(), 'prisma');
const dbPath = path.isAbsolute(rawPath)
  ? rawPath
  : path.resolve(schemaDir, rawPath);

fs.mkdirSync(path.dirname(dbPath), { recursive: true });
fs.closeSync(fs.openSync(dbPath, 'a'));
