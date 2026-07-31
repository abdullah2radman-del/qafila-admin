'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthContext';

export default function AdminLoginPage() {
  const { login } = useAdminAuth();
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(identifier, password);
      router.push('/');
    } catch (e: any) {
      setError(e.message || 'بيانات الدخول غير صحيحة');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-night">
      <form onSubmit={submit} className="bg-white rounded-2xl p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <span className="font-display text-2xl font-extrabold text-night">قافلة</span> <span>🐫</span>
          <p className="text-xs text-gray-500 mt-1">لوحة تحكم الإدارة</p>
        </div>
        <input value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="البريد الإلكتروني"
          className="w-full rounded-xl px-4 py-3 text-sm mb-3 outline-none border border-sandDark" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور"
          className="w-full rounded-xl px-4 py-3 text-sm mb-4 outline-none border border-sandDark" />
        {error && <p className="text-xs text-seal mb-3">{error}</p>}
        <button disabled={loading} className="w-full rounded-full py-3 font-bold text-sm bg-amber text-white disabled:opacity-60">
          {loading ? 'جارِ الدخول...' : 'دخول'}
        </button>
        <p className="text-[11px] text-gray-400 text-center mt-4">للتجربة: admin@qafila.sa / Admin@12345</p>
      </form>
    </div>
  );
}
