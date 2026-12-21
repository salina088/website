import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  Inter,
  Manrope,
  Cormorant_Garamond,
} from "next/font/google";
import "./global.css";
import RootShell from "../components/RootShell";
import Navbar from "../components/home/Navbar";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  variable: "--font-heading",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SynthBit Group Pvt. Ltd.",
  description: "Software engineering, cloud & DevOps, data & branding.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${manrope.variable} ${cormorant.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[#F5F9FC] font-sans text-[#03203D] antialiased selection:bg-[#639CC5]/25 selection:text-[#03203D]">
        <RootShell navbar={<Navbar />}>{children}</RootShell>
      </body>
    </html>
  );
}