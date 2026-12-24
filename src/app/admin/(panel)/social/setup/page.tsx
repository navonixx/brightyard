import { Download } from "lucide-react";
import { ActionButton, CopyButton } from "@/components/admin/ui";
import { MetaConnectForm } from "@/components/admin/social/meta-connect";
import { soConnectMeta, soDisconnectMeta, soSetAccount } from "../../../social-actions";
import { SoHeader } from "@/components/admin/social/header";
import { metaAccounts, metaConfig } from "@/lib/social/publish";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { PageSkeleton } from "@/components/admin/skeleton";

const SITE = "alderwellcreative.vercel.app";

const KIT = [
  {
    platform: "Instagram",
    steps: [
      "Create the account in the Instagram app with the studio's Gmail, username suggestion below.",
      "Settings → Account type and tools → Switch to professional account → Business → category “Marketing agency”.",
      "Add the profile photo, bio and website link below.",
      "Link it to the Facebook Page (Settings → Accounts Center) — needed for auto-posting.",
    ],
    fields: [
      { k: "Username ideas", v: "alderwellcreative · alderwell.studio · alderwellco" },
      { k: "Name", v: "Alderwell Creative | Websites & Ads" },
      { k: "Bio (150 characters)", v: "Websites, product photos, video ads & marketing for small businesses.\nFirst project free — pay what it's worth.\n👇 Start here" },
      { k: "Website", v: `https://${SITE}` },
    ],
  },
  {
    platform: "Facebook Page",
    steps: ["facebook.com/pages/create → Business or brand.", "Category: Marketing Agency. Add the profile photo and cover below.", "Add the website and the same bio; turn on Messenger replies."],
    fields: [
      { k: "Page name", v: "Alderwell Creative" },
      { k: "About", v: "Alderwell Creative is a small creative and marketing studio for US small businesses: websites, product photography, video ads, ad campaigns and digital marketing. Your first project is free — you pay what you feel it's worth." },
    ],
  },
  {
    platform: "YouTube",
    steps: ["youtube.com → Create a channel → use a custom name.", "Upload the banner and profile photo below.", "Shorts = the vertical reels from the Posts page (under 60 s)."],
    fields: [
      { k: "Channel name", v: "Alderwell Creative" },
      { k: "Handle ideas", v: "@alderwellcreative · @alderwellstudio" },
      { k: "Description", v: "Websites, product photography and short video ads for small businesses — made before you pay. Concept campaigns, before/after website rebuilds and quick marketing tips.\n\nStart a project: https://" + SITE },
    ],
  },
];

const FILES = [
  { label: "Profile photo 1080×1080", href: "/brand/profile-1080.jpg" },
  { label: "YouTube banner 2560×1440", href: "/brand/youtube-banner.jpg" },
  { label: "Facebook cover 1640×624", href: "/brand/facebook-cover.jpg" },
];

export default function SetupPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Setup />
    </Suspense>
  );
}

