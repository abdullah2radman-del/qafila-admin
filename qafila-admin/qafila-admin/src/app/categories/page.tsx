'use client';
import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { getCategories, createCategory, deleteCategory } from '@/lib/api';

export default function CategoriesPage() {
  const { token } = useAdminAuth();
  const [categories, setCategories] = useState<any[]>([]);
  const [form, setForm] = useState({ nameAr: '', nameEn: '', slug: '' });
  const [error, setError] = useState('');

  const load = () => getCategories().then(setCategories).catch(() => {});
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError('');
    try {
      await createCategory(token, form);
      setForm({ nameAr: '', nameEn: '', slug: '' });
      load();
    } catch (e: any) {
      setError(e.message || 'تعذّر إنشاء التصنيف');
    }
  };

  const remove = async (id: string) => {
    if (!token || !confirm('حذف هذا التصنيف؟')) return;
    await deleteCategory(token, id);
    load();
  };

  return (
    <div>
      <h1 className="font-display text-xl font-extrabold mb-5">التصنيفات</h1>
      <div className="grid md:grid-cols-3 gap-6">
        <form onSubmit={submit} className="bg-white rounded-2xl p-5 space-y-3 h-fit">
          <p className="text-sm font-bold mb-1">إضافة تصنيف</p>
          <input required placeholder="الاسم بالعربي" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
            className="w-full border border-sandDark rounded-lg px-3 py-2 text-sm" />
          <input placeholder="الاسم بالإنجليزي" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
            className="w-full border border-sandDark rounded-lg px-3 py-2 text-sm" />
          <input required placeholder="الرابط (slug)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="w-full border border-sandDark rounded-lg px-3 py-2 text-sm" />
          {error && <p className="text-xs text-seal">{error}</p>}
          <button className="w-full rounded-full py-2.5 text-sm font-bold bg-amber text-white flex items-center justify-center gap-1">
            <Plus size={16} /> إضافة
          </button>
        </form>

        <div className="md:col-span-2 bg-white rounded-2xl overflow-hidden h-fit">
          {categories.map((c) => (
            <div key={c.id} className="flex items-center justify-between px-4 py-3 border-b border-sandDark last:border-0 text-sm">
              <span>{c.nameAr} <span className="text-gray-400">/{c.slug}</span></span>
              <button onClick={() => remove(c.id)}><Trash2 size={16} className="text-seal" /></button>
            </div>
          ))}
          {categories.length === 0 && <p className="text-center text-sm text-gray-400 py-8">لا توجد تصنيفات بعد.</p>}
        </div>
      </div>
    </div>
  );
}
