import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#060710] py-10 text-sm text-slate-400">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
        <p>© {new Date().getFullYear()} Syntbit Technology Pvt. Ltd. All rights reserved.</p>
        <div className="flex gap-6">
          <Link href="/" className="hover:text-white">Home</Link>
          <Link href="/about" className="hover:text-white">About Us</Link>
          <Link href="/services" className="hover:text-white">Services</Link>
          <Link href="/contact" className="hover:text-white">Contact Us</Link>
        </div>
      </div>
    </footer>
  );
}