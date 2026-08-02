'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { createProduct, getCategories } from '@/lib/api';
import ImageUploader from '@/components/ImageUploader';

export default function NewProductPage() {
  const { token } = useAdminAuth();
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [form, setForm] = useState({
    nameAr: '', nameEn: '', slug: '', categoryId: '', price: '', compareAtPrice: '',
    stock: '', sku: '', descriptionAr: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      await createProduct(token, {
        nameAr: form.nameAr,
        nameEn: form.nameEn || undefined,
        slug: form.slug,
        categoryId: form.categoryId,
        price: Number(form.price),
        compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
        stock: Number(form.stock),
        sku: form.sku || undefined,
        descriptionAr: form.descriptionAr || undefined,
        images: images.length ? images : undefined,
      });
      router.push('/products');
    } catch (e: any) {
      setError(e.message || 'تعذّر إنشاء المنتج');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-xl font-extrabold mb-5">إضافة منتج جديد</h1>
      <form onSubmit={submit} className="bg-white rounded-2xl p-6 space-y-3">
        <Field label="اسم المنتج (عربي)"><input required value={form.nameAr} onChange={set('nameAr')} className="input" /></Field>
        <Field label="اسم المنتج (إنجليزي)"><input value={form.nameEn} onChange={set('nameEn')} className="input" /></Field>
        <Field label="الرابط (slug)"><input required value={form.slug} onChange={set('slug')} placeholder="مثال: classic-leather-jacket" className="input" /></Field>
        <Field label="التصنيف">
          <select required value={form.categoryId} onChange={set('categoryId')} className="input">
            <option value="">اختر تصنيفًا</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.nameAr}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="السعر"><input required type="number" value={form.price} onChange={set('price')} className="input" /></Field>
          <Field label="السعر قبل الخصم"><input type="number" value={form.compareAtPrice} onChange={set('compareAtPrice')} className="input" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="المخزون"><input required type="number" value={form.stock} onChange={set('stock')} className="input" /></Field>
          <Field label="رمز المنتج (SKU)"><input value={form.sku} onChange={set('sku')} className="input" /></Field>
        </div>
        <Field label="الوصف"><textarea value={form.descriptionAr} onChange={set('descriptionAr')} rows={3} className="input" /></Field>
        <Field label="صور المنتج"><ImageUploader value={images} onChange={setImages} /></Field>

        {error && <p className="text-xs text-seal">{error}</p>}
        <button disabled={loading} className="w-full rounded-full py-3 font-bold text-sm bg-amber text-white disabled:opacity-60">
          {loading ? 'جارِ الحفظ...' : 'حفظ المنتج'}
        </button>
      </form>
      <style jsx global>{`.input { width: 100%; border: 1px solid #E8DCC4; border-radius: 0.75rem; padding: 0.6rem 0.9rem; font-size: 0.875rem; outline: none; }`}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-bold text-gray-600 block mb-1">{label}</span>
      {children}
    </label>
  );
}
