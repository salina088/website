import crypto from "crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const COOKIE_NAME = "synthbit_admin_session";

function getSecret(): string | null {
  const secret =
    process.env.ADMIN_PASSWORD?.trim() ||
    process.env.ADMIN_DASHBOARD_KEY?.trim();
  return secret && secret.length > 0 ? secret : null;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signSession(secret: string, rememberDevice: boolean): string {
  const maxAgeMs = (rememberDevice ? 30 : 7) * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      exp: Date.now() + maxAgeMs,
      nonce: crypto.randomBytes(12).toString("hex"),
    })
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
}

function verifySession(token: string | undefined, secret: string): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  if (!safeEqual(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );
    return (
      parsed?.role === "admin" &&
      typeof parsed?.exp === "number" &&
      Date.now() < parsed.exp
    );
  } catch {
    return false;
  }
}

export async function GET() {
  const secret = getSecret();
  if (!secret) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!verifySession(token, secret)) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({ authenticated: true });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const password = String(body?.key ?? body?.password ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const rememberDevice = Boolean(body?.rememberDevice);

  const expectedSecret = getSecret();
  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!expectedSecret) {
    return NextResponse.json(
      { success: false, message: "ADMIN_PASSWORD is missing in .env" },
      { status: 500 }
    );
  }

  const passwordOk = safeEqual(password, expectedSecret);
  const emailOk = expectedEmail ? safeEqual(email, expectedEmail) : true;

  if (!passwordOk || !emailOk) {
    return NextResponse.json(
      { success: false, message: "Invalid email or password" },
      { status: 401 }
    );
  }

  const maxAgeSeconds = (rememberDevice ? 30 : 7) * 24 * 60 * 60;
  const token = signSession(expectedSecret, rememberDevice);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  });

  return NextResponse.json({ success: true });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  return NextResponse.json({ success: true });
}