import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE_NAMES = [
  "synthbit_admin_session",
  "admin_session",
  "synthbit_session",
] as const;

function getAdminSecret(): string | null {
  const secret =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    process.env.ADMIN_DASHBOARD_KEY?.trim() ||
    process.env.AUTH_SECRET?.trim() ||
    process.env.SESSION_SECRET?.trim();
  return secret && secret.length > 0 ? secret : null;
}

function decodeBase64Url(value: string): Uint8Array<ArrayBuffer> {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    "="
  );
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function verifyAdminSessionToken(
  token: string | undefined,
  secret: string
): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payload, signature] = parts;
  if (!payload || !signature) return false;

  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const payloadBytes = new TextEncoder().encode(payload);
    const signatureBytes = decodeBase64Url(signature);
    const validSignature = await crypto.subtle.verify(
      "HMAC",
      key,
      signatureBytes,
      payloadBytes
    );
    if (!validSignature) return false;

    const payloadBytesDecoded = decodeBase64Url(payload);
    const parsed = JSON.parse(
      new TextDecoder().decode(payloadBytesDecoded)
    ) as { v?: number; role?: string; exp?: number };

    return (
      (parsed.v === undefined || parsed.v === 1) &&
      parsed.role === "admin" &&
      typeof parsed.exp === "number" &&
      Number.isFinite(parsed.exp) &&
      Date.now() < parsed.exp
    );
  } catch {
    return false;
  }
}

export async function proxy(req: NextRequest) {
  const secret = getAdminSecret();
  let authenticated = false;

  if (secret) {
    for (const name of SESSION_COOKIE_NAMES) {
      if (
        await verifyAdminSessionToken(req.cookies.get(name)?.value, secret)
      ) {
        authenticated = true;
        break;
      }
    }
  }

  if (!authenticated) {
    if (
      req.nextUrl.pathname === "/api/admin/content" ||
      req.nextUrl.pathname === "/api/admin/submissions"
    ) {
      return NextResponse.json(
        { ok: false, message: "Unauthorized" },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (req.nextUrl.pathname === "/api/cms" && req.method !== "GET") {
      return NextResponse.json(
        { ok: false, message: "Unauthorized" },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const loginUrl = new URL("/admin", req.url);
    const nextTarget = `${req.nextUrl.pathname}${req.nextUrl.search}`;
    loginUrl.searchParams.set("next", nextTarget);
    const response = NextResponse.redirect(loginUrl);
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("x-admin-auth-proxy", "1");
    return response;
  }

  const response = NextResponse.next();
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("x-admin-auth-proxy", "1");
  return response;
}

export const config = {
  matcher: [
    "/admin/dashboard",
    "/admin/dashboard/:path*",
    "/api/admin/content",
    "/api/admin/submissions",
    "/api/cms",
  ],
};
