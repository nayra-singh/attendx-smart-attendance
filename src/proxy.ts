import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "./lib/auth";

const publicPaths = [
  "/",
  "/login",
  "/api/auth/login",
  "/api/auth/logout",
];

const authPaths = ["/login"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (publicPaths.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const token = request.cookies.get("attendx_session")?.value;
  const payload = token ? verifySessionToken(token) : null;

  if (authPaths.some((p) => pathname.startsWith(p))) {
    if (payload) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  if (!payload) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const rolePaths: Record<string, string[]> = {
    ADMIN: ["/admin"],
    FACULTY: ["/faculty"],
    STUDENT: ["/student"],
  };

  const allowedPrefixes = rolePaths[payload.role] || [];
  const isDashboardRoute = pathname.startsWith("/admin") || pathname.startsWith("/faculty") || pathname.startsWith("/student");

  if (isDashboardRoute && !allowedPrefixes.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/device|_next/static|_next/image|favicon.ico).*)"],
};
