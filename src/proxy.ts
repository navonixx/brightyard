import { NextResponse, type NextRequest } from "next/server";
import { BRANDS } from "@/data/site/brands";
import { DEMOS } from "@/lib/demos";
import { ADMIN_COOKIE, verifySessionValue } from "@/lib/session";

// Slugs that /work/[slug] and /demo/[slug] can render (all are prerendered at build time).
const WORK_SLUGS = new Set(BRANDS.map((b) => b.slug));
const DEMO_SLUGS = new Set([...BRANDS.map((b) => b.slug), ...DEMOS.map((d) => d.slug), "nock-vale"]);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Unknown portfolio/demo slugs: answer with a real 404 status straight away. (With Cache
  // Components an unlisted param would otherwise be rendered on demand and stream with 200.)
  const match = /^\/(work|demo)\/([^/]+)\/?$/.exec(pathname);
  if (match) {
    const known = match[1] === "work" ? WORK_SLUGS : DEMO_SLUGS;
    if (!known.has(decodeURIComponent(match[2]))) return NextResponse.rewrite(new URL("/__not-found", request.url));
    return NextResponse.next();
  }

  // Optimistic gate for the admin area. Pages and actions still call requireAdmin().
  if (pathname === "/admin/login") return NextResponse.next();
  const ok = verifySessionValue(request.cookies.get(ADMIN_COOKIE)?.value);
  if (!ok) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/work/:slug", "/demo/:slug"],
};
