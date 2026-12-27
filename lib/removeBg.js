// Automatic background removal for the main product photo.
// The heavy AI work runs in a separate low-priority process (worker/remove-bg-worker.mjs),
// so the website and admin panel stay fast while a photo is being processed.
import { fork } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const IDLE_MS = 10 * 60 * 1000; // stop the worker (and free ~1 GB RAM) after 10 idle minutes
// Built at runtime so the bundler does not try to bundle the worker file.
const WORKER_PARTS = ['worker', 'remove-bg-worker.mjs'];
const workerPath = () => path.join(/*turbopackIgnore: true*/ process.cwd(), ...WORKER_PARTS);

// The worker outlives hot reloads, so replace it when its code changes; otherwise old and new code
// disagree on the message format. Bump PROTOCOL if the message handling in this file changes.
const PROTOCOL = 2;
function workerVersion() {
  try {
    return `${PROTOCOL}:${fs.statSync(workerPath()).mtimeMs}`;
  } catch {
    return String(PROTOCOL);
  }
}

const g = globalThis;

function getWorker() {
  const version = workerVersion();
  const old = g.__scBgWorker;
  if (old?.connected) {
    if (old.version === version) return old;
    if (!old.pending?.size) old.kill(); // if busy, it finishes its photo and then stops when idle
  }

  const w = fork(workerPath(), [], {
    cwd: process.cwd(),
    serialization: 'advanced',
    stdio: ['ignore', 'inherit', 'inherit', 'ipc'],
  });
  try {
    os.setPriority(w.pid, os.constants.priority.PRIORITY_BELOW_NORMAL);
  } catch {}
  w.version = version;
  w.pending = new Map();
  w.seq = 0;

  w.on('message', (m) => {
    const p = w.pending.get(m?.id);
    if (!p) return;
    w.pending.delete(m.id);
    if (m.ok) p.resolve({ data: Buffer.from(m.data), cutEdges: m.cutEdges || [] });
    else p.reject(new Error(m.error));
    scheduleIdleStop(w);
  });
  w.on('exit', () => {
    for (const p of w.pending.values()) p.reject(new Error('Background-removal worker stopped'));
    w.pending.clear();
    if (g.__scBgWorker === w) g.__scBgWorker = null;
  });

  g.__scBgWorker = w;
  scheduleIdleStop(w);
  return w;
}

function scheduleIdleStop(w) {
  clearTimeout(w.idleTimer);
  w.idleTimer = setTimeout(() => {
    if (!w.pending.size) w.kill();
  }, IDLE_MS);
  w.idleTimer.unref?.();
}

/**
 * Takes any photo buffer → { data: trimmed transparent WebP buffer, cutEdges: ['bottom', …] }.
 * cutEdges lists photo edges where the product itself was cut off by the camera framing.
 */
export function removeBackgroundFromPhoto(buffer) {
  const w = getWorker();
  const id = ++w.seq;
  clearTimeout(w.idleTimer);
  return new Promise((resolve, reject) => {
    w.pending.set(id, { resolve, reject });
    w.send({ type: 'run', id, data: buffer });
  });
}

/** Starts the worker and loads the AI model early, so the first photo is faster. */
export function warmUpBackgroundModel() {
  try {
    getWorker().send({ type: 'warm' });
  } catch (e) {
    console.warn('[remove-bg] could not start worker:', e.message);
  }
}
