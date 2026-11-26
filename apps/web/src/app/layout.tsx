import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ShramSetu AI — Hyperlocal Workforce Operating System',
  description:
    'Connecting Skills. Creating Livelihoods. AI-Powered Hyperlocal Employment Platform for India in English, Hindi, and Kannada.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">{children}</body>
    </html>
  );
}
