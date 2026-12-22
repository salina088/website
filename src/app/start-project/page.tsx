import Footer from "../../components/home/Footer";
import StartProjectForm from "../../components/services/StartProjectForm";
import { getCmsDb } from "../../lib/cms-db";
import { mergeStartProjectCms } from "../../lib/startProjectCms";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getStartProjectContent() {
  try {
    const db = await getCmsDb();
    const collectionName = process.env.CMS_COLLECTION || "sitecontents";
    const doc = await db
      .collection(collectionName)
      .findOne({ key: "start-project-page" });

    return mergeStartProjectCms(doc?.payload ?? null);
  } catch (error) {
    console.error("Failed to load start-project-page CMS:", error);
    return mergeStartProjectCms(null);
  }
}

export default async function StartProjectPage() {
  const cms = await getStartProjectContent();

  return (
    <main className="theme-periwinkle min-h-screen bg-[#f8f9ff] text-[#182033]">
      <section className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <div className="mb-10 text-center">
          <span className="inline-block rounded-full border border-[#5b6ee1]/20 bg-white px-4 py-1 text-xs font-bold tracking-wider text-[#5b6ee1] uppercase">
            {cms.badge}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-[#182033] sm:text-4xl">
            {cms.title}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#52607a]">
            {cms.subtitle}
          </p>
        </div>

        <StartProjectForm cms={cms} />
      </section>

      <Footer />
    </main>
  );
}