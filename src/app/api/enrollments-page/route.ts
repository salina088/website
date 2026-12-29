import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import {
  DEFAULT_ENROLLMENTS_CONTENT,
  EnrollmentsPageModel,
  getEnrollmentsPageContent,
  type EnrollmentsPageContent,
} from "@/lib/enrollmentsContent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
} as const;

type StudioSectionKey = "hero" | "studio" | "programs" | "testimonials";

type PutBody = Partial<EnrollmentsPageContent> & {
  content?: Partial<EnrollmentsPageContent>;
  action?: "reset" | "publish";
  section?: StudioSectionKey;
};

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function revalidatePublicPages() {
  revalidatePath("/training", "page");
  revalidatePath("/enrollments", "page");
}

function buildNextDoc(
  existingDoc: Partial<EnrollmentsPageContent> | null,
  payload: Partial<EnrollmentsPageContent> | undefined,
  action?: "reset" | "publish",
  section?: StudioSectionKey
): EnrollmentsPageContent {
  const defaults = deepClone(DEFAULT_ENROLLMENTS_CONTENT);
  const isReset = action === "reset";
  const isFullReset = isReset && !section;

  if (isFullReset) {
    return {
      ...defaults,
      key: "default",
    };
  }

  const baseHero = { ...defaults.hero, ...(existingDoc?.hero || {}) };
  const baseStudio = {
    ...defaults.learningStudio,
    ...(existingDoc?.learningStudio || {}),
    items: Array.isArray(existingDoc?.learningStudio?.items)
      ? existingDoc.learningStudio.items
      : defaults.learningStudio.items,
  };
  const basePrograms = {
    ...defaults.programsSection,
    ...(existingDoc?.programsSection || {}),
    programs: Array.isArray(existingDoc?.programsSection?.programs)
      ? existingDoc.programsSection.programs
      : defaults.programsSection.programs,
  };
  const baseTestimonials = {
    ...defaults.testimonialsSection,
    ...(existingDoc?.testimonialsSection || {}),
    items: Array.isArray(existingDoc?.testimonialsSection?.items)
      ? existingDoc.testimonialsSection.items
      : defaults.testimonialsSection.items,
  };

  const hero =
    isReset && section === "hero"
      ? defaults.hero
      : payload?.hero
        ? { ...baseHero, ...payload.hero }
        : baseHero;

  const learningStudio =
    isReset && section === "studio"
      ? defaults.learningStudio
      : payload?.learningStudio
        ? {
            ...baseStudio,
            ...payload.learningStudio,
            items: Array.isArray(payload.learningStudio.items)
              ? payload.learningStudio.items
              : baseStudio.items,
          }
        : baseStudio;

  const programsSection =
    isReset && section === "programs"
      ? defaults.programsSection
      : payload?.programsSection
        ? {
            ...basePrograms,
            ...payload.programsSection,
            programs: Array.isArray(payload.programsSection.programs)
              ? payload.programsSection.programs
              : basePrograms.programs,
          }
        : basePrograms;

  const testimonialsSection =
    isReset && section === "testimonials"
      ? defaults.testimonialsSection
      : payload?.testimonialsSection
        ? {
            ...baseTestimonials,
            ...payload.testimonialsSection,
            items: Array.isArray(payload.testimonialsSection.items)
              ? payload.testimonialsSection.items
              : baseTestimonials.items,
          }
        : baseTestimonials;

  return {
    key: "default",
    hero,
    learningStudio,
    programsSection,
    testimonialsSection,
  };
}

export async function GET() {
  try {
    const content = await getEnrollmentsPageContent();
    return NextResponse.json(
      { success: true, content },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("GET /api/enrollments-page error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load enrollments page content" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as PutBody;
    const payload = body?.content ?? body;
    const action = body?.action ?? "publish";
    const section = body?.section;

    await connectDB();

    const existingDoc = await EnrollmentsPageModel.findOne({ key: "default" })
      .lean<Partial<EnrollmentsPageContent> | null>();

    const nextDoc = buildNextDoc(existingDoc, payload, action, section);

    const updated = await EnrollmentsPageModel.findOneAndUpdate(
      { key: "default" },
      { $set: nextDoc },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
        runValidators: false,
      }
    ).lean();

    revalidatePublicPages();

    return NextResponse.json(
      {
        success: true,
        action,
        section: section ?? "all",
        content: updated ?? nextDoc,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("PUT /api/enrollments-page error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save enrollments page content" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}