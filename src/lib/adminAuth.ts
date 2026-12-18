import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "synthbit_admin_session";

function getSecret(): string | null {
  const secret = process.env.ADMIN_DASHBOARD_KEY?.trim();
  return secret && secret.length >= 16 ? secret : null;
}

export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createSessionToken(rememberDevice: boolean): string {
  const secret = getSecret();
  if (!secret) throw new Error("ADMIN_DASHBOARD_KEY is missing or too short (min 16 chars).");

  const maxAgeMs = (rememberDevice ? 30 : 1) * 24 * 60 * 60 * 1000;
  const payload = JSON.stringify({
    role: "admin",
    exp: Date.now() + maxAgeMs,
    nonce: crypto.randomBytes(16).toString("hex"),
  });

  const encoded = Buffer.from(payload).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  const secret = getSecret();
  if (!secret || !token) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  if (!safeEqual(sig, expectedSig)) return false;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    return payload.role === "admin" && typeof payload.exp === "number" && Date.now() < payload.exp;
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}