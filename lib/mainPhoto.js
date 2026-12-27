// Shared logic for saving the main product photo from the admin form.
import { claimBgJob, onBgJobDone } from './bgJobs';
import { replaceMainImage } from './products';
import { deleteImage, isFile, saveImage, validateImage } from './uploads';

/**
 * Form fields:
 *   main_image — a file (PNG as-is, or the original JPG)
 *   main_job   — id of a background-removal job for that JPG
 * Returns { name, pendingJob } — name is the file to store now (null = keep current photo).
 */
export async function resolveMainPhoto(fd) {
  const jobId = typeof fd.get('main_job') === 'string' ? fd.get('main_job') : '';
  if (jobId) {
    const ready = claimBgJob(jobId);
    if (ready) return { name: ready, pendingJob: null };
  }
  const file = fd.get('main_image');
  if (!isFile(file)) return { name: null, pendingJob: null };
  validateImage(file);
  return { name: await saveImage(file), pendingJob: jobId || null };
}

/** When the AI finishes later, swap the temporary original photo for the cut-out one. */
export function swapWhenReady(productId, pendingJob, tempName) {
  if (!pendingJob || !tempName) return;
  onBgJobDone(pendingJob, async (result) => {
    const old = await replaceMainImage(productId, result, tempName);
    await deleteImage(old ? old : result);
  });
}
