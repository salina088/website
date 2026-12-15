import Footer from "../../components/home/Footer";
import StartProjectForm from "../../components/services/StartProjectForm";

export default function StartProjectPage() {
  return (
    <main className="theme-periwinkle min-h-screen bg-[#f8f9ff] text-[#182033]">
      <section className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <div className="mb-10 text-center">
          <span className="inline-block rounded-full border border-[#5b6ee1]/20 bg-white px-4 py-1 text-xs font-bold tracking-wider text-[#5b6ee1] uppercase">
            Start a Project
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-[#182033] sm:text-4xl">
            Let&apos;s Build Something Scalable Together
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#52607a]">
            Share your project requirements, timeline, and goals—our engineering team will get back to you.
          </p>
        </div>

        <StartProjectForm />
      </section>

      <Footer />
    </main>
  );
}