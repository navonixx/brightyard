import { shortBusinessName } from "@/lib/business-name";
import type { Lead } from "./leads";
import type { Pitch } from "./pitch";

/**
 * The messages every new lead gets the moment it is listed, so nobody has to press "write" first.
 * Plain sentences written by hand, picked and filled per lead: free, instant, and only facts we hold.
 * `extra.saw` is one sentence about their own website, written after looking at it on a phone.
 */

const TRADE: Record<string, [many: string, work: string]> = {
  remodeling: ["contractors", "remodeling work"], roofing: ["roofers", "roofing jobs"], plumbing: ["plumbers", "plumbing work"], electrician: ["electricians", "electrical work"],
  hvac: ["heating and air companies", "heating and air work"], landscaping: ["landscapers", "yard work"], painting: ["painters", "paint jobs"], pool: ["pool companies", "pools"],
  flooring: ["flooring companies", "floors"], fencing: ["fence companies", "fences"], concrete: ["concrete crews", "concrete work"], cleaning: ["cleaning companies", "cleaning work"],
  pest_control: ["pest control companies", "services"], garage_door: ["garage door companies", "work"], restoration: ["restoration companies", "work"], solar: ["solar companies", "work"],
  auto_repair: ["auto shops", "work"], auto_dealer: ["car dealers", "cars"], lawyer: ["law firms", "practice"], dentist: ["dental offices", "practice"], salon: ["salons", "work"],
  spa: ["spas", "services"], restaurant: ["restaurants", "menu"], gym: ["gyms", "classes"], insurance: ["insurance agents", "services"], real_estate: ["real estate offices", "listings"],
};

/** What the name says beats the category: "landscaping" covers tree crews, "cleaning" covers carpets. */
const BY_NAME: [RegExp, [many: string, work: string]][] = [
  [/\btree|stump|arbor/i, ["tree services", "tree work"]],
  [/irrigation|sprinkler/i, ["irrigation companies", "sprinkler work"]],
  [/\blawn|mowing|turf/i, ["lawn companies", "lawn work"]],
  [/carpet|upholstery|\brugs?\b/i, ["carpet cleaners", "carpet work"]],
  [/handyman/i, ["handymen", "jobs"]],
  [/masonry|\bstone\b|concrete/i, ["masonry and concrete crews", "concrete and stone work"]],
  [/gutter/i, ["gutter companies", "gutter work"]],
  [/drywall/i, ["drywall crews", "drywall work"]],
  [/plumb|sewer|drain|rooter/i, ["plumbers", "plumbing work"]],
  [/electric/i, ["electricians", "electrical work"]],
  [/roof/i, ["roofers", "roofing jobs"]],
  [/paint/i, ["painters", "paint jobs"]],
  [/heat|hvac|cooling|air cond/i, ["heating and air companies", "heating and air work"]],
  [/construction|remodel|contracting/i, ["contractors", "past jobs"]],
  [/fenc/i, ["fence companies", "fences"]],
  [/pest|termite|wildlife/i, ["pest control companies", "services"]],
];

/** "Hi, Your" reads like a mail merge: after the greeting a sentence goes on in lower case. */
const join = (hi: string, text: string) => `${hi} ${/^(Your|The|On|There|My|If|Is|Does|When|A|You|Great|Digging|Roofing|Somebody)\b(?! (Lawn|Turf|Carpet|Comfort))/.test(text) ? text[0].toLowerCase() + text.slice(1) : text}`;

