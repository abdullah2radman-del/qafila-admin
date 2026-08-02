import type { Metadata } from 'next';
import './globals.css';
import { AdminAuthProvider } from '@/context/AdminAuthContext';
import Shell from '@/components/Shell';

export const metadata: Metadata = {
  title: 'لوحة تحكم قافلة',
  description: 'إدارة متجر قافلة الإلكتروني',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <AdminAuthProvider>
          <Shell>{children}</Shell>
        </AdminAuthProvider>
      </body>
    </html>
  );
}
