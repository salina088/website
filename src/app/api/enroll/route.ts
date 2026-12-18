import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/mongodb";
import Enrollment from "../../../models/Enrollment";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const address = String(body.address ?? "").trim();
    const course = String(body.course ?? body.programTitle ?? "").trim();
    const programId = body.programId ? String(body.programId).trim() : undefined;
    const message = body.message ? String(body.message).trim() : undefined;

    if (!fullName || !email || !phone || !address || !course) {
      return NextResponse.json(
        { success: false, message: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    const enrollment = await Enrollment.create({
      fullName,
      email,
      phone,
      address,
      course,
      programId,
      message,
      status: "new",
    });

    return NextResponse.json(
      {
        success: true,
        message: `You are enrolled in ${course}!`,
        enrollmentId: String(enrollment._id),
        data: enrollment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/enroll error:", error);
    const reason =
      error instanceof Error ? error.message : "Database connection or save error";
    return NextResponse.json(
      { success: false, message: `Enrollment failed: ${reason}` },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await connectDB();
    const rows = await Enrollment.find({}).sort({ createdAt: -1 }).lean();
    const enrollments = rows.map((r) => ({
      ...r,
      _id: String(r._id),
      createdAt: r.createdAt ? new Date(String(r.createdAt)).toISOString() : undefined,
      updatedAt: r.updatedAt ? new Date(String(r.updatedAt)).toISOString() : undefined,
    }));

    return NextResponse.json({ success: true, enrollments }, { status: 200 });
  } catch (error) {
    console.error("GET /api/enroll error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load enrollments", enrollments: [] },
      { status: 500 }
    );
  }
}