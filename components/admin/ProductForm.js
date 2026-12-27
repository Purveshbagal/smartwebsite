'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { autoDescription } from '@/lib/autoDescription';
import { CATEGORIES, fieldsFor, getCategory } from '@/lib/categories';
import { ADMIN_PATH, imageUrl } from '@/lib/site';
import { Camera, CategoryIcon, Check, ImageIcon, Upload, X } from '../Icons';

export default function ProductForm({ product, images = [] }) {
  const router = useRouter();
  const isEdit = Boolean(product);
  const [category, setCategory] = useState(product?.category || CATEGORIES[0].slug);
  const [mainPreview, setMainPreview] = useState(product?.main_image ? imageUrl(product.main_image) : null);
  const [gallery, setGallery] = useState([]); // new files: { file, url }
  const [removed, setRemoved] = useState([]); // existing image ids to delete
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  // Main photo: file to upload (PNG, or the original JPG as fallback) + background-removal job
  const [mainFile, setMainFile] = useState(null);
  const [jobId, setJobId] = useState(null);
  const [bg, setBg] = useState({ state: 'idle', msg: '' }); // idle | working | done | error | original
  const [elapsed, setElapsed] = useState(0);
  // Description: typed by hand, or written automatically from the other fields
  const formRef = useRef(null);
  const [desc, setDesc] = useState(product?.description || '');
  const [autoDesc, setAutoDesc] = useState(false);

  const isComputer = getCategory(category)?.type === 'computer';
  const fields = fieldsFor(category);

  useEffect(() => () => gallery.forEach((g) => URL.revokeObjectURL(g.url)), [gallery]);

  const fillDescription = () => setDesc(autoDescription(category, Object.fromEntries(new FormData(formRef.current))));

  // Runs when auto is switched on, and when the category (and so the visible fields) changes.
  useEffect(() => {
    if (autoDesc) fillDescription();
  }, [autoDesc, category]);

  function onAutoDescChange(e) {
    const on = e.target.checked;
    if (on && desc.trim() && !window.confirm('Replace the current description with an automatic one?')) return;
    setAutoDesc(on);
  }

  // Poll the background-removal job until it is finished.
  useEffect(() => {
    if (!jobId) return;
    let stop = false;
    let timer;
    const started = Date.now();
    const clock = setInterval(() => setElapsed(Math.round((Date.now() - started) / 1000)), 1000);
    const tick = async () => {
      try {
        const res = await fetch(`/api/admin/remove-bg?id=${jobId}`, { cache: 'no-store' });
        const d = await res.json().catch(() => ({}));
        if (stop) return;
        if (res.ok && d.status === 'done') {
          setMainPreview(d.url);
          setBg({ state: 'done', msg: '', cutEdges: d.cutEdges || [] });
          return clearInterval(clock);
        }
        if (!res.ok || d.status === 'error') {
          setJobId(null);
          setBg({ state: 'error', msg: `${d.error || 'Background removal failed'}. The original photo will be used.` });
          return clearInterval(clock);
        }
        setBg((b) => ({ ...b, ahead: d.ahead }));
      } catch {}
      if (!stop) timer = setTimeout(tick, 1000);
    };
    timer = setTimeout(tick, 1000);
    return () => {
      stop = true;
      clearTimeout(timer);
      clearInterval(clock);
    };
  }, [jobId]);

  // Option 1: PNG with background already removed → saved exactly as it is.
  function onPngChange(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setJobId(null);
    setMainFile(f);
    setMainPreview(URL.createObjectURL(f));
    setBg({ state: 'idle', msg: '' });
  }

  // Option 2: JPG → background removed by AI on the server, in the background.
  async function onJpgChange(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setMainFile(f); // the original is sent too, as a fallback
    setMainPreview(URL.createObjectURL(f));
    setJobId(null);
    setElapsed(0);
    setBg({ state: 'working', msg: '' });
    try {
      const fd = new FormData();
      fd.append('image', f);
      const res = await fetch('/api/admin/remove-bg', { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Background removal failed');
      setJobId(data.id);
    } catch (err) {
      setBg({ state: 'error', msg: `${err.message}. The original photo will be used.` });
    }
  }

  function pickOriginalPhoto() {
    if (!mainFile) return;
    setJobId(null);
    setMainPreview(URL.createObjectURL(mainFile));
    setBg({ state: 'original', msg: '' });
  }

  function onGalleryChange(e) {
    const files = Array.from(e.target.files || []);
    setGallery((g) => [...g, ...files.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
    e.target.value = '';
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (!isEdit && !mainFile) {
      setError('Please upload the main product photo.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    if (mainFile) fd.append('main_image', mainFile);
    if (jobId) fd.append('main_job', jobId); // server uses the cut-out (now, or as soon as it is ready)
    gallery.forEach((g) => fd.append('gallery', g.file));
    removed.forEach((id) => fd.append('remove_images', String(id)));
    try {
      const res = await fetch(isEdit ? `/api/admin/products/${product.id}` : '/api/admin/products', { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not save product');
      router.push(ADMIN_PATH);
      router.refresh();
    } catch (err) {
      setError(err.message);
      setSaving(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  const toggleRemove = (id) => setRemoved((r) => (r.includes(id) ? r.filter((x) => x !== id) : [...r, id]));

  return (
    <form ref={formRef} onSubmit={onSubmit} onInput={(e) => autoDesc && e.target.type !== 'file' && e.target.name !== 'description' && fillDescription()}>
      {error && <div className="alert alert-error">{error}</div>}

      {/* 1. Category */}
      <div className="form-section">
        <h3>1. Category</h3>
        <p className="hint">Choose the category — the form fields change according to it.</p>
        <div className="cat-picker">
          {CATEGORIES.map((c) => (
            <label key={c.slug} className={category === c.slug ? 'on' : ''}>
              <input type="radio" name="category" value={c.slug} checked={category === c.slug} onChange={() => setCategory(c.slug)} />
              <CategoryIcon name={c.icon} size={26} />
              {c.short}
              {category === c.slug && <span className="tick"><Check size={14} /></span>}
            </label>
          ))}
        </div>
      </div>

      {/* 2. Main photo */}
      <div className="form-section">
        <h3>2. {isComputer ? (category.includes('desktop') ? 'Desktop' : 'Laptop') : 'Product'} Photo</h3>
        <p className="hint">Choose how to upload. The photo is shown on a designed background at the top of the product page and in the Home banner.</p>
        <div className="upload-main">
          <div className={`upload-preview checker ${bg.state === 'working' ? 'busy' : ''}`}>
            {mainPreview ? <img src={mainPreview} alt="Preview" /> : <ImageIcon size={48} className="muted-icon" />}
            {bg.state === 'working' && (
              <div className="bg-working">
                <span className="spinner" />
                <b>Removing background… {elapsed > 0 && <span className="muted">{elapsed}s</span>}</b>
                <small>{bg.ahead > 0 ? `${bg.ahead} photo(s) ahead in queue` : 'AI is working — usually 5–15 sec'}</small>
              </div>
            )}
          </div>

          <div className="upload-options">
            {bg.state === 'working' && (
              <div className="alert alert-info">
                ⏳ You can fill the details below meanwhile. You can even click <b>Save</b> now — the photo will switch to the
                background-removed version automatically when ready.
              </div>
            )}
            <label className={`up-opt ${bg.state === 'working' ? 'disabled' : ''}`}>
              <input type="file" accept="image/png" onChange={onPngChange} disabled={bg.state === 'working'} />
              <span className="up-badge png">PNG</span>
              <span>
                <b>Upload PNG</b>
                <small>Background already removed — uploaded exactly as it is</small>
              </span>
              <Upload size={18} />
            </label>
            <label className={`up-opt ${bg.state === 'working' ? 'disabled' : ''}`}>
              <input type="file" accept="image/jpeg,image/webp" onChange={onJpgChange} disabled={bg.state === 'working'} />
              <span className="up-badge jpg">JPG</span>
              <span>
                <b>Upload JPG — Auto Remove Background</b>
                <small>Normal photo — background is removed automatically ✨</small>
              </span>
              <Upload size={18} />
            </label>

            {bg.state === 'done' && (
              <div className="alert alert-success">
                ✔ Background removed.{' '}
                <button type="button" className="link-btn" onClick={pickOriginalPhoto}>Not good? Use original photo</button>
              </div>
            )}
            {bg.state === 'done' && bg.cutEdges?.length > 0 && (
              <div className="alert alert-warn">
                ⚠ Photo madhe product {bg.cutEdges.join(' / ')} bajune kaplay. Kinar soft fade keli ahe, pan
                best result sathi purn product (charhi bajune thodi jaga) disel asa photo ghya.
              </div>
            )}
            {bg.state === 'original' && <div className="alert alert-info">Using the original photo (background not removed).</div>}
            {bg.state === 'error' && <div className="alert alert-error">{bg.msg}</div>}
          </div>
        </div>
      </div>

      {/* 3. Details & Specs */}
      <div className="form-section">
        <h3>3. Details &amp; Specifications</h3>
        <p className="hint">Leave a field empty if it does not apply — it will be hidden on the website.</p>
        <div className="form-grid">
          <div className="field full">
            <label>Product Name *</label>
            <input name="name" className="input" required maxLength={200} defaultValue={product?.name || ''} placeholder="e.g. HP EliteBook 840 G5 — Core i5, 8GB, 256GB SSD" />
          </div>
          {fields.map((f) => (
            <div className="field" key={f.key}>
              <label>{f.label}</label>
              <input name={f.key} className="input" maxLength={150} defaultValue={product?.[f.key] || ''} placeholder={f.ph} />
            </div>
          ))}
          <div className="field">
            <label>Selling Price (₹)</label>
            <input name="price" className="input" inputMode="decimal" defaultValue={product?.price ? Number(product.price) : ''} placeholder="18999" />
          </div>
          <div className="field">
            <label>MRP / Original Price (₹) <span className="muted">— optional, shows discount</span></label>
            <input name="mrp" className="input" inputMode="decimal" defaultValue={product?.mrp ? Number(product.mrp) : ''} placeholder="45000" />
          </div>
          <div className="field full">
            <div className="desc-head">
              <label htmlFor="description">Description</label>
              <label className="check">
                <input type="checkbox" checked={autoDesc} onChange={onAutoDescChange} /> ✨ Auto-fill from details
              </label>
            </div>
            <textarea id="description" name="description" className="input" rows={autoDesc ? 10 : 5} value={desc} onChange={(e) => { setDesc(e.target.value); setAutoDesc(false); }} placeholder="Condition details, what's included (charger, bag), battery backup, any other notes…" />
            {autoDesc && <small className="muted">Updates as you fill the details above. If you edit this text yourself, auto-fill turns off and your text is kept.</small>}
          </div>
          <div className="field full toggle-row">
            <label className="check">
              <input type="checkbox" name="in_stock" value="1" defaultChecked={product ? Boolean(product.in_stock) : true} /> In Stock
            </label>
            <label className="check">
              <input type="checkbox" name="featured" value="1" defaultChecked={Boolean(product?.featured)} /> ⭐ Highlight — show in Home page banner slider
            </label>
          </div>
        </div>
      </div>

      {/* 4. Original photos */}
      <div className="form-section">
        <h3><Camera size={18} /> 4. Original Photos</h3>
        <p className="hint">Real photos of the actual product. These appear at the bottom of the product page. You can select multiple photos.</p>
        <label className="dropzone">
          <input type="file" multiple accept="image/png,image/jpeg,image/webp" onChange={onGalleryChange} />
          <Upload size={28} />
          <b>Click to add original photos</b>
          <span>You can select many photos at once</span>
        </label>

        {(images.length > 0 || gallery.length > 0) && (
          <div className="thumbs">
            {images.map((img) => (
              <div key={img.id} className={`t ${removed.includes(img.id) ? 'removed' : ''}`}>
                <img src={imageUrl(img.image)} alt="" />
                <button type="button" onClick={() => toggleRemove(img.id)} title={removed.includes(img.id) ? 'Undo' : 'Remove'}>
                  {removed.includes(img.id) ? '↺' : <X size={14} />}
                </button>
              </div>
            ))}
            {gallery.map((g, i) => (
              <div key={g.url} className="t t-new">
                <img src={g.url} alt="" />
                <span className="t-tag">New</span>
                <button type="button" onClick={() => setGallery((arr) => arr.filter((_, j) => j !== i))} title="Remove">
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="sticky-save">
        <Link href={ADMIN_PATH} className="btn btn-outline">Cancel</Link>
        <button className="btn btn-primary btn-lg" disabled={saving}>
          {saving ? 'Saving…' : isEdit ? 'Update Product' : 'Save Product'}
        </button>
      </div>
    </form>
  );
}
