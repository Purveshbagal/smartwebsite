import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/auth';
import { getCategory } from '@/lib/categories';
import { deleteProduct, readProductForm, updateProduct } from '@/lib/products';
import { resolveMainPhoto, swapWhenReady } from '@/lib/mainPhoto';
import { deleteImage, isFile, saveImage, validateImage } from '@/lib/uploads';

const unauthorized = () => NextResponse.json({ error: 'Not logged in' }, { status: 401 });
const notFound = () => NextResponse.json({ error: 'Product not found' }, { status: 404 });

// Update product
export async function POST(req, { params }) {
  if (!(await getAdmin())) return unauthorized();
  const id = Number((await params).id);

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
    const mainImage = main.name;
    if (mainImage) saved.push(mainImage);
    const galleryImages = [];
    for (const file of gallery) {
      const name = await saveImage(file);
      saved.push(name);
      galleryImages.push(name);
    }
    const removeIds = fd.getAll('remove_images').map(Number).filter(Boolean);

    const unused = await updateProduct(id, data, { mainImage, removeIds, galleryImages });
    if (unused === null) {
      await Promise.all(saved.map(deleteImage));
      return notFound();
    }
    await Promise.all(unused.map(deleteImage));
    swapWhenReady(id, main.pendingJob, mainImage);
    return NextResponse.json({ ok: true, id, photoPending: Boolean(main.pendingJob) });
  } catch (e) {
    console.error(e);
    await Promise.all(saved.map(deleteImage));
    return NextResponse.json({ error: e.message || 'Could not update product' }, { status: 500 });
  }
}

// Delete product
export async function DELETE(_req, { params }) {
  if (!(await getAdmin())) return unauthorized();
  const id = Number((await params).id);
  try {
    const files = await deleteProduct(id);
    if (files === null) return notFound();
    await Promise.all(files.map(deleteImage));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Could not delete product' }, { status: 500 });
  }
}
