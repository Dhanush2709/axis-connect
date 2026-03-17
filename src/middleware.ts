import { NextResponse } from "next/server";

import { getToken } from "next-auth/jwt";
import { canAccess, getDashboardPath } from "@lib/auth/permissions";

const protectedPrefixes = ["/admin", "/customer", "/vendor", "/employee"];
const guestOnlyPrefixes = ["/login", "/register"];

export default async function middleware(request: Request & { nextUrl: URL }) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname === "/favicon.ico") {
    return NextResponse.next();
  }

  const token = await getToken({
    req: request as any,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const user = token?.role
    ? {
        role: token.role as "admin" | "customer" | "vendor" | "employee",
        isActive: Boolean(token.isActive ?? true),
      }
    : null;

  const isProtectedRoute = protectedPrefixes.some((prefix) => pathname.startsWith(prefix));
  const isGuestOnlyRoute = guestOnlyPrefixes.some((prefix) => pathname.startsWith(prefix));

  if (!user && isProtectedRoute) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user && isGuestOnlyRoute) {
    return NextResponse.redirect(new URL(getDashboardPath(user.role), request.url));
  }

  if (user && isProtectedRoute && !user.isActive) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (user && isProtectedRoute && !canAccess(user.role, pathname)) {
    return NextResponse.redirect(new URL(getDashboardPath(user.role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};