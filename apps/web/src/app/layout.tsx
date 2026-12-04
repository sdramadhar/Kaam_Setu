import type { Metadata, Viewport } from 'next';
import './globals.css';
import { PwaProvider } from '@/components/pwa/PwaProvider';

export const metadata: Metadata = {
  title: 'Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು) — Hyperlocal Workforce Operating System',
  description:
    'Connecting Skills. Creating Livelihoods. AI-Powered Hyperlocal Employment Platform for India in English, Hindi, and Kannada.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Kaam Setu',
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#103F32',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased selection:bg-[#16936A] selection:text-white bg-slate-50 text-slate-900">
        <PwaProvider>{children}</PwaProvider>
      </body>
    </html>
  );
}
