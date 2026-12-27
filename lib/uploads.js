import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

export const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

const TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/avif': 'avif' };
export const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif' };
const MAX_SIZE = 10 * 1024 * 1024;

export function isFile(v) {
  return v && typeof v === 'object' && typeof v.arrayBuffer === 'function' && v.size > 0;
}

export function validateImage(file) {
  if (!TYPES[file.type]) throw new Error(`"${file.name}" — only PNG, JPG, WEBP images are allowed`);
  if (file.size > MAX_SIZE) throw new Error(`"${file.name}" is larger than 10 MB`);
}

export async function saveImage(file) {
  if (!isFile(file)) return null;
  validateImage(file);
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${TYPES[file.type]}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  return name;
}

export async function saveBuffer(buffer, ext) {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), buffer);
  return name;
}

export async function deleteImage(name) {
  if (!name) return;
  try {
    await fs.unlink(path.join(UPLOAD_DIR, path.basename(name)));
  } catch {}
}
