import Hero from '../components/home/Hero';
import Partnerships from '../components/home/Patnerships';
import Expertise from '../components/home/Expertise';
import AboutSynthBit from '../components/home/AboutSynthBit';
import Testimonials from '../components/home/Testimonials';
import Footer from '../components/home/Footer';
export default function HomePage() {
  return (
    <main className="bg-[#070812] text-white">
      <Hero />
      <Partnerships />
      <Expertise />
      <AboutSynthBit />
      <Testimonials />
      <Footer />
    </main>
  );
}