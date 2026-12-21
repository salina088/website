<<<<<<< HEAD
import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Inter, Manrope } from 'next/font/google';
import './global.css';
import Navbar from '../components/home/Navbar';



=======
import type { Metadata } from "next";
import { Inter, Manrope, Plus_Jakarta_Sans } from "next/font/google";
import "../app/global.css";
import RootShell from "../components/RootShell";

>>>>>>> origin/main
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "SynthBit Group Pvt. Ltd.",
  description:
    "Custom software engineering, cloud & DevOps, data analytics, and brand systems.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${manrope.variable} w-full overflow-x-clip`}
    >
      <body className="flex min-h-screen w-full flex-col overflow-x-clip bg-[#F4F8FB] font-[family-name:var(--font-body)] text-[#03203D] antialiased">
        <RootShell>{children}</RootShell>
      </body>
    </html>
  );
}