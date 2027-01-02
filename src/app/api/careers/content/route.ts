import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isAdminRequestAuthorized } from "../../../../lib/adminAuth";
import {
  CAREERS_LOOKUP_KEYS,
  CAREERS_PAGE_KEY,
  CareersContentModel,
  getCareersPageContent,
  normalizeCareersPayload,
} from "../../../../lib/careerscontent.server";
import {
  DEFAULT_CAREERS_CONTENT,
  type CareersPageContentPayload,
} from "../../../../lib/careerscontent";
import { connectDB } from "../../../../lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const requiredText = (max: number) => z.string().trim().min(1).max(max);

const careersPayloadSchema = z
  .object({
    hero: z
      .object({
        badge: requiredText(120),
        headline: requiredText(200),
        highlightText: requiredText(200),
        locationTag: requiredText(120),
        ctaLabel: requiredText(120),
        snapshotSummary: requiredText(200),
        description: requiredText(2000),
      })
      .strict(),
    culture: z
      .array(
        z
          .object({
            id: requiredText(120),
            title: requiredText(200),
            description: requiredText(2000),
          })
          .strict()
      )
      .max(50),
    roles: z
      .array(
        z
          .object({
            id: requiredText(120),
            code: requiredText(40),
            title: requiredText(200),
            department: requiredText(120),
            location: requiredText(120),
            type: requiredText(120),
            summary: requiredText(2000),
          })
          .strict()
      )
      .max(50),
    hiring: z
      .array(
        z
          .object({
            id: requiredText(120),
            step: requiredText(40),
            title: requiredText(200),
            description: requiredText(2000),
          })
          .strict()
      )
      .max(50),
  })
  .strict();

function toRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

function nonEmpty(val: unknown, fallback: string): string {
  const s = String(val ?? "").trim();
  return s.length > 0 ? s : fallback;
}

function sanitizeCareersInput(raw: unknown): unknown {
  if (typeof raw !== "object" || raw === null) return raw;
  const obj = raw as Record<string, unknown>;
  const heroRaw = toRecord(obj.hero);

  const hero = {
    badge: nonEmpty(heroRaw.badge, DEFAULT_CAREERS_CONTENT.hero.badge),
    headline: nonEmpty(heroRaw.headline, DEFAULT_CAREERS_CONTENT.hero.headline),
    highlightText: nonEmpty(
      heroRaw.highlightText,
      DEFAULT_CAREERS_CONTENT.hero.highlightText
    ),
    locationTag: nonEmpty(
      heroRaw.locationTag,
      DEFAULT_CAREERS_CONTENT.hero.locationTag
    ),
    ctaLabel: nonEmpty(
      heroRaw.ctaLabel,
      DEFAULT_CAREERS_CONTENT.hero.ctaLabel
    ),
    snapshotSummary: nonEmpty(
      heroRaw.snapshotSummary,
      DEFAULT_CAREERS_CONTENT.hero.snapshotSummary
    ),
    description: nonEmpty(
      heroRaw.description,
      DEFAULT_CAREERS_CONTENT.hero.description
    ),
  };

  const culture = Array.isArray(obj.culture)
    ? obj.culture.map((item, i) => {
        const r = toRecord(item);
        return {
          id: nonEmpty(r.id, `culture-${i + 1}`),
          title: nonEmpty(r.title, `Culture Item ${i + 1}`),
          description: nonEmpty(r.description, "Details coming soon."),
        };
      })
    : obj.culture;

  const roles = Array.isArray(obj.roles)
    ? obj.roles.map((item, i) => {
        const r = toRecord(item);
        return {
          id: nonEmpty(r.id, `role-${i + 1}`),
          code: nonEmpty(r.code, `SB-${String(i + 1).padStart(2, "0")}`),
          title: nonEmpty(r.title, `Role ${i + 1}`),
          department: nonEmpty(r.department, "General"),
          location: nonEmpty(r.location, "Remote / Hybrid"),
          type: nonEmpty(r.type, "Full-Time"),
          summary: nonEmpty(r.summary, "Role summary coming soon."),
        };
      })
    : obj.roles;

  const hiring = Array.isArray(obj.hiring)
    ? obj.hiring.map((item, i) => {
        const r = toRecord(item);
        return {
          id: nonEmpty(r.id, `step-${i + 1}`),
          step: nonEmpty(r.step, String(i + 1).padStart(2, "0")),
          title: nonEmpty(r.title, `Step ${i + 1}`),
          description: nonEmpty(r.description, "Step details coming soon."),
        };
      })
    : obj.hiring;

  return { hero, culture, roles, hiring };
}

export async function GET() {
  try {
    const content = await getCareersPageContent();
    return NextResponse.json(
      { success: true, key: CAREERS_PAGE_KEY, content },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/careers/content error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load Careers CMS content." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    if (!(await isAdminRequestAuthorized(req))) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => null);
    const rawContent =
      typeof body === "object" && body !== null && "content" in body
        ? body.content
        : body;

    const normalizedInput = sanitizeCareersInput(rawContent);
    const parsed = careersPayloadSchema.safeParse(normalizedInput);

    if (!parsed.success) {
      const details = parsed.error.issues.map(
        (issue) => `${issue.path.join(".") || "root"}: ${issue.message}`
      );
      console.error("PUT /api/careers/content validation failed:", details);
      return NextResponse.json(
        {
          success: false,
          message: `Invalid Careers CMS content: ${details.slice(0, 3).join(" | ")}`,
          details,
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const content: CareersPageContentPayload = parsed.data;
    await connectDB();

    const updated = await CareersContentModel.findOneAndUpdate(
      { key: { $in: CAREERS_LOOKUP_KEYS } },
      {
        $set: {
          key: CAREERS_PAGE_KEY,
          hero: content.hero,
          culture: content.culture,
          roles: content.roles,
          hiring: content.hiring,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
    )
      .lean<Record<string, unknown>>()
      .exec();

    revalidatePath("/careers");

    return NextResponse.json(
      {
        success: true,
        key: CAREERS_PAGE_KEY,
        message: "Careers CMS content published.",
        content: normalizeCareersPayload(updated ?? content),
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("PUT /api/careers/content error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to publish Careers CMS content." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    if (!(await isAdminRequestAuthorized(req))) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    await connectDB();

    const updated = await CareersContentModel.findOneAndUpdate(
      { key: { $in: CAREERS_LOOKUP_KEYS } },
      {
        $set: {
          key: CAREERS_PAGE_KEY,
          hero: DEFAULT_CAREERS_CONTENT.hero,
          culture: DEFAULT_CAREERS_CONTENT.culture,
          roles: DEFAULT_CAREERS_CONTENT.roles,
          hiring: DEFAULT_CAREERS_CONTENT.hiring,
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        setDefaultsOnInsert: true,
        runValidators: true,
      }
    )
      .lean<Record<string, unknown>>()
      .exec();

    revalidatePath("/careers");

    return NextResponse.json(
      {
        success: true,
        key: CAREERS_PAGE_KEY,
        message: "Careers CMS content reset to defaults.",
        content: normalizeCareersPayload(updated ?? DEFAULT_CAREERS_CONTENT),
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("DELETE /api/careers/content error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to reset Careers CMS content." },
      { status: 500 }
    );
  }
}