async function Setup() {
  await requireAdmin();
  const [cfg, accounts] = await Promise.all([metaConfig(), metaAccounts()]);
  const meta = Boolean(cfg);
  const posting = accounts.filter((a) => a.ig || a.fb).length;
  return (
    <div className="space-y-6">
      <SoHeader active="/admin/social/setup" title="Account setup" intro="Everything to create the accounts in about an hour — names, bios, images — and what's needed later to post automatically." />

      <section className="card p-5">
        <h2 className="font-semibold">Brand images</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {FILES.map((f) => (
            <a key={f.href} href={f.href} download className="btn-ghost">
              <Download className="size-4" /> {f.label}
            </a>
          ))}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        {KIT.map((k) => (
          <section key={k.platform} className="card space-y-3 p-5">
            <h2 className="font-semibold">{k.platform}</h2>
            <ol className="list-decimal space-y-1 pl-5 text-sm text-ink/80">
              {k.steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
            {k.fields.map((f) => (
              <div key={f.k} className="rounded-xl bg-paper p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">{f.k}</p>
                  <CopyButton text={f.v} />
                </div>
                <p className="mt-1 whitespace-pre-line text-sm">{f.v}</p>
              </div>
            ))}
          </section>
        ))}
      </div>

      <section className="card space-y-3 p-5">
        <h2 className="font-semibold">Automatic posting</h2>
        {meta ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 p-3 text-sm">
            <span>✅ Connected{cfg?.pageName ? <> — Facebook Page <strong>{cfg.pageName}</strong></> : null}{cfg?.igUsername ? <> and Instagram <strong>@{cfg.igUsername}</strong></> : null}. Approved posts publish by themselves every day at about 10:00 am US Eastern (or press “Publish now” on a post).</span>
            <ActionButton action={soDisconnectMeta} className="btn-ghost px-3 py-1 text-xs" confirm="Disconnect Instagram and Facebook?">Disconnect</ActionButton>
          </div>
        ) : null}
        {meta ? (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold">
              Accounts — every post goes to each one switched on ({posting} of {accounts.length})
            </h3>
            <ul className="divide-y divide-line rounded-xl border border-line">
              {accounts.map((a) => (
                <li key={a.pageId} className="flex flex-wrap items-center gap-3 p-3 text-sm">
                  <span className="min-w-40 flex-1 font-medium">
                    {a.pageName}
                    {a.pageId === cfg?.pageId ? <span className="ml-2 rounded-full bg-brand-soft px-2 py-0.5 text-xs text-brand">main</span> : null}
                  </span>
                  {a.igId ? (
                    <ActionButton action={soSetAccount.bind(null, a.pageId, "ig", !a.ig)} className={a.ig ? "btn-primary px-3 py-1 text-xs" : "btn-ghost px-3 py-1 text-xs"}>
                      Instagram @{a.igUsername || a.igId}: {a.ig ? "posting ✓" : "off"}
                    </ActionButton>
                  ) : (
                    <span className="text-xs text-muted">No Instagram linked to this Page</span>
                  )}
                  <ActionButton action={soSetAccount.bind(null, a.pageId, "fb", !a.fb)} className={a.fb ? "btn-primary px-3 py-1 text-xs" : "btn-ghost px-3 py-1 text-xs"}>
                    Facebook: {a.fb ? "posting ✓" : "off"}
                  </ActionButton>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted">
              The same post and caption go to every account switched on. Instagram can show the same post less often when it appears on several accounts the same day, so keep extra accounts for different audiences.
            </p>
            <details className="rounded-xl bg-paper p-3 text-sm">
              <summary className="cursor-pointer font-medium">Add more accounts</summary>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-ink/80">
                <li>Each new Instagram must be a Business or Creator account, linked to its own Facebook Page (Instagram → Settings → Accounts Center), and you must be an admin of that Page.</li>
                <li>In Graph API Explorer press <strong>Generate Access Token</strong> again; in the popup choose <strong>Edit previous settings</strong> and tick every Page and Instagram account you want here.</li>
                <li>Paste the same App ID and App secret with the new token below and press Connect. New accounts appear above switched off; your ticks stay as they are.</li>
              </ol>
              <div className="mt-3">
                <MetaConnectForm action={soConnectMeta} />
              </div>
            </details>
          </div>
        ) : (
          <div className="space-y-3 text-sm">
            <p>⚪ Not connected yet. One-time setup, about 15 minutes, all on Meta&apos;s official developer site — no passwords shared. If a screen looks different, send Claude a screenshot.</p>
            <ol className="list-decimal space-y-2 pl-5 text-ink/80">
              <li>Make sure Instagram is a <strong>Business</strong> account and is linked to the Facebook Page (Instagram → Settings → Accounts Center).</li>
              <li>Open <a href="https://developers.facebook.com/apps" target="_blank" rel="noopener noreferrer" className="text-brand underline">developers.facebook.com/apps</a> (log in with the Facebook account that manages the Page) → <strong>Create app</strong> → name it “Alderwell Publisher”. When asked for a use case pick <strong>“Manage everything on your Page”</strong>; if it offers more, also add <strong>“Manage messaging &amp; content on Instagram”</strong>. Business portfolio: choose yours or skip.</li>
              <li>In the app: <strong>App settings → Basic</strong> → copy the <strong>App ID</strong> and press Show to copy the <strong>App secret</strong>.</li>
              <li>Open <a href="https://developers.facebook.com/tools/explorer" target="_blank" rel="noopener noreferrer" className="text-brand underline">Graph API Explorer</a> → pick your app (top right) → “User or Page”: <strong>Get User Access Token</strong> → add these permissions: <code>pages_show_list</code>, <code>pages_read_engagement</code>, <code>pages_manage_posts</code>, <code>instagram_basic</code>, <code>instagram_content_publish</code>, <code>business_management</code> → <strong>Generate Access Token</strong> → in the popup choose the Alderwell Page and the Instagram account → copy the long token.</li>
              <li>Paste all three below and press Connect. The token is converted into one that doesn&apos;t expire; the App secret isn&apos;t stored.</li>
            </ol>
            <MetaConnectForm action={soConnectMeta} />
          </div>
        )}
        <p className="text-sm">YouTube Shorts: post by hand for now (download the reel, upload in the YouTube app). Automatic upload needs Google to verify the app first.</p>
        <p className="text-xs text-muted">Rules we keep: no bought followers, no auto-likes or cold DMs (they get accounts banned), and portfolio campaigns are always labelled as concept work made with AI-assisted imaging.</p>
      </section>
    </div>
  );
}
