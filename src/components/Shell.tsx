'use client';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect } from 'react';
import { LayoutDashboard, Package, Tags, ShoppingBag, Ticket, Image as ImageIcon, LogOut } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';

const NAV = [
  { href: '/', label: 'لوحة القيادة', icon: LayoutDashboard },
  { href: '/products', label: 'المنتجات', icon: Package },
  { href: '/categories', label: 'التصنيفات', icon: Tags },
  { href: '/orders', label: 'الطلبات', icon: ShoppingBag },
  { href: '/coupons', label: 'الكوبونات', icon: Ticket },
  { href: '/banners', label: 'البنرات', icon: ImageIcon },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAdminAuth();
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/login';

  useEffect(() => {
    if (!loading && !user && !isLoginPage) router.push('/login');
  }, [loading, user, isLoginPage, router]);

  if (isLoginPage) return <>{children}</>;
  if (loading) return <div className="flex items-center justify-center h-screen text-sm text-gray-500">جارِ التحقق من الجلسة...</div>;
  if (!user) return null;

  return (
    <div className="flex min-h-screen">
      <aside className="w-60 bg-night text-sand flex-shrink-0 flex flex-col py-6 px-3">
        <div className="flex items-center gap-2 px-3 mb-8">
          <span className="font-display text-lg font-extrabold">قافلة</span>
          <span>🐫</span>
          <span className="text-[10px] bg-amber px-2 py-0.5 rounded-full mr-auto">إدارة</span>
        </div>
        <nav className="flex-1 space-y-1">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm ${active ? 'bg-amber text-white font-bold' : 'hover:bg-white/10'}`}
              >
                <item.icon size={18} /> {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="px-3 pt-4 border-t border-white/10">
          <p className="text-xs opacity-70 mb-2">{user.name} · {user.role === 'admin' ? 'مدير' : 'موظف'}</p>
          <button onClick={logout} className="flex items-center gap-2 text-sm opacity-80 hover:opacity-100">
            <LogOut size={16} /> تسجيل الخروج
          </button>
        </div>
      </aside>
      <div className="flex-1 p-6 max-w-6xl">{children}</div>
    </div>
  );
}
