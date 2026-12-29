import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { connectDB } from "../../../lib/mongodb";
import Enrollment from "../../../models/Enrollment";

export const dynamic = "force-dynamic";

type EnrollmentStatus = "new" | "contacted" | "enrolled" | "archived";

type EnrollmentRow = {
  _id: unknown;
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  course?: string;
  status?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

const NO_STORE_JSON = { "Cache-Control": "no-store" } as const;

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

function revalidateEnrollmentViews(): void {
  revalidatePath("/enrollments", "page");
  revalidatePath("/admin/enrollments", "page");
}

const VALID_STATUSES = new Set<EnrollmentStatus>([
  "new",
  "contacted",
  "enrolled",
  "archived",
]);

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const address = String(body.address ?? "").trim();
    const course = String(body.course ?? body.programTitle ?? "").trim();
    const programId =
      typeof body.programId === "string" && body.programId.trim()
        ? body.programId.trim()
        : undefined;
    const message =
      typeof body.message === "string" && body.message.trim()
        ? body.message.trim()
        : undefined;

    if (!fullName || !email || !phone || !address || !course) {
      return NextResponse.json(
        {
          success: false,
          message: "Please fill in all required fields.",
        },
        { status: 400, headers: NO_STORE_JSON }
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

    revalidateEnrollmentViews();

    return NextResponse.json(
      {
        success: true,
        message: `You are enrolled in ${course}!`,
        enrollmentId: String(enrollment._id),
        data: enrollment,
      },
      { status: 201, headers: NO_STORE_JSON }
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
      { status: 500, headers: NO_STORE_JSON }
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

    const filter: Record<string, unknown> = {};

    if (internOnly) {
      filter.course = { $regex: "intern", $options: "i" };
    }

    if (
      statusParam !== "all" &&
      VALID_STATUSES.has(statusParam as EnrollmentStatus)
    ) {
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

    const rows = (await Enrollment.find(filter)
      .sort({ createdAt: -1 })
      .lean()) as unknown as EnrollmentRow[];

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
      { status: 200, headers: NO_STORE_JSON }
    );
  } catch (error) {
    console.error("GET /api/enroll error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load enrollments",
        enrollments: [],
      },
      { status: 500, headers: NO_STORE_JSON }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    await connectDB();

    const body = (await req.json().catch(() => ({}))) as {
      action?: unknown;
      clearEnrollments?: unknown;
    };

    if (body.action !== "reset") {
      return NextResponse.json(
        { success: false, message: "Unsupported action." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    // Optional: only use if you explicitly want to wipe student Enrollment docs.
    let deletedEnrollments = 0;
    if (body.clearEnrollments === true) {
      const res = await Enrollment.deleteMany({});
      deletedEnrollments = res.deletedCount ?? 0;
    }

    // Wire your Enrollments page CMS model here so the public page actually resets:
    // const db = mongoose.connection.db;
    // await db?.collection("enrollments_page_content").deleteMany({});

    revalidateEnrollmentViews();

    return NextResponse.json(
      {
        success: true,
        message: "Enrollments page revalidated.",
        deletedEnrollments,
      },
      { status: 200, headers: NO_STORE_JSON }
    );
  } catch (error) {
    console.error("PATCH /api/enroll error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to reset enrollments page." },
      { status: 500, headers: NO_STORE_JSON }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    let id = searchParams.get("id")?.trim() || "";

    if (!id) {
      const body = (await req.json().catch(() => null)) as {
        id?: unknown;
      } | null;
      id = typeof body?.id === "string" ? body.id.trim() : "";
    }

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Valid enrollment ID is required." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    const deleted = await Enrollment.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Enrollment not found." },
        { status: 404, headers: NO_STORE_JSON }
      );
    }

    revalidateEnrollmentViews();

    return NextResponse.json(
      { success: true, deletedId: id },
      { status: 200, headers: NO_STORE_JSON }
    );
  } catch (error) {
    console.error("DELETE /api/enroll error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete enrollment." },
      { status: 500, headers: NO_STORE_JSON }
    );
  }
}