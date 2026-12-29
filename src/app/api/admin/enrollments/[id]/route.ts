import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { connectDB } from "../../../../../lib/mongodb";
import Enrollment from "../../../../../models/Enrollment";

export const dynamic = "force-dynamic";

const NO_STORE_JSON = { "Cache-Control": "no-store" } as const;
const VALID_STATUSES = new Set(["new", "contacted", "enrolled", "archived"]);

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const cleanId = id?.trim() || "";

    if (!mongoose.Types.ObjectId.isValid(cleanId)) {
      return NextResponse.json(
        { success: false, message: "Invalid enrollment ID." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    await connectDB();

    const enrollment = await Enrollment.findById(cleanId).lean();
    if (!enrollment) {
      return NextResponse.json(
        { success: false, message: "Enrollment not found." },
        { status: 404, headers: NO_STORE_JSON }
      );
    }

    return NextResponse.json(
      {
        success: true,
        enrollment: {
          ...enrollment,
          _id: String(enrollment._id),
        },
      },
      { status: 200, headers: NO_STORE_JSON }
    );
  } catch (error) {
    console.error("GET /api/admin/enrollments/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch enrollment." },
      { status: 500, headers: NO_STORE_JSON }
    );
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const cleanId = id?.trim() || "";

    if (!mongoose.Types.ObjectId.isValid(cleanId)) {
      return NextResponse.json(
        { success: false, message: "Invalid enrollment ID." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    const body = (await req.json().catch(() => null)) as {
      fullName?: unknown;
      email?: unknown;
      phone?: unknown;
      address?: unknown;
      course?: unknown;
      message?: unknown;
      status?: unknown;
      adminNotes?: unknown;
    } | null;

    const update: Record<string, unknown> = {};

    if (typeof body?.fullName === "string") {
      const val = body.fullName.trim();
      if (!val) {
        return NextResponse.json(
          { success: false, message: "Full name cannot be empty." },
          { status: 400, headers: NO_STORE_JSON }
        );
      }
      update.fullName = val;
    }

    if (typeof body?.email === "string") {
      const val = body.email.trim();
      if (!val) {
        return NextResponse.json(
          { success: false, message: "Email cannot be empty." },
          { status: 400, headers: NO_STORE_JSON }
        );
      }
      update.email = val;
    }

    if (typeof body?.phone === "string") {
      const val = body.phone.trim();
      if (!val) {
        return NextResponse.json(
          { success: false, message: "Phone cannot be empty." },
          { status: 400, headers: NO_STORE_JSON }
        );
      }
      update.phone = val;
    }

    if (typeof body?.address === "string") {
      update.address = body.address.trim();
    }

    if (typeof body?.course === "string") {
      const val = body.course.trim();
      if (!val) {
        return NextResponse.json(
          { success: false, message: "Course cannot be empty." },
          { status: 400, headers: NO_STORE_JSON }
        );
      }
      update.course = val;
    }

    if (typeof body?.message === "string") {
      update.message = body.message.trim();
    }

    if (body?.status !== undefined) {
      const nextStatus = String(body.status).trim().toLowerCase();
      if (!VALID_STATUSES.has(nextStatus)) {
        return NextResponse.json(
          { success: false, message: "Invalid status value." },
          { status: 400, headers: NO_STORE_JSON }
        );
      }
      update.status = nextStatus;
    }

    if (typeof body?.adminNotes === "string") {
      update.adminNotes = body.adminNotes;
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields to update." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    await connectDB();

    const updated = await Enrollment.findByIdAndUpdate(
      cleanId,
      { $set: update },
      { returnDocument: "after", runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Enrollment not found." },
        { status: 404, headers: NO_STORE_JSON }
      );
    }

    revalidatePath("/enrollments", "page");
    revalidatePath("/admin/enrollments", "page");
    revalidatePath("/admin/dashboard/enrollments", "page");

    return NextResponse.json(
      {
        success: true,
        enrollment: {
          ...updated,
          _id: String(updated._id),
        },
      },
      { status: 200, headers: NO_STORE_JSON }
    );
  } catch (error) {
    console.error("PATCH /api/admin/enrollments/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update enrollment." },
      { status: 500, headers: NO_STORE_JSON }
    );
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const cleanId = id?.trim() || "";

    if (!mongoose.Types.ObjectId.isValid(cleanId)) {
      return NextResponse.json(
        { success: false, message: "Invalid enrollment ID." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    await connectDB();

    const deleted = await Enrollment.findByIdAndDelete(cleanId).lean();
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Enrollment not found." },
        { status: 404, headers: NO_STORE_JSON }
      );
    }

    revalidatePath("/enrollments", "page");
    revalidatePath("/admin/enrollments", "page");
    revalidatePath("/admin/dashboard/enrollments", "page");

    return NextResponse.json(
      { success: true, deletedId: cleanId },
      { status: 200, headers: NO_STORE_JSON }
    );
  } catch (error) {
    console.error("DELETE /api/admin/enrollments/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete enrollment." },
      { status: 500, headers: NO_STORE_JSON }
    );
  }
}