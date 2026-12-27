import ProductForm from '@/components/admin/ProductForm';
import { warmUpBackgroundModel } from '@/lib/removeBg';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Add Product' };

export default function NewProductPage() {
  warmUpBackgroundModel(); // load the AI model early so photo upload is faster
  return (
    <>
      <div className="admin-top">
        <div>
          <h1>Add New Product</h1>
          <p className="muted">Fill the details below and save — it will show on the website immediately.</p>
        </div>
      </div>
      <ProductForm />
    </>
  );
}
