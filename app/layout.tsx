import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AstroOps Planner',
  description:
    'AI-assisted workspace to orchestrate team schedules, meetings, reminders, and daily reporting.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full bg-slate-950">
      <body className={`${inter.className} min-h-full bg-slate-950 text-slate-100`}>
        {children}
      </body>
    </html>
  );
}
