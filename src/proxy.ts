import { NextResponse, type NextRequest } from "next/server";
import { BRANDS } from "@/data/site/brands";
import { SERVICES } from "@/data/site/services";
import { DEMOS } from "@/lib/demos";
import { ADMIN_COOKIE, verifySessionValue } from "@/lib/session";

// Slugs that /work/[slug], /demo/[slug] and /services/[slug] can render (all are prerendered at build time).
const WORK_SLUGS = new Set(BRANDS.map((b) => b.slug));
const DEMO_SLUGS = new Set([...BRANDS.map((b) => b.slug), ...DEMOS.map((d) => d.slug), "nock-vale"]);
const SERVICE_SLUGS = new Set<string>(SERVICES.map((s) => s.slug));

// Hosts for lead previews (/p/<token>) and the owner's admin: the home page opens the admin login,
// and every other page goes to the main site, so prospects never browse the agency site here.
const PREVIEW_HOSTS = new Set(
  (process.env.PREVIEW_HOSTS ?? "preview.navonixx.com").split(",").map((h) => h.trim().toLowerCase()).filter(Boolean),
);
const MAIN_SITE = process.env.PREVIEW_HOST_REDIRECT ?? "https://www.navonixx.com";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();

  if (PREVIEW_HOSTS.has(host)) {
    // Preview pages, their server actions, Next assets and static files (photos, fonts, icons).
    if (pathname.startsWith("/p/") || pathname.startsWith("/_next/") || pathname.startsWith("/api/") || /\.[a-z0-9]{2,5}$/i.test(pathname)) {
      return NextResponse.next();
    }
    // The owner works from this domain: its home page opens the admin login, and /admin stays open
    // here (behind the login gate below). Any other page still goes to the main site.
    if (pathname === "/") return NextResponse.redirect(new URL("/admin/login", request.url), 307);
    if (!pathname.startsWith("/admin")) return NextResponse.redirect(MAIN_SITE, 307);
  }

  // Unknown portfolio/demo/service slugs: answer with a real 404 status straight away. (With Cache
  // Components an unlisted param would otherwise be rendered on demand and stream with 200.)
  const match = /^\/(work|demo|services)\/([^/]+)\/?$/.exec(pathname);
  if (match) {
    const known = match[1] === "work" ? WORK_SLUGS : match[1] === "services" ? SERVICE_SLUGS : DEMO_SLUGS;
    if (!known.has(decodeURIComponent(match[2]))) return NextResponse.rewrite(new URL("/__not-found", request.url));
    return NextResponse.next();
  }

  if (!pathname.startsWith("/admin")) return NextResponse.next();

  // Optimistic gate for the admin area. Pages and actions still call requireAdmin().
  if (pathname === "/admin/login") return NextResponse.next();
  const ok = verifySessionValue(request.cookies.get(ADMIN_COOKIE)?.value);
  if (!ok) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Every request except Next's own static files, so the preview-host rule sees all pages.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
