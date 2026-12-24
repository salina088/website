import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import {
  DEFAULT_ENROLLMENTS_CONTENT,
  EnrollmentsPageModel,
  getEnrollmentsPageContent,
  type EnrollmentsPageContent,
} from "@/lib/enrollmentsContent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const content = await getEnrollmentsPageContent();
    return NextResponse.json({ content }, { status: 200 });
  } catch (error) {
    console.error("GET /api/enrollments-page error:", error);
    return NextResponse.json(
      { error: "Failed to load enrollments page content" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<EnrollmentsPageContent> & {
      content?: Partial<EnrollmentsPageContent>;
    };
    const payload = body?.content ?? body;

    await connectDB();

    const nextDoc: EnrollmentsPageContent = {
      key: "default",
      hero: {
        ...DEFAULT_ENROLLMENTS_CONTENT.hero,
        ...(payload?.hero || {}),
      },
      learningStudio: {
        ...DEFAULT_ENROLLMENTS_CONTENT.learningStudio,
        ...(payload?.learningStudio || {}),
        items:
          Array.isArray(payload?.learningStudio?.items) &&
          payload.learningStudio.items.length > 0
            ? payload.learningStudio.items
            : DEFAULT_ENROLLMENTS_CONTENT.learningStudio.items,
      },
      programsSection: {
        ...DEFAULT_ENROLLMENTS_CONTENT.programsSection,
        ...(payload?.programsSection || {}),
        programs:
          Array.isArray(payload?.programsSection?.programs) &&
          payload.programsSection.programs.length > 0
            ? payload.programsSection.programs
            : DEFAULT_ENROLLMENTS_CONTENT.programsSection.programs,
      },
      testimonialsSection: {
        ...DEFAULT_ENROLLMENTS_CONTENT.testimonialsSection,
        ...(payload?.testimonialsSection || {}),
        items:
          Array.isArray(payload?.testimonialsSection?.items) &&
          payload.testimonialsSection.items.length > 0
            ? payload.testimonialsSection.items
            : DEFAULT_ENROLLMENTS_CONTENT.testimonialsSection.items,
      },
    };

    const updated = await EnrollmentsPageModel.findOneAndUpdate(
      { key: "default" },
      { $set: nextDoc },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();

    return NextResponse.json(
      { content: updated ?? nextDoc },
      { status: 200 }
    );
  } catch (error) {
    console.error("PUT /api/enrollments-page error:", error);
    return NextResponse.json(
      { error: "Failed to save enrollments page content" },
      { status: 500 }
    );
  }
}