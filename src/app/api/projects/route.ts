import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "../../../lib/mongodb";
import { getCmsDb } from "../../../lib/cms-db";
import { ProjectInquiry } from "../../../models/ProjectInquiry";
import {
  DEFAULT_START_PROJECT_CMS,
  mergeStartProjectCms,
} from "../../../lib/startProjectCms";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isMeaningfulText(text: string): boolean {
  const words = text
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z]/g, ""))
    .filter(Boolean);

  if (words.length < 4) return false;

  const validWords = words.filter(
    (w) =>
      w.length >= 2 &&
      /[aeiouyAEIOUY]/.test(w) &&
      !/(.)\1{3,}/i.test(w)
  );

  return validWords.length >= 3;
}

async function getStartProjectValidationConfig() {
  try {
    const db = await getCmsDb();
    const collectionName = process.env.CMS_COLLECTION || "sitecontents";
    const doc = await db
      .collection(collectionName)
      .findOne({ key: "start-project-page" });
    const cms = mergeStartProjectCms(doc?.payload);

    return {
      services: cms.services.length
        ? cms.services
        : DEFAULT_START_PROJECT_CMS.services,
      budgets: cms.budgets.length
        ? cms.budgets
        : DEFAULT_START_PROJECT_CMS.budgets,
      minDetailsChars: Math.max(1, Number(cms.minDetailsChars) || 20),
    };
  } catch {
    return {
      services: DEFAULT_START_PROJECT_CMS.services,
      budgets: DEFAULT_START_PROJECT_CMS.budgets,
      minDetailsChars: DEFAULT_START_PROJECT_CMS.minDetailsChars,
    };
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const config = await getStartProjectValidationConfig();

    const projectSchema = z.object({
      fullName: z
        .string()
        .trim()
        .min(3, "Name must be at least 3 characters.")
        .regex(
          /^[a-zA-Z\s.'-]+$/,
          "Name should contain only letters and spaces."
        )
        .refine(
          (val) => /[aeiouyAEIOUY]/.test(val),
          "Please enter a valid full name."
        ),
      email: z.string().trim().email("Please enter a valid email address."),
      service: z
        .string()
        .trim()
        .refine(
          (val) => config.services.includes(val),
          "Please select a valid service."
        ),
      budget: z
        .string()
        .trim()
        .refine(
          (val) => config.budgets.includes(val),
          "Please select a valid budget range."
        ),
      details: z
        .string()
        .trim()
        .min(
          config.minDetailsChars,
          `Project details must be at least ${config.minDetailsChars} characters.`
        )
        .refine(
          isMeaningfulText,
          "Please write a clear description of your project (at least 4 real words)."
        ),
    });

    const parsed = projectSchema.safeParse(body);

    if (!parsed.success) {
      const flattened = parsed.error.flatten().fieldErrors;
      const fieldErrors: Record<string, string> = {};
      for (const [key, msgs] of Object.entries(flattened)) {
        if (msgs && msgs.length > 0) fieldErrors[key] = msgs[0];
      }

      return NextResponse.json(
        {
          success: false,
          message: "Please fix the validation errors.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    if (!process.env.MONGODB_URI) {
      return NextResponse.json(
        {
          success: false,
          message: "Database is not configured (MONGODB_URI missing).",
        },
        { status: 500 }
      );
    }

    await connectDB();
    const inquiry = await ProjectInquiry.create({
      ...parsed.data,
      status: "new",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Project inquiry submitted and saved to database!",
        id: String(inquiry._id),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/projects error:", error);
    return NextResponse.json(
      { success: false, message: "Server error while processing inquiry." },
      { status: 500 }
    );
  }
}