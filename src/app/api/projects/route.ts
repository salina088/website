import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "../../../lib/mongodb";
import { ProjectInquiry } from "../../../models/ProjectInquiry";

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

const projectSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Name must be at least 3 characters.")
    .regex(/^[a-zA-Z\s.'-]+$/, "Name should contain only letters and spaces.")
    .refine((val) => /[aeiouyAEIOUY]/.test(val), "Please enter a valid full name."),
  email: z.string().trim().email("Please enter a valid email address."),
  service: z.enum([
    "Web Development",
    "Mobile App Development",
    "UI/UX Design",
    "Digital Marketing",
    "Others",
  ]),
  budget: z.enum([
    "NPR 5,000 - 10,000",
    "NPR 10,000 - 25,000",
    "NPR 25,000 - 50,000",
    "NPR 50,000+",
    "Not Sure Yet",
  ]),
  details: z
    .string()
    .trim()
    .min(20, "Project details must be at least 20 characters.")
    .refine(
      isMeaningfulText,
      "Please write a clear description of your project (at least 4 real words)."
    ),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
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
      console.log("New Project Inquiry (DB not connected yet):", parsed.data);
      return NextResponse.json(
        {
          success: true,
          message:
            "Project inquiry validated & received! ",
        },
        { status: 201 }
      );
    }

    await connectDB();
    const inquiry = await ProjectInquiry.create(parsed.data);

    return NextResponse.json(
      {
        success: true,
        message: "Project inquiry submitted and saved to database!",
        id: inquiry._id,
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