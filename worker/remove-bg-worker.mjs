// Background-removal worker — runs in its own process so the website never freezes.
// Uses the BiRefNet-lite AI model (MIT licence). Model files live in /.models
// (downloaded once from Hugging Face if missing). Started by lib/removeBg.js.
import fs from 'fs';
import os from 'os';
import path from 'path';
import sharp from 'sharp';
import ort from 'onnxruntime-node';

const MODEL_ID = 'onnx-community/BiRefNet_lite-ONNX';
const MODELS_DIR = path.join(process.cwd(), '.models');
// Same model with its slow "deformable conv" parts replaced by the native DeformConv op:
// identical output, ~10× faster and far less RAM. Made by scripts/make-fast-bg-model.py.
const FAST_MODEL = path.join(MODELS_DIR, 'birefnet-lite-fast.onnx');
const ORIGINAL_MODEL = path.join(MODELS_DIR, MODEL_ID, 'onnx', 'model.onnx');
const MODEL_SIZE = 1024; // the model only accepts 1024×1024
const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];
// Physical cores only — hyper-threads make this model slower, not faster.
const THREADS = Math.max(2, Math.ceil((os.availableParallelism?.() ?? os.cpus().length) / 2));

/** Downloads the original model from Hugging Face (only if it is not on disk yet). */
async function downloadOriginalModel() {
  const { AutoModel, env } = await import('@huggingface/transformers');
  env.localModelPath = MODELS_DIR;
  env.cacheDir = MODELS_DIR;
  env.allowRemoteModels = true;
  const model = await AutoModel.from_pretrained(MODEL_ID, { dtype: 'fp32' });
  await model.dispose?.();
}

const g = globalThis;
async function getSession() {
  g.__scBgSession ??= (async () => {
    let file = FAST_MODEL;
    if (!fs.existsSync(file)) {
      console.warn('[remove-bg] fast model missing — using the original (slow) model. See README.');
      if (!fs.existsSync(ORIGINAL_MODEL)) await downloadOriginalModel();
      file = ORIGINAL_MODEL;
    }
    return ort.InferenceSession.create(file, { intraOpNumThreads: THREADS, graphOptimizationLevel: 'all' });
  })().catch((e) => {
    g.__scBgSession = null; // allow retry next time
    throw e;
  });
  return g.__scBgSession;
}

