import { NextRequest, NextResponse } from "next/server";
import mongoose, { type Model } from "mongoose";
import { z } from "zod";
import { connectDB } from "../../../../../lib/mongodb";
import { isAdminRequestAuthorized } from "../../../../../lib/adminAuth";
import { ContactMessage } from "../../../../../models/ContactMessage";

export const dynamic = "force-dynamic";

type ContactMessageDoc = {
  _id: unknown;
  fullName?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
  status: "unread" | "replied" | "archived";
  createdAt?: Date;
  updatedAt?: Date;
};

const ContactMessageModel = ContactMessage as unknown as Model<ContactMessageDoc>;

const patchSchema = z.object({
  status: z.enum(["unread", "replied", "archived"]),
});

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

    const body = await req.json().catch(() => null);
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid status value." },
        { status: 400 }
      );
    }

    await connectDB();
    const updated = await ContactMessageModel.findByIdAndUpdate(
      id,
      { $set: { status: parsed.data.status } },
      { new: true }
    ).lean<ContactMessageDoc | null>();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Message not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Status updated.",
      data: {
        ...updated,
        _id: String(updated._id),
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/contact-messages/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update message status." },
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
    const deleted = await ContactMessageModel.findByIdAndDelete(id).lean();

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Message not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Message deleted.",
      id,
    });
  } catch (error) {
    console.error("DELETE /api/admin/contact-messages/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete message." },
      { status: 500 }
    );
  }
}