import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { isAdminRequestAuthorized } from "@/lib/adminAuth";
import { ProjectInquiry } from "@/models/ProjectInquiry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const patchSchema = z
  .object({
    status: z.enum(["new", "contacted", "closed"]).optional(),
    fullName: z.string().trim().min(2, "Name must be at least 2 characters.").optional(),
    email: z.string().trim().email("Invalid email address.").optional(),
    service: z.string().trim().min(1, "Service is required.").optional(),
    budget: z.string().trim().min(1, "Budget is required.").optional(),
    details: z.string().trim().min(1, "Project details are required.").optional(),
  })
  .refine((v) => Object.keys(v).length > 0, {
    message: "No valid fields to update.",
  });

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await isAdminRequestAuthorized(req))) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "Invalid inquiry ID." }, { status: 400 });
    }

    const raw = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!raw || typeof raw !== "object") {
      return NextResponse.json({ success: false, message: "Invalid JSON body." }, { status: 400 });
    }

    const normalized = {
      status: raw.status,
      fullName: raw.fullName ?? raw.clientName,
      email: raw.email,
      service: raw.service,
      budget: raw.budget,
      details: raw.details ?? raw.brief,
    };

    const parsed = patchSchema.safeParse(normalized);
    if (!parsed.success) {
      const firstErr = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      return NextResponse.json(
        { success: false, message: firstErr || "Invalid inquiry data." },
        { status: 400 }
      );
    }

    const update = Object.fromEntries(
      Object.entries(parsed.data).filter(([, val]) => val !== undefined)
    );

    await connectDB();
    const updated = await ProjectInquiry.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true }
    ).lean<Record<string, unknown> | null>();

    if (!updated) {
      return NextResponse.json({ success: false, message: "Inquiry not found." }, { status: 404 });
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          ...updated,
          _id: String(updated._id),
          clientName: String(updated.fullName ?? ""),
          brief: String(updated.details ?? ""),
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("PATCH project inquiry error:", error);
    return NextResponse.json({ success: false, message: "Failed to update inquiry." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await isAdminRequestAuthorized(req))) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "Invalid inquiry ID." }, { status: 400 });
    }

    await connectDB();
    const deleted = await ProjectInquiry.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ success: false, message: "Inquiry not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, deletedId: id });
  } catch (error) {
    console.error("DELETE project inquiry error:", error);
    return NextResponse.json({ success: false, message: "Failed to delete inquiry." }, { status: 500 });
  }
}