import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Inter } from 'next/font/google';
import './global.css';
import Navbar from '../components/home/Navbar';
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-heading',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
});

export const metadata: Metadata = {
  title: 'SynthBit | Custom Software, Cloud & Practical AI',
  description:
    'Custom software, cloud infrastructure, data analytics, and brand engineering built for growing businesses.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-[#070312] font-[family-name:var(--font-body)] text-slate-50 antialiased selection:bg-violet-600 selection:text-white">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}