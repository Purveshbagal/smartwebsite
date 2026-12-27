import { notFound } from 'next/navigation';
import ProductForm from '@/components/admin/ProductForm';
import { getProductById, getProductImages } from '@/lib/products';
import { warmUpBackgroundModel } from '@/lib/removeBg';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Edit Product' };

export default async function EditProductPage({ params }) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();
  const images = await getProductImages(product.id);
  warmUpBackgroundModel(); // load the AI model early so photo upload is faster
  const plain = JSON.parse(JSON.stringify(product));

  return (
    <>
      <div className="admin-top">
        <div>
          <h1>Edit Product</h1>
          <p className="muted">{product.name}</p>
        </div>
        <a href={`/products/${product.slug}`} target="_blank" rel="noreferrer" className="btn btn-outline">View on Website</a>
      </div>
      <ProductForm product={plain} images={images.map((i) => ({ id: i.id, image: i.image }))} />
    </>
  );
}
