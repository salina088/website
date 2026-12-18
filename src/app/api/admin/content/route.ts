import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { MongoClient, type Db } from "mongodb";

export const runtime = "nodejs";

const ALLOWED_KEYS = new Set([
  "home-page",
  "home-hero",
  "home-partners",
  "home-expertise",
  "home-about",
  "home-testimonials",
  "settings",
]);

const COOKIE_NAMES = [
  "synthbit_admin_session",
  "admin_session",
  "synthbit_session",
];

declare global {
  // eslint-disable-next-line no-var
  var __synthbitMongoClientPromise: Promise<MongoClient> | undefined;
}

async function getMongoDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (!global.__synthbitMongoClientPromise) {
    const client = new MongoClient(uri);
    global.__synthbitMongoClientPromise = client.connect();
  }

  const client = await global.__synthbitMongoClientPromise;
  const dbName = process.env.MONGODB_DB || "synthbit";
  return client.db(dbName);
}

function verifyHmacToken(token: string): boolean {
  const secret =
    process.env.ADMIN_SESSION_SECRET ||
    process.env.AUTH_SECRET ||
    process.env.SESSION_SECRET;

  // Support signed `payload.signature` tokens when a secret is configured.
  const dotIdx = token.lastIndexOf(".");
  if (secret && dotIdx > 0) {
    const payload = token.slice(0, dotIdx);
    const sig = token.slice(dotIdx + 1);
    const expected = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");

    const sigBuf = Buffer.from(sig, "utf8");
    const expBuf = Buffer.from(expected, "utf8");
    if (sigBuf.length !== expBuf.length) return false;
    return crypto.timingSafeEqual(sigBuf, expBuf);
  }

  return token.trim().length >= 16;
}

async function isAuthorized(req: NextRequest): Promise<boolean> {
  const cookieStore = await cookies();
  for (const name of COOKIE_NAMES) {
    const val =
      cookieStore.get(name)?.value || req.cookies.get(name)?.value || "";
    if (val && verifyHmacToken(val)) {
      return true;
    }
  }
  return false;
}

export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("key") || "home-page";
  if (!ALLOWED_KEYS.has(key)) {
    return NextResponse.json(
      { ok: false, message: "Invalid content key." },
      { status: 400 }
    );
  }

  try {
    const db = await getMongoDb();
    const collectionName = process.env.CMS_COLLECTION || "sitecontents";
    const doc = await db.collection(collectionName).findOne({ key });

    return NextResponse.json({
      ok: true,
      data: doc ?? { key, payload: null },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Database read failed.";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  if (!(await isAuthorized(req))) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized — please sign in again on /admin." },
      { status: 401 }
    );
  }

  const body = await req.json().catch(() => null);
  const key = typeof body?.key === "string" ? body.key : "";
  const payload = body?.payload;

  if (
    !key ||
    !ALLOWED_KEYS.has(key) ||
    !payload ||
    typeof payload !== "object" ||
    Array.isArray(payload)
  ) {
    return NextResponse.json(
      { ok: false, message: "Invalid key or payload." },
      { status: 400 }
    );
  }

  try {
    const db = await getMongoDb();
    const collectionName = process.env.CMS_COLLECTION || "sitecontents";
    const now = new Date().toISOString();

    const result = await db.collection(collectionName).updateOne(
      { key },
      {
        $set: { key, payload, updatedAt: now },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    revalidatePath("/");

    return NextResponse.json({
      ok: true,
      key,
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
      upsertedId: result.upsertedId ?? null,
      data: { key, payload, updatedAt: now },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save content.";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}