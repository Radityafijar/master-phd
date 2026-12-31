import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/components/AppProvider';
import { AppShell } from '@/components/AppShell';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Grad School PM — Raditya',
  description:
    'Aplikasi project management dan pelacak riset studi S2/S3 berbeasiswa penuh (2027–2028) dengan Kanban, Gantt, modul persiapan tes, dan worker ingest HMAC.',
  openGraph: {
    title: 'Grad School PM — Raditya',
    description:
      'Aplikasi project management dan pelacak riset studi S2/S3 berbeasiswa penuh (2027–2028).',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Grad School PM — Raditya',
    description:
      'Aplikasi project management dan pelacak riset studi S2/S3 berbeasiswa penuh (2027–2028).',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body suppressHydrationWarning className="bg-slate-50 text-slate-900 antialiased">
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
