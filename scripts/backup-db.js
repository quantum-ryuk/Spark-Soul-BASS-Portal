import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db } from '../server/db.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const configuredPath = process.env.DATABASE_PATH || './data/spark-souls.sqlite';
const source = path.isAbsolute(configuredPath) ? configuredPath : path.resolve(root, configuredPath);
const backupDir = path.join(root, 'backups');
fs.mkdirSync(backupDir, { recursive: true });
const stamp = new Date().toISOString().replaceAll(':', '-').replaceAll('.', '-');
const destination = path.join(backupDir, `spark-souls-${stamp}.sqlite`);
await db.backup(destination);
console.log(`Database backup created: ${destination}`);
