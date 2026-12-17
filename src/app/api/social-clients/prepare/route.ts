import { isAdmin } from "@/lib/auth";
import { prepareRound } from "@/lib/socialclients/prepare";
import { getCap, nicheCounts, START_NICHES } from "@/lib/socialclients/store";

export const maxDuration = 60;

/**
 * Gets the next few businesses ready in the background. A route and not a Server Action: actions
 * run one after the other, so a press on "Send" would have to wait for this.
 */
export async function POST(request: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Please log in again." }, { status: 401 });
  try {
    const niche = new URL(request.url).searchParams.get("niche");
    const known = niche && (await nicheCounts()).some((c) => c.niche === niche);
    return Response.json(await prepareRound(known ? [niche] : START_NICHES, await getCap()));
  } catch (e) {
    console.error("social clients: prepare failed", e);
    return Response.json({ error: "Couldn't get messages ready. Reload the page to try again." }, { status: 500 });
  }
}
