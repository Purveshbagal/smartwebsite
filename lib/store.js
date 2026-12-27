// Simple file database: all data lives in /data/db.json (photos stay in /uploads).
import fs from 'fs/promises';
import path from 'path';

const DIR = path.join(process.cwd(), 'data');
const FILE = path.join(DIR, 'db.json');
const EMPTY = { products: [], images: [], messages: [], customers: [], orders: [], seq: { products: 0, images: 0, messages: 0, customers: 0, orders: 0 } };

async function load() {
  try {
    const data = JSON.parse(await fs.readFile(FILE, 'utf8'));
    return { ...structuredClone(EMPTY), ...data, seq: { ...EMPTY.seq, ...data.seq } };
  } catch (e) {
    if (e.code === 'ENOENT') return structuredClone(EMPTY);
    throw e;
  }
}

async function save(db) {
  await fs.mkdir(DIR, { recursive: true });
  const json = JSON.stringify(db, null, 2);
  const tmp = `${FILE}.tmp`;
  await fs.writeFile(tmp, json);
  try {
    await fs.rename(tmp, FILE);
  } catch {
    // Windows can briefly lock the file; fall back to a direct write.
    await fs.writeFile(FILE, json);
    await fs.rm(tmp, { force: true });
  }
}

export function readDb() {
  return load();
}

// Writes are queued one after another so two saves never overwrite each other.
const g = globalThis;
g.__scQueue ??= Promise.resolve();

export function updateDb(fn) {
  const run = g.__scQueue.then(async () => {
    const db = await load();
    const result = await fn(db);
    await save(db);
    return result;
  });
  g.__scQueue = run.catch(() => {});
  return run;
}

export function nextId(db, table) {
  db.seq[table] = (db.seq[table] || 0) + 1;
  return db.seq[table];
}
