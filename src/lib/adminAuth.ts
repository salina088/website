import crypto from "crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "synthbit_admin_session";
export const LEGACY_COOKIE_NAMES = [
  "synthbit_admin_session",
  "admin_session",
  "synthbit_session",
];

const SESSION_VERSION = 1;

export function getAdminSecret(): string | null {
  const secret =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    process.env.ADMIN_DASHBOARD_KEY?.trim() ||
    process.env.AUTH_SECRET?.trim() ||
    process.env.SESSION_SECRET?.trim();
  return secret && secret.length > 0 ? secret : null;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function signAdminSession(secret: string, rememberDevice: boolean): string {
  const maxAgeMs = (rememberDevice ? 30 : 7) * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({
      v: SESSION_VERSION,
      role: "admin",
      iat: Date.now(),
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

export function verifyAdminSessionToken(
  token: string | undefined,
  secret: string
): boolean {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  if (!safeEqual(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { v?: number; role?: string; exp?: number };

    return (
      (parsed?.v === undefined || parsed?.v === SESSION_VERSION) &&
      parsed?.role === "admin" &&
      typeof parsed?.exp === "number" &&
      Number.isFinite(parsed.exp) &&
      Date.now() < parsed.exp
    );
  } catch {
    return false;
  }
}

export async function clearAdminSessionCookies(): Promise<void> {
  const cookieStore = await cookies();
  for (const name of LEGACY_COOKIE_NAMES) {
    cookieStore.delete({ name, path: "/" });
  }
}

export async function isAdminRequestAuthorized(
  req?: NextRequest
): Promise<boolean> {
  const secret = getAdminSecret();
  if (!secret) return false;

  let cookieStore: Awaited<ReturnType<typeof cookies>> | null = null;
  try {
    cookieStore = await cookies();
  } catch {
    cookieStore = null;
  }

  for (const name of LEGACY_COOKIE_NAMES) {
    const token =
      req?.cookies.get(name)?.value || cookieStore?.get(name)?.value || "";
    if (verifyAdminSessionToken(token, secret)) {
      return true;
    }
  }
  return false;
}

export const isAdminAuthenticated = isAdminRequestAuthorized;