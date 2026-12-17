/** Every place to look at or write to one business. */
export function linksFor(l: { handle: string; name: string; website: string | null; socials: Record<string, string>; fb_dead: boolean }) {
  let fbPage: string | null = null;
  let fbId: string | null = null;
  if (l.socials?.facebook && !l.fb_dead) {
    try {
      const u = new URL(l.socials.facebook);
      const last = u.searchParams.get("id") ?? u.pathname.split("/").filter(Boolean).filter((p) => !["pages", "pg", "people", "p"].includes(p)).pop() ?? "";
      fbPage = l.socials.facebook;
      // New-style addresses end in the page's number: /people/Name/1000..., /p/Name-1000...
      fbId = /^[A-Za-z0-9.\-_]+$/.test(last) ? (last.match(/-(\d{9,})$/)?.[1] ?? last) : null;
    } catch {
      /* not a usable link */
    }
  }
  // Their ads are public for everyone here. Opened by hand; nothing is collected from it.
  const ads = new URL("https://www.facebook.com/ads/library/");
  ads.searchParams.set("active_status", "active");
  ads.searchParams.set("ad_type", "all");
  ads.searchParams.set("country", "US");
  if (fbId && /^\d{9,}$/.test(fbId)) ads.searchParams.set("view_all_page_id", fbId);
  else {
    ads.searchParams.set("q", l.name);
    ads.searchParams.set("search_type", "keyword_unordered");
  }
  const website = l.website ? (/^https?:\/\//i.test(l.website) ? l.website : `https://${l.website}`) : null;
  return {
    instagram: `https://www.instagram.com/${l.handle}/`,
    instagramChat: `https://ig.me/m/${l.handle}`,
    facebook: fbPage,
    facebookChat: fbId ? `https://m.me/${fbId}` : null,
    website,
    ads: ads.toString(),
  };
}
