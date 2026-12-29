import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { isAdminRequestAuthorized } from "@/lib/adminAuth";
import { ProjectInquiry } from "@/models/ProjectInquiry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await isAdminRequestAuthorized(req))) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ success: false, message: "Invalid inquiry ID." }, { status: 400 });
    }

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json({ success: false, message: "Invalid JSON body." }, { status: 400 });
    }

    const update: Record<string, unknown> = {};
    const name = body.clientName ?? body.fullName ?? body.name;
    if (typeof name === "string" && name.trim().length >= 2) {
      update.clientName = name.trim();
      update.fullName = name.trim();
    }
    if (typeof body.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
      update.email = body.email.trim();
    }
    if (typeof body.service === "string" && body.service.trim()) {
      update.service = body.service.trim();
    }
    if (typeof body.budget === "string" && body.budget.trim()) {
      update.budget = body.budget.trim();
    }
    const brief = body.brief ?? body.details ?? body.message;
    if (typeof brief === "string" && brief.trim()) {
      update.brief = brief.trim();
      update.details = brief.trim();
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ success: false, message: "No valid fields to update." }, { status: 400 });
    }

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
      { success: true, data: { ...updated, _id: String(updated._id) } },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("PATCH /api/admin/project-inquiries/[id] error:", error);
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
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ success: false, message: "Invalid inquiry ID." }, { status: 400 });
    }

    await connectDB();
    const deleted = await ProjectInquiry.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ success: false, message: "Inquiry not found." }, { status: 404 });
    }

    return NextResponse.json(
      { success: true, data: { _id: id, deleted: true } },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("DELETE /api/admin/project-inquiries/[id] error:", error);
    return NextResponse.json({ success: false, message: "Failed to delete inquiry." }, { status: 500 });
  }
}