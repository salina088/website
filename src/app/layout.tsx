import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './global.css';
import Navbar from '../components/Navbar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'SynthBit | Engineering the Next Era of Digital Intelligence',
  description: 'Enterprise IT, AI Systems, Cloud Architecture & Software Engineering',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-[#0b0518] text-white antialiased`}>
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}