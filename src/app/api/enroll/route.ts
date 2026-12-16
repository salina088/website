import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Enrollment from "@/models/Enrollment";

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();

    const enrollment = await Enrollment.create({
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      course: body.course,
      message: body.message,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Enrollment submitted successfully!",
        data: enrollment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Enrollment Error:", error);

    return NextResponse.json(
      { success: false, message: "Enrollment failed." },
      { status: 500 }
    );
  }
}