import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ClientSite } from "@/components/client-site/client-site";
import { getLeadByToken } from "@/lib/data";
import { templateSample } from "@/lib/templates";
import { BRAND, STUDIO } from "@/lib/brand";
import { PreviewChrome } from "./preview-chrome";

/** What a chat app shows under the link: their name and their photo, not ours. */
export async function generateMetadata({ params }: PageProps<"/p/[token]">): Promise<Metadata> {
  const { token } = await params;
  await connection();
  const lead = await getLeadByToken(token);
  if (!lead || lead.status === "opted_out") return {};
  const title = `A new website for ${lead.businessName}`;
  const description = lead.sample?.subheadline ?? `A preview made by ${STUDIO.name}`;
  const photo = lead.images.find((i) => i.own)?.url;
  return { title, description, openGraph: { title, description, siteName: STUDIO.name, images: photo ? [photo] : [] }, twitter: { card: "summary_large_image", title, description, images: photo ? [photo] : [] } };
}

export default function PreviewPage({ params }: PageProps<"/p/[token]">) {
  return (
    <Suspense fallback={<div className="grid min-h-dvh place-items-center text-muted">Loading your preview…</div>}>
      <Preview params={params} />
    </Suspense>
  );
}

async function Preview({ params }: { params: PageProps<"/p/[token]">["params"] }) {
  const { token } = await params;
  await connection();
  const lead = await getLeadByToken(token);
  if (!lead) notFound();

  if (lead.status === "opted_out") {
    return (
      <main className="grid min-h-dvh place-items-center px-4 text-center">
        <div>
          <p className="font-display text-2xl font-semibold">You&apos;re all set.</p>
          <p className="mt-2 text-muted">We won&apos;t contact you again. Thanks for your time.</p>
        </div>
      </main>
    );
  }

  return (
    <div style={{ "--site-top": "2.75rem" } as CSSProperties}>
      <PreviewChrome token={lead.token} businessName={lead.businessName} claimed={lead.status === "interested" || lead.status === "won"} prices={BRAND.suggestedPrices}>
        <ClientSite lead={lead} sample={lead.sample ?? templateSample(lead)} />
      </PreviewChrome>
    </div>
  );
}
