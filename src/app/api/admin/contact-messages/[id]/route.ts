import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { isAdminRequestAuthorized } from "@/lib/adminAuth";
import { ContactMessage } from "@/models/ContactMessage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Status = "unread" | "replied" | "archived";

const VALID_STATUSES = new Set<Status>(["unread", "replied", "archived"]);

function serializeDoc(doc: Record<string, unknown>) {
  return {
    ...doc,
    _id: doc._id ? String(doc._id) : "",
    status: VALID_STATUSES.has(doc.status as Status)
      ? (doc.status as Status)
      : "unread",
    createdAt: doc.createdAt
      ? new Date(String(doc.createdAt)).toISOString()
      : undefined,
    updatedAt: doc.updatedAt
      ? new Date(String(doc.updatedAt)).toISOString()
      : undefined,
  };
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await isAdminRequestAuthorized(req))) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid message ID." },
        { status: 400 }
      );
    }

    await connectDB();
    const doc = await ContactMessage.findById(id).lean<Record<string, unknown> | null>();
    if (!doc) {
      return NextResponse.json(
        { success: false, message: "Contact message not found." },
        { status: 404 }
      );
    }

    const data = serializeDoc(doc);
    return NextResponse.json(
      { success: true, data },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/admin/contact-messages/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load contact message." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await isAdminRequestAuthorized(req))) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid message ID." },
        { status: 400 }
      );
    }

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const update: Record<string, unknown> = {};

    const rawName = body.fullName ?? body.name;
    if (typeof rawName === "string") {
      const trimmed = rawName.trim();
      if (trimmed.length < 2) {
        return NextResponse.json(
          { success: false, message: "Name must be at least 2 characters." },
          { status: 400 }
        );
      }
      update.fullName = trimmed;
      update.name = trimmed;
    }

    if (typeof body.email === "string") {
      const trimmed = body.email.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return NextResponse.json(
          { success: false, message: "Invalid email address." },
          { status: 400 }
        );
      }
      update.email = trimmed;
    }

    if (body.phone !== undefined) {
      update.phone =
        typeof body.phone === "string" && body.phone.trim()
          ? body.phone.trim()
          : "";
    }

    if (typeof body.subject === "string") {
      update.subject = body.subject.trim();
    }

    if (typeof body.message === "string") {
      const trimmed = body.message.trim();
      if (!trimmed) {
        return NextResponse.json(
          { success: false, message: "Message cannot be empty." },
          { status: 400 }
        );
      }
      update.message = trimmed;
    }

    if (body.status !== undefined) {
      const status = String(body.status).toLowerCase() as Status;
      if (!VALID_STATUSES.has(status)) {
        return NextResponse.json(
          { success: false, message: "Invalid status value." },
          { status: 400 }
        );
      }
      update.status = status;
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields to update." },
        { status: 400 }
      );
    }

    await connectDB();

    const updated = await ContactMessage.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true }
    ).lean<Record<string, unknown> | null>();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Contact message not found." },
        { status: 404 }
      );
    }

    const data = serializeDoc(updated);
    return NextResponse.json(
      { success: true, data },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("PATCH /api/admin/contact-messages/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update contact message." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await isAdminRequestAuthorized(req))) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid message ID." },
        { status: 400 }
      );
    }

    await connectDB();
    const deleted = await ContactMessage.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Contact message not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, data: { _id: id, deleted: true } },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("DELETE /api/admin/contact-messages/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete contact message." },
      { status: 500 }
    );
  }
}