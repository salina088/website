import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Inter, Manrope } from 'next/font/google';
import './global.css';
import Navbar from '../components/home/Navbar';
<<<<<<< Updated upstream

=======
>>>>>>> Stashed changes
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

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-nav',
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
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${manrope.variable} w-full overflow-x-clip`}
    >
      <body className="flex min-h-screen w-full flex-col overflow-x-clip bg-white font-[family-name:var(--font-body)] text-[#10243d] antialiased">
        <Navbar />
        <main className="w-full max-w-full flex-1 overflow-x-clip pt-24">
          {children}
        </main>
      </body>
    </html>
  );
}