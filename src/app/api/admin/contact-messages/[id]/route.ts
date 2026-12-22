import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { isAdminRequestAuthorized } from "@/lib/adminAuth";
import { ContactMessage } from "@/models/ContactMessage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    if (!(await isAdminRequestAuthorized(req))) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const rows = await ContactMessage.find({})
      .sort({ createdAt: -1 })
      .lean<Array<Record<string, unknown>>>();

    const messages = rows.map((doc) => ({
      ...doc,
      _id: doc._id ? String(doc._id) : "",
      status: (doc.status as "unread" | "replied" | "archived") || "unread",
      createdAt: doc.createdAt
        ? new Date(String(doc.createdAt)).toISOString()
        : undefined,
      updatedAt: doc.updatedAt
        ? new Date(String(doc.updatedAt)).toISOString()
        : undefined,
    }));

    return NextResponse.json(
      { success: true, data: { messages, contactMessages: messages } },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/admin/contact-messages error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load contact messages." },
      { status: 500 }
    );
  }
}