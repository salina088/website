import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "../../../lib/mongodb";
import Enrollment from "../../../models/Enrollment";

export const dynamic = "force-dynamic";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function csvCell(value: unknown): string {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}

function formatCsvDate(val: unknown): string {
  if (!val) return "Recent";

  const d = new Date(String(val));
  if (Number.isNaN(d.getTime())) return "Recent";

  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const VALID_STATUSES = new Set([
  "new",
  "contacted",
  "enrolled",
  "archived",
]);

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();

    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const address = String(body.address ?? "").trim();
    const course = String(body.course ?? body.programTitle ?? "").trim();
    const programId = body.programId
      ? String(body.programId).trim()
      : undefined;
    const message = body.message
      ? String(body.message).trim()
      : undefined;

    if (!fullName || !email || !phone || !address || !course) {
      return NextResponse.json(
        {
          success: false,
          message: "Please fill in all required fields.",
        },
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
      error instanceof Error
        ? error.message
        : "Database connection or save error";

    return NextResponse.json(
      {
        success: false,
        message: `Enrollment failed: ${reason}`,
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);

    const internOnly = searchParams.get("internOnly") === "true";
    const statusParam = (searchParams.get("status") || "all")
      .trim()
      .toLowerCase();
    const q = (searchParams.get("q") || "").trim();
    const format = (searchParams.get("format") || "json")
      .trim()
      .toLowerCase();

    // Fix: use a Mongoose query filter type instead of Record<string, unknown>.
    const filter: any = {};

    if (internOnly) {
      filter.course = {
        $regex: "intern",
        $options: "i",
      };
    }

    if (statusParam !== "all" && VALID_STATUSES.has(statusParam)) {
      filter.status = statusParam;
    }

    if (q) {
      const escaped = escapeRegex(q);

      filter.$or = [
        { fullName: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
        { phone: { $regex: escaped, $options: "i" } },
        { address: { $regex: escaped, $options: "i" } },
        { course: { $regex: escaped, $options: "i" } },
      ];
    }

    const rows = await Enrollment.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    const enrollments = rows.map((r) => ({
      ...r,
      _id: String(r._id),
      createdAt: r.createdAt
        ? new Date(String(r.createdAt)).toISOString()
        : undefined,
      updatedAt: r.updatedAt
        ? new Date(String(r.updatedAt)).toISOString()
        : undefined,
    }));

    if (format === "csv") {
      const headers = [
        "Name",
        "Email",
        "Phone",
        "Address",
        "Course",
        "Status",
        "Date",
      ];

      const lines = enrollments.map((r) =>
        [
          csvCell(r.fullName || "—"),
          csvCell(r.email || ""),
          csvCell(r.phone || ""),
          csvCell(r.address || ""),
          csvCell(r.course || "—"),
          csvCell(r.status || "new"),
          csvCell(formatCsvDate(r.createdAt)),
        ].join(",")
      );

      const csv = [headers.map(csvCell).join(","), ...lines].join("\n");

      const filename = internOnly
        ? "synthbit-intern-enrollments.csv"
        : "synthbit-enrollments.csv";

      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "no-store",
        },
      });
    }

    return NextResponse.json(
      { success: true, enrollments },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/enroll error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load enrollments",
        enrollments: [],
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    let id = searchParams.get("id")?.trim() || "";

    if (!id) {
      const body = await req.json().catch(() => null);
      id = typeof body?.id === "string" ? body.id.trim() : "";
    }

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Valid enrollment ID is required." },
        { status: 400 }
      );
    }

    const deleted = await Enrollment.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Enrollment not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, deletedId: id },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/enroll error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete enrollment." },
      { status: 500 }
    );
  }
}