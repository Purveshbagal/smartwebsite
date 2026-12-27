// Background-removal jobs. The AI takes up to ~1–2 minutes on a slow PC, so it runs in the
// background while the admin keeps filling the form. Jobs run one at a time and live in memory.
import crypto from 'crypto';
import { removeBackgroundFromPhoto } from './removeBg';
import { deleteImage, saveBuffer } from './uploads';

const g = globalThis;
g.__scJobs ??= new Map();
g.__scJobQueue ??= Promise.resolve();
const jobs = g.__scJobs;

const UNCLAIMED_TTL = 2 * 60 * 60 * 1000; // results nobody saved are deleted after 2 hours

export function startBgJob(buffer) {
  const id = crypto.randomUUID();
  const job = { id, status: 'queued', result: null, error: null, claimed: false, listeners: [], started: Date.now() };
  jobs.set(id, job);

  g.__scJobQueue = g.__scJobQueue.then(async () => {
    job.status = 'working';
    job.started = Date.now();
    try {
      const out = await removeBackgroundFromPhoto(buffer);
      job.cutEdges = out.cutEdges;
      job.result = await saveBuffer(out.data, 'webp');
      job.status = 'done';
    } catch (e) {
      console.error('[remove-bg]', e);
      job.status = 'error';
      job.error = 'Could not remove background';
    }
    job.ms = Date.now() - job.started;
    for (const fn of job.listeners.splice(0)) await Promise.resolve(fn(job)).catch((e) => console.error(e));

    setTimeout(() => {
      if (!job.claimed && job.result) deleteImage(job.result);
      jobs.delete(id);
    }, UNCLAIMED_TTL).unref?.();
  });
  return id;
}

export function getBgJob(id) {
  const job = jobs.get(id);
  if (!job) return null;
  const ahead = [...jobs.values()].filter((j) => (j.status === 'queued' || j.status === 'working') && j.started < job.started).length;
  return { id, status: job.status, result: job.result, error: job.error, cutEdges: job.cutEdges || [], ahead };
}

/** Marks the result as used (so it is not cleaned up) and returns the file name if ready. */
export function claimBgJob(id) {
  const job = jobs.get(id);
  if (!job || job.status !== 'done') return null;
  job.claimed = true;
  return job.result;
}

/** Calls fn(result) once the job finishes successfully (immediately if it already has). */
export function onBgJobDone(id, fn) {
  const job = jobs.get(id);
  if (!job) return false;
  const run = (j) => {
    if (j.status === 'done' && j.result) {
      j.claimed = true;
      return fn(j.result);
    }
  };
  if (job.status === 'done' || job.status === 'error') run(job);
  else job.listeners.push(run);
  return true;
}
