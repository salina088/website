import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  getAdminSecret,
  isAdminRequestAuthorized,
  signAdminSession,
} from "../../../../lib/adminAuth";
import crypto from "crypto";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getSafeNext(rawNext: unknown): string {
  if (typeof rawNext !== "string") return "/admin/dashboard";
  if (!rawNext.startsWith("/admin/dashboard") || rawNext.startsWith("//")) {
    return "/admin/dashboard";
  }
  return rawNext;
}

function expireAdminCookies(cookieStore: Awaited<ReturnType<typeof cookies>>) {
  for (const name of [
    "synthbit_admin_session",
    "admin_session",
    "synthbit_session",
  ]) {
    cookieStore.set(name, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(0),
      maxAge: 0,
    });
  }
}

export async function GET() {
  const ok = await isAdminRequestAuthorized();
  if (!ok) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const password = String(body?.key ?? body?.password ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const rememberDevice = Boolean(body?.rememberDevice);
  const redirectTo = getSafeNext(body?.next);

  const expectedSecret = getAdminSecret();
  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!expectedSecret) {
    return NextResponse.json(
      { success: false, message: "ADMIN_PASSWORD is missing in environment." },
      { status: 500 }
    );
  }

  const passwordOk = Boolean(password) && safeEqual(password, expectedSecret);
  const emailOk = expectedEmail ? Boolean(email) && safeEqual(email, expectedEmail) : true;

  if (!passwordOk || !emailOk) {
    const cookieStore = await cookies();
    expireAdminCookies(cookieStore);
    return NextResponse.json(
      { success: false, message: "Invalid email or password" },
      { status: 401 }
    );
  }

  const maxAgeSeconds = (rememberDevice ? 30 : 7) * 24 * 60 * 60;
  const token = signAdminSession(expectedSecret, rememberDevice);

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  });

  return NextResponse.json({ success: true, redirectTo });
}

export async function DELETE() {
  const cookieStore = await cookies();
  expireAdminCookies(cookieStore);
  return NextResponse.json({ success: true });
}