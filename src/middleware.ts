import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE_NAMES = [
  "synthbit_admin_session",
  "admin_session",
  "synthbit_session",
] as const;

function hasSessionCookieFormat(req: NextRequest): boolean {
  for (const name of SESSION_COOKIE_NAMES) {
    const token = req.cookies.get(name)?.value?.trim();
    if (!token) continue;
    const parts = token.split(".");
    if (parts.length === 2 && parts[0].length > 0 && parts[1].length > 0) {
      return true;
    }
  }
  return false;
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (pathname === "/admin/dashboard" || pathname.startsWith("/admin/dashboard/")) {
    if (!hasSessionCookieFormat(req)) {
      const loginUrl = new URL("/admin", req.url);
      const nextTarget = `${pathname}${search}`;
      if (nextTarget.startsWith("/admin/dashboard") && !nextTarget.startsWith("//")) {
        loginUrl.searchParams.set("next", nextTarget);
      }
      const res = NextResponse.redirect(loginUrl);
      res.headers.set("Cache-Control", "no-store");
      return res;
    }

    const res = NextResponse.next();
    res.headers.set("Cache-Control", "no-store");
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/dashboard", "/admin/dashboard/:path*"],
};