/**
 * Small coloured links for a lead's social profiles (Facebook, Instagram, LinkedIn, YouTube,
 * TikTok, X). Plain text badges in brand colours — no icon font needed.
 */
const BRANDS: Record<string, { short: string; color: string; text?: string; label: string }> = {
  facebook: { short: "FB", color: "#1877f2", label: "Facebook" },
  instagram: { short: "IG", color: "#d62976", label: "Instagram" },
  linkedin: { short: "in", color: "#0a66c2", label: "LinkedIn" },
  youtube: { short: "YT", color: "#ff0000", label: "YouTube" },
  tiktok: { short: "TT", color: "#111111", label: "TikTok" },
  x: { short: "X", color: "#000000", label: "X / Twitter" },
  twitter: { short: "X", color: "#000000", label: "X / Twitter" },
};
const ORDER = ["facebook", "instagram", "linkedin", "youtube", "tiktok", "x", "twitter"];

export function SocialIcons({ socials, size = "sm" }: { socials: Record<string, string> | null | undefined; size?: "sm" | "md" }) {
  const entries = Object.entries(socials ?? {})
    .filter(([, url]) => typeof url === "string" && /^https?:\/\//.test(url))
    .sort(([a], [b]) => (ORDER.indexOf(a) + 99) % 99 - ((ORDER.indexOf(b) + 99) % 99));
  // "x" and "twitter" can both be present; show one.
  const seen = new Set<string>();
  const list = entries.filter(([k]) => {
    const key = k === "twitter" ? "x" : k;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (!list.length) return null;
  const box = size === "md" ? "h-6 min-w-6 px-1.5 text-[11px]" : "h-5 min-w-5 px-1 text-[10px]";
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {list.map(([k, url]) => {
        const b = BRANDS[k] ?? { short: k.slice(0, 2).toUpperCase(), color: "#6b7280", label: k };
        return (
          <a
            key={k}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            title={`${b.label}: ${url.replace(/^https?:\/\/(www\.)?/, "")}`}
            className={`inline-flex items-center justify-center rounded-md font-bold leading-none text-white hover:opacity-80 ${box}`}
            style={{ background: b.color }}
          >
            {b.short}
          </a>
        );
      })}
    </span>
  );
}
