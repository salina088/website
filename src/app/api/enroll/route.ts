import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/mongodb";
import Enrollment from "../../../models/Enrollment";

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
    console.error("Enrollment Error:", error);

    const reason =
      error instanceof Error ? error.message : "Database connection or save error";

    return NextResponse.json(
      {
        success: false,
        message: `Enrollment failed: ${reason}`,
      },
      { status: 500 }
    );
  }
}