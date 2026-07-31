'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Trash2 } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { getProducts, deleteProduct } from '@/lib/api';

export default function ProductsPage() {
  const { token } = useAdminAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    if (!token) return;
    setLoading(true);
    getProducts(token, { pageSize: 100 }).then((r) => setItems(r.items)).finally(() => setLoading(false));
  };
  useEffect(load, [token]);

  const remove = async (id: string) => {
    if (!token || !confirm('هل تريد أرشفة هذا المنتج؟')) return;
    await deleteProduct(token, id);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display text-xl font-extrabold">المنتجات ({items.length})</h1>
        <Link href="/products/new" className="flex items-center gap-1 px-4 py-2 rounded-full text-sm font-bold bg-amber text-white">
          <Plus size={16} /> إضافة منتج
        </Link>
      </div>

      <div className="bg-white rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-sand text-right">
            <tr>
              <th className="px-4 py-3">المنتج</th>
              <th className="px-4 py-3">السعر</th>
              <th className="px-4 py-3">المخزون</th>
              <th className="px-4 py-3">الحالة</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className="border-t border-sandDark">
                <td className="px-4 py-3 flex items-center gap-2">
                  {p.images?.[0]?.url && <img src={p.images[0].url} className="w-10 h-10 rounded-lg object-cover" alt="" />}
                  {p.nameAr}
                </td>
                <td className="px-4 py-3">{p.price} ر.س</td>
                <td className="px-4 py-3">{p.stock}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${p.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {p.status === 'active' ? 'نشط' : 'مؤرشف'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => remove(p.id)}><Trash2 size={16} className="text-seal" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && items.length === 0 && <p className="text-center text-sm text-gray-400 py-8">لا توجد منتجات بعد.</p>}
      </div>
    </div>
  );
}
