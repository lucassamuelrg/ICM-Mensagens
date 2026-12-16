import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { getUserProfile } from "@/lib/profile";

const PUBLIC_PATHS = ["/login", "/auth/callback"];
const PENDING_PATHS = ["/pendente", "/login", "/auth/callback"];
const CHURCH_EXEMPT = ["/selecionar-igreja", "/pendente", "/login", "/auth/callback"];

export async function middleware(request: NextRequest) {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;
  const { supabase, user, supabaseResponse } = await updateSession(request);

  if (pathname.startsWith("/api/") && !pathname.startsWith("/api/auth")) {
    return supabaseResponse;
  }

  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    if (user && pathname === "/login") {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return supabaseResponse;
  }

  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  const profile = await getUserProfile(supabase, user.id);
  if (!profile) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (
    (profile.status === "pending" || profile.status === "blocked") &&
    !PENDING_PATHS.includes(pathname)
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/pendente";
    return NextResponse.redirect(url);
  }

  if (
    profile.status === "approved" &&
    !profile.church_id &&
    !CHURCH_EXEMPT.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/selecionar-igreja";
    return NextResponse.redirect(url);
  }

  if (
    pathname === "/pendente" &&
    profile.status === "approved" &&
    profile.church_id
  ) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (
    pathname === "/selecionar-igreja" &&
    profile.church_id
  ) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon-.*\\.png|manifest\\.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};