'use client';
import { useEffect, useState } from 'react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { getOrders, updateOrderStatus } from '@/lib/api';

const STATUSES = [
  { id: 'new', label: 'جديد' },
  { id: 'processing', label: 'قيد التجهيز' },
  { id: 'shipped', label: 'تم الشحن' },
  { id: 'completed', label: 'مكتمل' },
  { id: 'cancelled', label: 'ملغي' },
];

export default function OrdersPage() {
  const { token } = useAdminAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    if (!token) return;
    setLoading(true);
    getOrders(token).then(setOrders).finally(() => setLoading(false));
  };
  useEffect(load, [token]);

  const changeStatus = async (id: string, status: string) => {
    if (!token) return;
    await updateOrderStatus(token, id, status);
    load();
  };

  return (
    <div>
      <h1 className="font-display text-xl font-extrabold mb-5">الطلبات ({orders.length})</h1>
      <div className="bg-white rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-sand text-right">
            <tr>
              <th className="px-4 py-3">رقم الطلب</th>
              <th className="px-4 py-3">العميل</th>
              <th className="px-4 py-3">الإجمالي</th>
              <th className="px-4 py-3">الدفع</th>
              <th className="px-4 py-3">الحالة</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-sandDark">
                <td className="px-4 py-3 font-bold">#{o.orderNumber}</td>
                <td className="px-4 py-3">{o.user?.name} <span className="text-gray-400 block text-xs">{o.user?.phone}</span></td>
                <td className="px-4 py-3">{o.total} ر.س</td>
                <td className="px-4 py-3">{o.paymentMethod === 'cod' ? 'عند الاستلام' : 'إلكتروني'}</td>
                <td className="px-4 py-3">
                  <select value={o.status} onChange={(e) => changeStatus(o.id, e.target.value)}
                    className="text-xs border border-sandDark rounded-lg px-2 py-1.5 bg-sand">
                    {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && orders.length === 0 && <p className="text-center text-sm text-gray-400 py-8">لا توجد طلبات بعد.</p>}
      </div>
    </div>
  );
}
