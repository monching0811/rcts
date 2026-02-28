import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: req.headers,
    },
  });

  // Get user info from cookies (set by our custom login)
  const userCookie = req.cookies.get("user_session");
  const userRole = req.cookies.get("user_role");

  // Define protected routes
  const isProtectedRoute =
    req.nextUrl.pathname.startsWith("/citizen") ||
    req.nextUrl.pathname.startsWith("/treasury") ||
    req.nextUrl.pathname.startsWith("/admin") ||
    req.nextUrl.pathname.startsWith("/auditor");

  // Define auth routes (these should be accessible)
  const isAuthRoute = req.nextUrl.pathname.startsWith("/auth");

  // 1. If no session and trying to access a protected route, redirect to home
  if (!userCookie && isProtectedRoute && !isAuthRoute) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  // 2. If logged in, check role and prevent cross-access
  if (userCookie && userRole) {
    const role = userRole.value;
    const path = req.nextUrl.pathname;

    // Check if user is trying to access a portal that doesn't match their role
    if (path.startsWith("/citizen") && role !== "citizen") {
      return NextResponse.redirect(new URL("/", req.url));
    }
    if (path.startsWith("/treasury") && role !== "treasurer") {
      return NextResponse.redirect(new URL("/", req.url));
    }
    if (path.startsWith("/admin") && role !== "admin") {
      return NextResponse.redirect(new URL("/", req.url));
    }
    if (path.startsWith("/auditor") && role !== "auditor") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/citizen/:path*",
    "/treasury/:path*",
    "/admin/:path*",
    "/auditor/:path*",
  ],
};
