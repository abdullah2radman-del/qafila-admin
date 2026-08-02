'use client';
import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { getBanners, createBanner, deleteBanner } from '@/lib/api';
import ImageUploader from '@/components/ImageUploader';

export default function BannersPage() {
  const { token } = useAdminAuth();
  const [banners, setBanners] = useState<any[]>([]);
  const [form, setForm] = useState({ title: '', subtitle: '' });
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState('');

  const load = () => getBanners().then(setBanners).catch(() => {});
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (images.length === 0) { setError('يرجى رفع صورة البنر أولًا'); return; }
    setError('');
    try {
      await createBanner(token, { ...form, imageUrl: images[0] });
      setForm({ title: '', subtitle: '' });
      setImages([]);
      load();
    } catch (e: any) {
      setError(e.message || 'تعذّر إنشاء البنر');
    }
  };

  const remove = async (id: string) => {
    if (!token || !confirm('حذف هذا البنر؟')) return;
    await deleteBanner(token, id);
    load();
  };

  return (
    <div>
      <h1 className="font-display text-xl font-extrabold mb-5">البنرات الإعلانية</h1>
      <div className="grid md:grid-cols-3 gap-6">
        <form onSubmit={submit} className="bg-white rounded-2xl p-5 space-y-3 h-fit">
          <p className="text-sm font-bold mb-1">إضافة بنر</p>
          <input placeholder="العنوان" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full border border-sandDark rounded-lg px-3 py-2 text-sm" />
          <input placeholder="النص الفرعي" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            className="w-full border border-sandDark rounded-lg px-3 py-2 text-sm" />
          <ImageUploader value={images} onChange={setImages} />
          {error && <p className="text-xs text-seal">{error}</p>}
          <button className="w-full rounded-full py-2.5 text-sm font-bold bg-amber text-white flex items-center justify-center gap-1">
            <Plus size={16} /> إضافة
          </button>
        </form>

        <div className="md:col-span-2 grid grid-cols-2 gap-4 h-fit">
          {banners.map((b) => (
            <div key={b.id} className="bg-white rounded-2xl overflow-hidden">
              <img src={b.imageUrl} className="w-full h-24 object-cover" alt="" />
              <div className="p-3 flex items-center justify-between">
                <p className="text-xs font-bold truncate">{b.title || 'بدون عنوان'}</p>
                <button onClick={() => remove(b.id)}><Trash2 size={14} className="text-seal" /></button>
              </div>
            </div>
          ))}
          {banners.length === 0 && <p className="text-sm text-gray-400 col-span-2 text-center py-8">لا توجد بنرات بعد.</p>}
        </div>
      </div>
    </div>
  );
}
