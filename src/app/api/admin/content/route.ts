import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/mongodb";
import SiteContent from "../../../../models/SiteContent";

function isAuthorized(req: Request) {
  const key = req.headers.get("x-admin-key");
  return Boolean(process.env.ADMIN_DASHBOARD_KEY && key === process.env.ADMIN_DASHBOARD_KEY);
}

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const key = searchParams.get("key");

    if (key) {
      const doc = await SiteContent.findOne({ key }).lean();
      return NextResponse.json({ success: true, data: doc });
    }

    const docs = await SiteContent.find().lean();
    return NextResponse.json({ success: true, data: docs });
  } catch (error) {
    console.error("Content GET error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch content" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    if (!isAuthorized(req)) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = await req.json();
    const key = String(body.key ?? "").trim();
    if (!key || body.payload === undefined) {
      return NextResponse.json({ success: false, message: "key and payload are required" }, { status: 400 });
    }

    const updated = await SiteContent.findOneAndUpdate(
      { key },
      { $set: { payload: body.payload } },
      { upsert: true, new: true }
    ).lean();

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Content PUT error:", error);
    return NextResponse.json({ success: false, message: "Failed to save content" }, { status: 500 });
  }
}