'use client';
import { useEffect, useState } from 'react';
import { TrendingUp, ShoppingBag, DollarSign, Package } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { getSalesReport, getOrders, getProducts } from '@/lib/api';

export default function DashboardPage() {
  const { token } = useAdminAuth();
  const [report, setReport] = useState<any>(null);
  const [lowStock, setLowStock] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    if (!token) return;
    getSalesReport(token).then(setReport).catch(() => {});
    getOrders(token).then((o) => setRecentOrders(o.slice(0, 5))).catch(() => {});
    getProducts(token, { pageSize: 100 }).then((r) => setLowStock(r.items.filter((p: any) => p.stock < 10))).catch(() => {});
  }, [token]);

  const cards = [
    { label: 'مبيعات الفترة', value: report ? `${report.totalSales} ر.س` : '—', icon: DollarSign },
    { label: 'عدد الطلبات', value: report?.ordersCount ?? '—', icon: ShoppingBag },
    { label: 'متوسط قيمة الطلب', value: report ? `${Math.round(report.averageOrderValue)} ر.س` : '—', icon: TrendingUp },
    { label: 'منتجات منخفضة المخزون', value: lowStock.length, icon: Package },
  ];

  return (
    <div>
      <h1 className="font-display text-xl font-extrabold mb-5">لوحة القيادة</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-2xl p-4">
            <c.icon size={20} className="text-amberDark mb-2" />
            <p className="text-2xl font-extrabold font-display">{c.value}</p>
            <p className="text-xs text-gray-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-4">
          <h2 className="text-sm font-bold mb-3">أحدث الطلبات</h2>
          <div className="space-y-2">
            {recentOrders.map((o) => (
              <div key={o.id} className="flex justify-between text-sm border-b border-sandDark last:border-0 py-2">
                <span>#{o.orderNumber}</span>
                <span className="text-gray-500">{o.total} ر.س</span>
              </div>
            ))}
            {recentOrders.length === 0 && <p className="text-xs text-gray-400">لا توجد طلبات بعد.</p>}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4">
          <h2 className="text-sm font-bold mb-3">تنبيه: مخزون منخفض</h2>
          <div className="space-y-2">
            {lowStock.map((p) => (
              <div key={p.id} className="flex justify-between text-sm border-b border-sandDark last:border-0 py-2">
                <span>{p.nameAr}</span>
                <span className="text-seal font-bold">{p.stock} متبقٍ</span>
              </div>
            ))}
            {lowStock.length === 0 && <p className="text-xs text-gray-400">كل المنتجات بمخزون جيد.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
