import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { isAdminRequestAuthorized } from "@/lib/adminAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ALLOWED_FOLDERS = new Set([
  "partners",
  "expertise",
  "about",
  "footer",
  "cms",
]);

export async function POST(req: NextRequest) {
  try {
    const authorized = await isAdminRequestAuthorized(req);
    if (!authorized) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized." },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "Missing file." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { ok: false, error: "Only image files are allowed." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { ok: false, error: "Max file size is 5MB." },
        { status: 400 }
      );
    }

    const rawFolder =
      typeof formData.get("folder") === "string"
        ? String(formData.get("folder")).trim().toLowerCase()
        : "cms";
    const safeFolder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "cms";
    const folder = `synthbit/${safeFolder}`;

    const buffer = Buffer.from(await file.arrayBuffer());

    const result = await new Promise<{
      secure_url: string;
      public_id: string;
    }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: "image" },
        (err, res) => {
          if (err || !res) {
            reject(err || new Error("Cloudinary upload failed."));
            return;
          }
          resolve({
            secure_url: res.secure_url,
            public_id: res.public_id,
          });
        }
      );
      stream.end(buffer);
    });

    return NextResponse.json(
      { ok: true, url: result.secure_url, publicId: result.public_id },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Cloudinary upload failed." },
      { status: 500 }
    );
  }
}