/** "TOLBERT'S TREE SERVICE LLC (Stumps) - Boise, ID" → "Tolbert's Tree Service". */
export function spokenName(name: string): string {
  let n = shortBusinessName(name.replace(/\s*\([^)]*\)/g, "").replace(/[\s,.]+llc\b\.?|\s+call or text$/gi, "").replace(/’/g, "'")).replace(/[.,]+$/, "").replace(/\s+(llc|inc|co)\.?$/i, "").replace(/\s{2,}/g, " ").trim();
  const letters = n.replace(/[^A-Za-z]/g, "");
  // Shouting only: initials such as "AB" or "JBP" stay as they are.
  if (letters.length > 6 && letters === letters.toUpperCase()) n = n.toLowerCase().replace(/(^|[\s&/-])([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase());
  n = n.replace(/ ([a-z])(?=[a-z]{2})/g, (m, c: string, i: number) => (/^ (and|the|for|from)\b/.test(n.slice(i)) ? m : ` ${c.toUpperCase()}`)).replace(/^[a-z]/, (c) => c.toUpperCase());
  return n || name;
}

const townOf = (l: Lead) => l.city || l.address?.split(",").slice(1)[0]?.trim().replace(/\s+[A-Z]{2}(\s+\d{5})?$/, "") || null;

/** Nothing there at all: a dead link, a parked address, a "coming soon" page. */
const GONE = /404|error|doesn't (go|open)|isn't connected|parked|parking page|hello world|blank page|blank white|empty white|offline|launching soon|under construction|no website (on|there)|won't open|refuses to open|is dead|never get to you/i;

export function readyPitch(lead: Lead, built = false, version = 0, problem: string | null = null): Pitch {
  const x = lead.extra ?? {};
  const name = spokenName(lead.name);
  const town = townOf(lead);
  const [many, work] = BY_NAME.find(([re]) => re.test(name))?.[1] ?? TRADE[lead.niche ?? ""] ?? ["small businesses", "work"];
  const reviews = lead.review_count ?? 0;
  const loved = reviews >= 10 && (lead.rating ?? 0) >= 4.3;
  const around = town ? ` around ${town}` : "";
  const inTown = town ? ` in ${town}` : "";

  let turn = 0;
  // A different walk through every list for each lead, so two neighbours never get the same note.
  const pick = (list: (string | false | null)[]): string => {
    const real = list.filter((s): s is string => Boolean(s));
    let h = 2166136261 ^ (version * 7919);
    for (const ch of `${lead.id}:${++turn}:${lead.name}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    h ^= h >>> 15;
    return real[(Math.imul(h, 2246822519) >>> 8) % real.length];
  };
  const hi = () => pick(["Hi,", "Hey,", "Hi there,", "Hello,"]);

  const yes = pick([
    "Thanks for getting back to me. Here it is:\n\n{link}\n\nOpen it on your phone too. If something's off, tell me and I'll change it. If you want to keep it, you decide what it's worth.",
    "Great, here's the page:\n\n{link}\n\nIt works on a phone and a computer. Anything you'd change, just say so. And if you'd like to keep it, you name the price.",
    "Glad you want to see it:\n\n{link}\n\nTake your time with it, and try it on your phone. Tell me what's wrong and I'll fix it. If you keep it, pay what you think is fair.",
    "Good to hear from you. This is it:\n\n{link}\n\nHave a look on your phone as well. I can change any word or photo. If it's a keeper, what it's worth is up to you.",
  ]);

  if (!lead.website) {
    const count = `${reviews} Google reviews`;
    const open = pick([
      `Does ${name} have a website? I looked and only found this page.`,
      `I looked for a website for ${name} and couldn't find one.`,
      `Is there a website for ${name} that I'm missing? I can't find one.`,
      town && `I was looking at ${many}${around} and couldn't find a website for ${name}.`,
      `I looked ${name} up on my phone. I got a phone number, but no website.`,
      `${name} comes up on Google, but there's no website to click on.`,
      town && `If someone${inTown} asks for your website, what do you send them? I couldn't find one for ${name}.`,
      `I build websites, so I always look for them. I couldn't find one for ${name}.`,
      loved && `${name} has ${count} and no website that I could find. Did I miss it?`,
      loved && `I see ${count} for ${name}, but no website next to them.`,
      loved && `${reviews} people took the time to review ${name} on Google. I went looking for your website after that and there wasn't one.`,
      loved && `Your Google listing has ${reviews} reviews and no website button.`,
      loved && lead.rating != null && `A ${lead.rating} rating from ${reviews} people, and I still can't find a website for ${name}.`,
    ]);
    const offer = pick([
      `I make websites for ${many} and could put a homepage together for you to look at.`,
      `I build them for ${many}. I could mock one up so you can see it first.`,
      `I could mock up a homepage for you. You look at it, and if it's not for you, that's fine.`,
      loved && `I could put one together with your ${work} and your reviews on it, just for you to look at.`,
      `I'd be happy to put a homepage together so you can see what yours might look like. No cost to look.`,
      `I make simple websites for ${many}. I could make you a homepage to look at, no strings.`,
      `Websites are what I do for work, and I could make a homepage for you to look at.`,
      `I could make one page with your ${work} and your phone number on it, and you tell me what you think.`,
    ]);
    const ask = pick(["Want me to?", "Okay with you?", "Should I?", "Would you look at it?", "Mind if I do?", "Is that all right?", "Would that be useful?", "Want to see one?", "Can I give it a try?"]);
    const why = pick([
      "A lot of people check for a website before they call.",
      "When people compare a few companies, the ones with a page to look at tend to get the call first.",
      `People who don't know you yet only have a phone number to go on.`,
      loved ? `With ${count}, people are clearly looking you up.` : "Right now a new customer only has a phone number to go on.",
      "It doesn't have to be big. One good page with your work, your area and your number is plenty.",
    ]);
    const body = pick([
      `I make websites for ${many}. I could put a homepage together so you can see what yours might look like. It costs nothing to look, and you can tell me it's not for you.`,
      `I build websites for ${many}, and I could mock up a homepage for ${name}. You look at it first. If it's not your thing, no harm done.`,
      `That's the work I do, mostly for ${many}. I'd make one page for you to look at, and you decide if you want it.`,
      `I'd like to make a homepage for you to look at. I do this for ${many}, and you don't owe me anything for looking.`,
    ]);
    return {
      subject: pick([`${name} website`, "your website", `website for ${name}`, "couldn't find your site", "a page for you"]),
      email: `${hi()}\n\n${open.replace("I looked and only found this page.", "I looked and couldn't find one.")}\n\n${why}\n\n${body}\n\n${ask}`,
      dm: join(hi(), `${open} ${offer} ${ask}`),
      followEmail: `${hi()}\n\n${pick([
        `Still happy to make that homepage for ${name}. If word of mouth keeps you busy enough, I get it, just say so.`,
        `The offer to put a page together for ${name} still stands. A yes or a no is fine either way.`,
        "I have some time this week if you'd like to see that homepage. If not, tell me and I'll leave you be.",
        `I can keep it to one page: what you do, where you go and how to reach you. Want to see it?`,
      ])}`,
      followDm: pick([
        `Last one from me. If you ever want to see what a ${name} website could look like, I'm here.`,
        "Hi again. If a website isn't on your list right now, no problem at all. The offer stands.",
        "I won't keep writing. If you'd like to see that homepage some day, just answer here.",
        "Hi again. One page is all it would be. Say the word and I'll make it, or tell me no and that's fine.",
      ]),
      yes,
    };
  }

  const saw = typeof x.saw === "string" ? x.saw : null;
  const gone = saw ? GONE.test(saw) : false;
  const open =
    saw ??
    (problem ? pick([`I was on your website and ${problem}.`, `I looked at the ${name} website and ${problem}.`, `I opened your website today and ${problem}.`]) : null) ??
    pick([
      `I had a look at the ${name} website and I have an idea for your homepage.`,
      `I was on your website and I have an idea for how the first page could read.`,
      town && `I was looking at ${many}${around} and spent a minute on your website. I have an idea for it.`,
      `I make websites for ${many}, and I have an idea for yours.`,
    ]);
  const looked = saw ? pick(["I looked you up on my phone. ", "I was on your website just now. ", "I opened your website on a phone. ", "", "", ""]) : "";
  const lead1 = gone || /^I |phone/i.test(open) ? "" : looked;
  const offer = built
    ? pick(["I redid the homepage to see how it could look.", "So I made a new version of your homepage.", "I went ahead and redid the homepage so it reads easier."])
    : gone
      ? pick([
          `I make websites for ${many} and could put a homepage together for you to look at.`,
          "I could make you a page that works, and you'd see it before you decide anything.",
          `I build websites for ${many}. I could mock up a homepage so there's something there.`,
          "I could put a simple homepage together for you to look at. No cost to look.",
          "That's what I fix for a living. I could make a homepage and show it to you.",
        ])
      : pick([
          `I make websites for ${many} and could show you how the homepage could look.`,
          "I could put a new homepage together for you to look at. No cost to look.",
          "I build websites, and I could mock up a version that reads easier.",
          `I do websites for ${many}. I could make you a new first page to look at, no strings.`,
          "Websites are what I do for work. I could show you a different version of that page.",
          "I could mock up a new homepage and you tell me if it's better.",
        ]);
  const ask = built
    ? pick(["Want to see it?", "Okay if I send it over?", "Can I send you the link?"])
    : pick(["Want me to?", "Want to see one?", "Should I?", "Okay with you?", "Would you look at it?", "Mind if I do?", "Would that help?", "Can I show you?"]);
  const why = gone
    ? pick([
        loved ? `You have ${reviews} Google reviews, so people do look you up, and that's where they land.` : "Anyone who looks you up on Google lands there first.",
        "People who click it from Google probably think you've closed.",
        "I don't know if you've been told, so I figured I'd say something.",
      ])
    : pick([
        "Most people looking for help are on their phone, so that first screen is what they go by.",
        loved && `${reviews} Google reviews is a lot. The website doesn't say any of that.`,
        loved && "Your reviews say more about you than the site does.",
        "Somebody who doesn't know you yet only has that page to go on.",
      ]);
  return {
    subject: pick([`${name} website`, "your website", "your homepage", gone ? "your website link" : `the ${name} site`]),
    email: `${hi()}\n\n${lead1}${open}\n\n${why}\n\n${offer} ${built || gone ? "" : "If you're happy with the one you have, just tell me. "}${ask}`,
    dm: join(hi(), `${lead1}${open} ${offer} ${ask}`),
    followEmail: `${hi()}\n\n${
      built
        ? `That new homepage for ${name} is still here if you'd like to see it. If not, tell me and I'll leave you be.`
        : pick([
            `Still glad to show you an idea for the ${name} website. If you're happy with the one you have, I'll leave you be.`,
            "I can have a homepage ready for you to look at this week. Yes or no is fine either way.",
            `If somebody already looks after your website, tell me and I won't write again. If not, I'd like to show you that page.`,
            "It would be one page to look at, nothing to sign. Want to see it?",
          ])
    }`,
    followDm: pick([
      "Last one from me. If you ever want to see a new version of your homepage, I'm here.",
      "Hi again. No problem if the timing's off. The offer stands whenever it suits you.",
      "I won't keep writing. If you'd like to see that page some day, just answer here.",
      `Hi again. If the ${name} website isn't on your list right now, that's fine. Just say the word when it is.`,
    ]),
    yes,
  };
}
