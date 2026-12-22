import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { isAdminRequestAuthorized } from "@/lib/adminAuth";
import { ProjectInquiry } from "@/models/ProjectInquiry";

export const runtime = "nodejs";

const patchSchema = z.object({
  status: z.enum(["new", "contacted", "closed"]),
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
    const parsed = patchSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ success: false, message: "Invalid status value." }, { status: 400 });
    }
    await connectDB();
    const updated = await ProjectInquiry.findByIdAndUpdate(
      id,
      { status: parsed.data.status },
      { new: true }
    ).lean<Record<string, unknown> | null>();
    if (!updated) {
      return NextResponse.json({ success: false, message: "Inquiry not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: { ...updated, _id: String(updated._id) } });
  } catch (error) {
    console.error("PATCH project inquiry error:", error);
    return NextResponse.json({ success: false, message: "Failed to update inquiry status." }, { status: 500 });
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