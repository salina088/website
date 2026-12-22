import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "../../../lib/mongodb";
import { ContactMessage } from "../../../models/ContactMessage";
import SiteContent from "../../../models/SiteContent";

export const dynamic = "force-dynamic";

const CONTACT_CMS_KEY = "contact-page";

export const DEFAULT_CONTACT_CMS = {
  heroBadge: "CONTACT US",
  heroTitle: "Get in Touch With SynthBit",
  heroSubtitle:
    "Have a question about our services, partnerships, or support? Send us a message and our team will respond promptly.",
  officeLabel: "Our Office",
  officeAddress: "Butwal-06, Amarpath, Rupandehi, Nepal",
  emailLabel: "Email Us",
  email: "info@synthbitgroup.com",
  workingHoursLabel: "Working Hours",
  workingHours: "Sunday - Friday: 10:00 AM - 6:00 PM",
  mapTitle: "SynthBit Technologies Pvt. Ltd.",
  mapSubtitle: "6 Amarpath, Butwal, Lumbini Province",
  mapOpenUrl:
    "https://www.google.com/maps/search/?api=1&query=Butwal+Amarpath+Rupandehi+Nepal",
  mapEmbedUrl:
    "https://www.google.com/maps?q=Amarpath,Butwal,Rupandehi,Nepal&output=embed",
};

function isMeaningfulText(text: string, minWords: number): boolean {
  const words = text
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z]/g, ""))
    .filter(Boolean);

  if (words.length < minWords) return false;

  const validWords = words.filter(
    (w) =>
      w.length >= 2 &&
      /[aeiouyAEIOUY]/.test(w) &&
      !/(.)\1{3,}/i.test(w)
  );

  return validWords.length >= Math.max(2, minWords - 1);
}

const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Name must be at least 3 characters.")
    .regex(/^[a-zA-Z\s.'-]+$/, "Name should contain only letters and spaces.")
    .refine((val) => /[aeiouyAEIOUY]/.test(val), "Please enter a valid full name."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^[+\d\s()-]{7,18}$/.test(val),
      "Please enter a valid phone number."
    ),
  subject: z
    .string()
    .trim()
    .min(5, "Subject must be at least 5 characters.")
    .refine((val) => isMeaningfulText(val, 2), "Please enter a clear subject."),
  message: z
    .string()
    .trim()
    .min(15, "Message must be at least 15 characters.")
    .refine((val) => isMeaningfulText(val, 3), "Please write a clear message."),
});

export async function GET() {
  try {
    if (!process.env.MONGODB_URI) {
      return NextResponse.json({ success: true, content: DEFAULT_CONTACT_CMS });
    }

    await connectDB();
    const doc = await SiteContent.findOneAndUpdate(
      { key: CONTACT_CMS_KEY },
      { $setOnInsert: { key: CONTACT_CMS_KEY, payload: DEFAULT_CONTACT_CMS } },
      { upsert: true, new: true, lean: true }
    );

    const content = {
      ...DEFAULT_CONTACT_CMS,
      ...((doc as { payload?: Record<string, unknown> } | null)?.payload ?? {}),
    };

    return NextResponse.json({ success: true, content }, { status: 200 });
  } catch (error) {
    console.error("GET /api/contact error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load contact content." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);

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

    const payload = {
      fullName: parsed.data.fullName,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone ?? "",
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: "unread" as const,
    };

    if (!process.env.MONGODB_URI) {
      console.log("New Contact Message (DB not connected yet):", payload);
      return NextResponse.json(
        {
          success: true,
          message: "Message validated & received!",
        },
        { status: 201 }
      );
    }

    await connectDB();
    const saved = await ContactMessage.create(payload);

    return NextResponse.json(
      {
        success: true,
        message: "Message sent and saved to database!",
        id: String(saved._id),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/contact error:", error);
    return NextResponse.json(
      { success: false, message: "Server error while sending message." },
      { status: 500 }
    );
  }
}