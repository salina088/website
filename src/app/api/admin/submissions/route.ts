import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "../../../../lib/mongodb";
import { isAdminRequestAuthorized } from "../../../../lib/adminAuth";
import Enrollment from "../../../../models/Enrollment";
import { ContactMessage } from "../../../../models/ContactMessage";
import { ProjectInquiry } from "../../../../models/ProjectInquiry";

export const dynamic = "force-dynamic";

function serializeDoc(doc: Record<string, unknown>) {
  return {
    ...doc,
    _id: doc._id ? String(doc._id) : "",
    createdAt: doc.createdAt
      ? new Date(String(doc.createdAt)).toISOString()
      : undefined,
    updatedAt: doc.updatedAt
      ? new Date(String(doc.updatedAt)).toISOString()
      : undefined,
  };
}

export async function GET(req: NextRequest) {
  try {
    if (!(await isAdminRequestAuthorized(req))) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const [rawEnrollments, rawMessages, rawInquiries, rawApplications] =
      await Promise.all([
        Enrollment.find().sort({ createdAt: -1 }).lean(),
        ContactMessage.find().sort({ createdAt: -1 }).lean(),
        ProjectInquiry.find().sort({ createdAt: -1 }).lean(),
        // Read career applications directly from the collection without touching CareerApplication.ts
        mongoose.connection.db
          ? mongoose.connection.db
              .collection("careerapplications")
              .find()
              .sort({ createdAt: -1 })
              .toArray()
          : Promise.resolve([]),
      ]);

    const enrollments = (rawEnrollments as Array<Record<string, unknown>>).map(
      serializeDoc
    );
    const messages = (rawMessages as Array<Record<string, unknown>>).map(
      serializeDoc
    );
    const inquiries = (rawInquiries as Array<Record<string, unknown>>).map(
      serializeDoc
    );
    const applications = (
      rawApplications as Array<Record<string, unknown>>
    ).map(serializeDoc);

    return NextResponse.json({
      success: true,
      enrollments,
      data: { enrollments, messages, applications, inquiries },
    });
  } catch (error) {
    console.error("Admin submissions error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load submissions" },
      { status: 500 }
    );
  }
}