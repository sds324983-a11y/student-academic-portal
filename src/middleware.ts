import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, SESSION_COOKIE } from "@/lib/cookies";

// Middleware only checks cookie *presence* (edge runtime can't use Node's
// crypto the same way as our HMAC verify helper). Every API route still
// re-verifies the signature server-side before returning any real data,
// so this is purely a fast redirect/UX layer, not the security boundary.

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/dashboard") || pathname.startsWith("/subject")) {
    const hasSession = req.cookies.get(SESSION_COOKIE)?.value;
    if (!hasSession) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const hasAdminSession = req.cookies.get(ADMIN_COOKIE)?.value;
    if (!hasAdminSession) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/subject/:path*", "/admin/:path*"],
};
