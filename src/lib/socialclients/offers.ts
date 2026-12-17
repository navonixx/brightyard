/** What we can give. Shared by the page and the message writer, so no server code in here. */
export type Offer = {
  label: string;
  /** "I ..." what the sender does */
  make: string;
  /** "Want me to ...?" the free sample */
  sample: string;
  /** "a few of these every month" the paid work */
  monthly: string;
  /** what to prepare once they say yes */
  todo: string;
  /** one question that helps make the sample right */
  ask: string;
};

export const OFFERS = {
  video: {
    label: "Short video ad",
    make: "make short video ads",
    sample: "turn it into a 10 second ad for you",
    monthly: "make you a few video ads every month",
    todo: "Make one 10 second vertical video from their own post, with their name and one line of text.",
    ask: "Is there one class, service or offer you'd like it to show?",
  },
  images: {
    label: "Ad images",
    make: "make ad images",
    sample: "make you two ad images from it",
    monthly: "make you a fresh set of ad images every month",
    todo: "Make two square ad images from their own photos, with one short line of text each.",
    ask: "Is there one service or offer you'd like them to show?",
  },
  ads: {
    label: "Better ads",
    make: "work on Facebook and Instagram ads",
    sample: "look over your ads and send you three things I'd change",
    monthly: "look after your ads every month",
    todo: "Open See their ads, then write three clear changes: the first line, the picture or video, and where the click goes.",
    ask: "What do you most want the ads to bring in right now?",
  },
  logo: {
    label: "Logo",
    make: "design logos",
    sample: "draw you a cleaner version of your logo",
    monthly: "do the full logo set with all the files",
    todo: "Draw one cleaner version of their logo, on white and on a dark background.",
    ask: "Is there anything about the logo you'd want to keep as it is?",
  },
  website: {
    label: "Website or booking",
    make: "build websites",
    sample: "mock up a new homepage for you",
    monthly: "build the full website and keep it up to date",
    todo: "Make one homepage picture with their name, their photos and a clear booking button.",
    ask: "What should people do first on the site, book or call?",
  },
  app: {
    label: "App",
    make: "build small apps for businesses",
    sample: "mock up how a booking app with your name on it could look",
    monthly: "build the app and look after it",
    todo: "Make two or three phone screens with their name: home, booking, and one more.",
    ask: "What would you want people to do in it most, book or pay?",
  },
  advice: {
    label: "Technical help",
    make: "help businesses sort out their website, booking and ads",
    sample: "go through your website and send you three things worth fixing",
    monthly: "fix those and look after the technical side every month",
    todo: "Open their website on your phone, try to book, and write down three problems you really hit.",
    ask: "Is there anything technical that keeps bothering you?",
  },
} as const satisfies Record<string, Offer>;

export type OfferKey = keyof typeof OFFERS;
export const offerKey = (v: unknown): OfferKey => (typeof v === "string" && v in OFFERS ? (v as OfferKey) : "video");

/** What their newest post was. `noun` finishes "That ..." when nothing was typed. */
export const POSTS = {
  video: { label: "A video or reel", noun: "last reel", hint: "deadlift clip" },
  result: { label: "A result or before/after", noun: "before and after", hint: "balayage result" },
  offer: { label: "An offer", noun: "new offer", hint: "first month free offer" },
  event: { label: "A class or event", noun: "class post", hint: "Saturday bootcamp post" },
  team: { label: "Their team", noun: "team photo", hint: "new trainer post" },
  photo: { label: "Just a photo", noun: "last photo", hint: "photo of the new room" },
} as const;

/** Answers that come up again and again. */
export const quickAnswers = (me: string) => [
  { label: "What does it cost?", text: "The sample costs you nothing. If you want more after that, tell me roughly what you need and I'll give you a price." },
  { label: "Who are you?", text: `I'm ${me} from NavoNixx. You can see what I do at navonixx.com.` },
  { label: "We already have someone", text: "Good to hear. I'll still send the sample if you'd like something to compare. If not, no problem at all." },
  { label: "Not right now", text: "No problem. If it comes up later, just write me here." },
];
