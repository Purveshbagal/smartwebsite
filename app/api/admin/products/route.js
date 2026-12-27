import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/auth';
import { getCategory } from '@/lib/categories';
import { createProduct, readProductForm } from '@/lib/products';
import { resolveMainPhoto, swapWhenReady } from '@/lib/mainPhoto';
import { deleteImage, isFile, saveImage, validateImage } from '@/lib/uploads';

// Create product
export async function POST(req) {
  if (!(await getAdmin())) return NextResponse.json({ error: 'Not logged in' }, { status: 401 });

  const saved = [];
  try {
    const fd = await req.formData();
    const data = readProductForm(fd);
    if (!data.name) return NextResponse.json({ error: 'Product name is required' }, { status: 400 });
    if (!getCategory(data.category)) return NextResponse.json({ error: 'Choose a valid category' }, { status: 400 });

    const gallery = fd.getAll('gallery').filter(isFile);
    let main;
    try {
      gallery.forEach(validateImage);
      main = await resolveMainPhoto(fd);
    } catch (e) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    if (!main.name) return NextResponse.json({ error: 'Main product photo is required' }, { status: 400 });
    saved.push(main.name);

    const galleryNames = [];
    for (const file of gallery) {
      const name = await saveImage(file);
      saved.push(name);
      galleryNames.push(name);
    }

    const id = await createProduct(data, main.name, galleryNames);
    swapWhenReady(id, main.pendingJob, main.name);
    return NextResponse.json({ ok: true, id, photoPending: Boolean(main.pendingJob) });
  } catch (e) {
    console.error(e);
    await Promise.all(saved.map(deleteImage));
    return NextResponse.json({ error: e.message || 'Could not save product' }, { status: 500 });
  }
}
