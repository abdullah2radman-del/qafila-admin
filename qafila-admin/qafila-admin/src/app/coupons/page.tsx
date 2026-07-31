'use client';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { createCoupon } from '@/lib/api';

export default function CouponsPage() {
  const { token } = useAdminAuth();
  const [form, setForm] = useState({ code: '', type: 'percentage', value: '', minOrder: '' });
  const [created, setCreated] = useState<any[]>([]);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError('');
    try {
      const coupon = await createCoupon(token, {
        code: form.code.toUpperCase(),
        type: form.type,
        value: Number(form.value),
        minOrder: form.minOrder ? Number(form.minOrder) : 0,
      });
      setCreated((c) => [coupon, ...c]);
      setForm({ code: '', type: 'percentage', value: '', minOrder: '' });
    } catch (e: any) {
      setError(e.message || 'تعذّر إنشاء الكوبون');
    }
  };

  return (
    <div>
      <h1 className="font-display text-xl font-extrabold mb-5">الكوبونات</h1>
      <div className="grid md:grid-cols-3 gap-6">
        <form onSubmit={submit} className="bg-white rounded-2xl p-5 space-y-3 h-fit">
          <p className="text-sm font-bold mb-1">إنشاء كوبون</p>
          <input required placeholder="الكود (مثال: QAFILA10)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })}
            className="w-full border border-sandDark rounded-lg px-3 py-2 text-sm" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full border border-sandDark rounded-lg px-3 py-2 text-sm">
            <option value="percentage">نسبة مئوية %</option>
            <option value="fixed">قيمة ثابتة ر.س</option>
          </select>
          <input required type="number" placeholder="القيمة" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })}
            className="w-full border border-sandDark rounded-lg px-3 py-2 text-sm" />
          <input type="number" placeholder="الحد الأدنى للطلب (اختياري)" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
            className="w-full border border-sandDark rounded-lg px-3 py-2 text-sm" />
          {error && <p className="text-xs text-seal">{error}</p>}
          <button className="w-full rounded-full py-2.5 text-sm font-bold bg-amber text-white flex items-center justify-center gap-1">
            <Plus size={16} /> إنشاء
          </button>
        </form>

        <div className="md:col-span-2 bg-white rounded-2xl overflow-hidden h-fit">
          {created.map((c) => (
            <div key={c.id} className="flex items-center justify-between px-4 py-3 border-b border-sandDark last:border-0 text-sm">
              <span className="font-bold">{c.code}</span>
              <span className="text-gray-500">{c.type === 'percentage' ? `${c.value}%` : `${c.value} ر.س`}</span>
            </div>
          ))}
          {created.length === 0 && <p className="text-center text-sm text-gray-400 py-8">أنشئ كوبونك الأول من النموذج المجاور.</p>}
        </div>
      </div>
    </div>
  );
}