/** Returns a w×h alpha mask (0–255) for the main object in the photo. */
async function predictMask(input, w, h) {
  const session = await getSession();
  const N = MODEL_SIZE;
  const { data } = await sharp(input).resize(N, N, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = N * N;
  const f = new Float32Array(3 * px);
  for (let i = 0; i < px; i++) for (let c = 0; c < 3; c++) f[c * px + i] = (data[i * 3 + c] / 255 - MEAN[c]) / STD[c];

  const out = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', f, [1, 3, N, N]) });
  const logits = out[session.outputNames[0]].data;
  const small = Buffer.alloc(px);
  for (let i = 0; i < px; i++) small[i] = Math.round(255 / (1 + Math.exp(-logits[i])));

  const { data: big, info } = await sharp(small, { raw: { width: N, height: N, channels: 1 } })
    .resize(w, h, { fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const ch = info.channels; // sharp may return more than 1 channel — take the first
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < mask.length; i++) mask[i] = big[i * ch];
  return mask;
}

/** Bounding box of visible pixels, with a little padding — so the product is never cut. */
function alphaBox(alpha, w, h) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (alpha[y * w + x] > 32) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return null;
  const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.02);
  x0 = Math.max(0, x0 - pad);
  y0 = Math.max(0, y0 - pad);
  x1 = Math.min(w - 1, x1 + pad);
  y1 = Math.min(h - 1, y1 + pad);
  return { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}

const MAX_SIDE = 1200; // product photos are shown at most ~600px wide; keeps files small
const HOLE_ALPHA = 128; // pixels below this, reachable from the image border, count as real background
const EDGE_PX = 2; // keep soft edges this many pixels wide
const FAINT_ALPHA = 60; // very faint background leftovers (reflections, shadows) are cleared
const MIN_BLOB_RATIO = 0.03; // separate pieces smaller than 3% of the main object are dropped

/**
 * The AI mask sometimes makes dark parts *inside* the product see-through (e.g. black keyboard keys).
 * Real background is always connected to the image border, so: flood-fill the background from the
 * border, then make every pixel that is not reachable (and not on the soft edge) fully opaque.
 */
function fillInteriorHoles(alpha, w, h) {
  const n = w * h;
  const outside = new Uint8Array(n);
  const stack = new Int32Array(n);
  let top = 0;
  const push = (i) => {
    if (!outside[i] && alpha[i] < HOLE_ALPHA) {
      outside[i] = 1;
      stack[top++] = i;
    }
  };
  for (let x = 0; x < w; x++) {
    push(x);
    push((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    push(y * w);
    push(y * w + w - 1);
  }
  while (top) {
    const i = stack[--top];
    const x = i % w;
    if (x > 0) push(i - 1);
    if (x < w - 1) push(i + 1);
    if (i >= w) push(i - w);
    if (i < n - w) push(i + w);
  }

  // Grow the "outside" region by EDGE_PX so anti-aliased edges keep their soft alpha.
  let near = outside;
  for (let r = 0; r < EDGE_PX; r++) {
    const next = near.slice();
    for (let i = 0; i < n; i++) {
      if (near[i]) continue;
      const x = i % w;
      if ((x > 0 && near[i - 1]) || (x < w - 1 && near[i + 1]) || (i >= w && near[i - w]) || (i < n - w && near[i + w])) next[i] = 1;
    }
    near = next;
  }

  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = near[i] ? (alpha[i] < FAINT_ALPHA ? 0 : alpha[i]) : 255;
  return out;
}

/**
 * If the product touches a photo edge (the photo itself cut it off), a hard straight line looks bad.
 * Fade the product out softly near that edge instead. Returns the edges that were cut.
 */
const CUT_EDGE_SHARE = 0.03; // >3% of the edge covered by the product = "cut"
const FADE_SHARE = 0.07; // fade over 7% of the image size
function fadeCutEdges(alpha, w, h) {
  const share = (n, idx) => {
    let c = 0;
    for (let i = 0; i < n; i++) if (alpha[idx(i)] > 128) c++;
    return c / n;
  };
  const cut = [];
  if (share(w, (i) => i) > CUT_EDGE_SHARE) cut.push('top');
  if (share(w, (i) => (h - 1) * w + i) > CUT_EDGE_SHARE) cut.push('bottom');
  if (share(h, (i) => i * w) > CUT_EDGE_SHARE) cut.push('left');
  if (share(h, (i) => i * w + w - 1) > CUT_EDGE_SHARE) cut.push('right');

  for (const side of cut) {
    const vertical = side === 'top' || side === 'bottom';
    const band = Math.max(4, Math.round((vertical ? h : w) * FADE_SHARE));
    for (let d = 0; d < band; d++) {
      const k = Math.pow((d + 0.5) / band, 1.6);
      if (vertical) {
        const y = side === 'top' ? d : h - 1 - d;
        for (let x = 0; x < w; x++) alpha[y * w + x] = Math.round(alpha[y * w + x] * k);
      } else {
        const x = side === 'left' ? d : w - 1 - d;
        for (let y = 0; y < h; y++) alpha[y * w + x] = Math.round(alpha[y * w + x] * k);
      }
    }
  }
  return cut;
}

/** Drops small separate blobs (specks, reflections) — keeps the product and its large parts. */
function removeSmallBlobs(alpha, w, h) {
  const n = w * h;
  const label = new Int32Array(n).fill(-1);
  const stack = new Int32Array(n);
  const sizes = [];
  for (let s = 0; s < n; s++) {
    if (label[s] !== -1 || alpha[s] < FAINT_ALPHA) continue;
    const id = sizes.length;
    let size = 0;
    let top = 0;
    label[s] = id;
    stack[top++] = s;
    while (top) {
      const i = stack[--top];
      size++;
      const x = i % w;
      const nb = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i >= w ? i - w : -1, i < n - w ? i + w : -1];
      for (const j of nb) {
        if (j >= 0 && label[j] === -1 && alpha[j] >= FAINT_ALPHA) {
          label[j] = id;
          stack[top++] = j;
        }
      }
    }
    sizes.push(size);
  }
  if (!sizes.length) return alpha;
  const keepMin = Math.max(...sizes) * MIN_BLOB_RATIO;
  const out = alpha.slice();
  for (let i = 0; i < n; i++) {
    if (label[i] !== -1 && sizes[label[i]] < keepMin) out[i] = 0;
  }
  return out;
}

/** Takes any photo buffer, returns a trimmed transparent WebP buffer. */
async function removeBackgroundFromPhoto(buffer) {
  const { data: rgb, info } = await sharp(buffer)
    .rotate() // respect phone EXIF orientation
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const input = await sharp(rgb, { raw: { width: w, height: h, channels: 3 } }).png({ compressionLevel: 1 }).toBuffer();

  const mask = await predictMask(input, w, h);
  const alpha = fillInteriorHoles(removeSmallBlobs(mask, w, h), w, h);
  const cutEdges = fadeCutEdges(alpha, w, h);

  const rgba = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    rgba[i * 4] = rgb[i * 3];
    rgba[i * 4 + 1] = rgb[i * 3 + 1];
    rgba[i * 4 + 2] = rgb[i * 3 + 2];
    rgba[i * 4 + 3] = alpha[i];
  }

  let img = sharp(rgba, { raw: { width: w, height: h, channels: 4 } });
  const box = alphaBox(alpha, w, h);
  if (box) img = sharp(await img.extract(box).raw().toBuffer(), { raw: { width: box.width, height: box.height, channels: 4 } });
  return { data: await img.webp({ quality: 90, alphaQuality: 100 }).toBuffer(), cutEdges };
}

// ---------- IPC with the web server ----------
process.on('message', async (msg) => {
  if (msg?.type === 'warm') {
    getSession().catch((e) => console.warn('[remove-bg] model load failed:', e.message));
    return;
  }
  if (msg?.type !== 'run') return;
  try {
    const out = await removeBackgroundFromPhoto(Buffer.from(msg.data));
    process.send({ id: msg.id, ok: true, data: out.data, cutEdges: out.cutEdges });
  } catch (e) {
    console.error('[remove-bg]', e);
    process.send({ id: msg.id, ok: false, error: e.message || 'Background removal failed' });
  }
});
process.on('disconnect', () => process.exit(0));
