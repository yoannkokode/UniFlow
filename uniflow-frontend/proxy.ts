import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const AUTH_COOKIE = "uniflow_token";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/admin",
  "/chat",
  "/premium",
  "/mentors",
  "/notifications",
];

type JwtPayload = { id?: string; exp?: number };

function parseJwtPayload(token: string): JwtPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const json = Buffer.from(parts[1], "base64url").toString("utf8");
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}

function isProtected(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + "/")
  );
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (!isProtected(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const payload = token ? parseJwtPayload(token) : null;
  const now = Math.floor(Date.now() / 1000);
  const valid = payload && (!payload.exp || payload.exp > now);

  if (!valid) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname + search);
    const res = NextResponse.redirect(loginUrl);
    if (token) res.cookies.delete(AUTH_COOKIE);
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/chat/:path*",
    "/premium/:path*",
    "/mentors/:path*",
    "/notifications/:path*",
  ],
};
