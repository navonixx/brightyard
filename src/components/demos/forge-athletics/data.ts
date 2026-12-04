export type Goal = "strength" | "conditioning" | "mobility" | "hybrid";
export type Level = "starter" | "intermediate" | "advanced";

export type Block =
  | { type: "sets"; name: string; sets: number; reps: string; detail: string }
  | { type: "interval"; name: string; rounds: number; work: number; rest: number; detail: string };

export type Session = {
  title: string;
  kind: "train" | "recover";
  minutes: number;
  note: string;
  blocks: Block[];
};

export type Programme = {
  id: string;
  code: string;
  name: string;
  goal: Goal;
  level: Level;
  weeks: number;
  perWeek: number;
  minutes: number;
  blurb: string;
  /** Monday first. */
  week: Session[];
};

export const GOALS: { id: Goal; label: string }[] = [
  { id: "strength", label: "Strength" },
  { id: "conditioning", label: "Conditioning" },
  { id: "mobility", label: "Mobility" },
  { id: "hybrid", label: "Hybrid" },
];

export const LEVELS: { id: Level; label: string; rank: number }[] = [
  { id: "starter", label: "Starter", rank: 1 },
  { id: "intermediate", label: "Intermediate", rank: 2 },
  { id: "advanced", label: "Advanced", rank: 3 },
];

export const DAYS = [
  { id: "mon", short: "Mon", long: "Monday" },
  { id: "tue", short: "Tue", long: "Tuesday" },
  { id: "wed", short: "Wed", long: "Wednesday" },
  { id: "thu", short: "Thu", long: "Thursday" },
  { id: "fri", short: "Fri", long: "Friday" },
  { id: "sat", short: "Sat", long: "Saturday" },
  { id: "sun", short: "Sun", long: "Sunday" },
] as const;

const s = (name: string, sets: number, reps: string, detail: string): Block => ({ type: "sets", name, sets, reps, detail });
const iv = (name: string, rounds: number, work: number, rest: number, detail: string): Block => ({
  type: "interval",
  name,
  rounds,
  work,
  rest,
  detail,
});

const train = (title: string, minutes: number, note: string, blocks: Block[]): Session => ({ title, kind: "train", minutes, note, blocks });
const recover = (title: string, minutes: number, note: string, blocks: Block[]): Session => ({ title, kind: "recover", minutes, note, blocks });

const WALK = recover("Walk and reset", 25, "No load today. Move enough to feel warm, then stop.", [
  iv("Easy walk", 1, 1200, 0, "Nose breathing the whole way"),
  s("Hip opener hold", 2, "45 s / side", "Slow breath out on each rep"),
]);

const FULL_REST = recover("Full rest", 0, "Nothing to count today. Eat, sleep, come back tomorrow.", []);

const FLOW = recover("Recovery flow", 20, "Keep every position comfortable. This is not a test.", [
  s("Cat-cow", 2, "10", "Move one segment at a time"),
  s("World's greatest stretch", 2, "5 / side", "Pause at the top of each reach"),
  iv("Box breathing", 4, 60, 15, "4 in, 4 hold, 4 out, 4 hold"),
]);

export const PROGRAMMES: Programme[] = [
  {
    id: "iron-base",
    code: "01",
    name: "Iron Base",
    goal: "strength",
    level: "starter",
    weeks: 8,
    perWeek: 3,
    minutes: 50,
    blurb: "Three full-body days. Learn the squat, the press and the hinge, and add a little load each week.",
    week: [
      train("Squat day", 50, "Leave two reps in the tank on every set. Bar speed matters more than load.", [
        s("Goblet squat", 4, "8", "Pause one second at the bottom"),
        s("Dumbbell bench press", 3, "10", "Feet planted, slow lower"),
        s("Seated cable row", 3, "10", "Squeeze, then return under control"),
        s("Front plank", 3, "30 s", "Ribs down, glutes on"),
      ]),
      WALK,
      train("Hinge day", 50, "Set your back before every single rep. Reset on the floor if you need to.", [
        s("Kettlebell deadlift", 4, "8", "Push the floor away"),
        s("Half-kneeling press", 3, "8 / side", "Bicep finishes by the ear"),
        s("Lat pulldown", 3, "10", "Chest tall, elbows to pockets"),
        s("Farmer carry", 3, "30 m", "Walk tall, quiet steps"),
      ]),
      FLOW,
      train("Press day", 50, "Same weights as Monday where they repeat. Make them look easier.", [
        s("Split squat", 3, "8 / side", "Back knee kisses the floor"),
        s("Overhead press", 4, "6", "Squeeze the bar, lock out"),
        s("Ring row", 3, "10", "Body in one line"),
        s("Dead bug", 3, "8 / side", "Lower back stays heavy"),
      ]),
      WALK,
      FULL_REST,
    ],
  },
  {
    id: "heavy-five",
    code: "02",
    name: "Heavy Five",
    goal: "strength",
    level: "advanced",
    weeks: 12,
    perWeek: 4,
    minutes: 70,
    blurb: "Four barbell days built around sets of five. Long rests, strict logging, no junk volume.",
    week: [
      train("Squat 5 × 5", 70, "Rest a full three minutes between work sets. Use the timer, not a guess.", [
        s("Back squat", 5, "5", "Same load across all five sets"),
        s("Paused front squat", 3, "3", "Two-second pause in the hole"),
        s("Romanian deadlift", 3, "8", "Bar stays on the legs"),
        s("Hanging leg raise", 4, "8", "No swing"),
      ]),
      train("Bench 5 × 5", 65, "Stop the set if bar speed drops hard. Log it and move on.", [
        s("Bench press", 5, "5", "Same load across all five sets"),
        s("Weighted pull-up", 5, "5", "Dead hang start"),
        s("Incline dumbbell press", 3, "8", "Three-second lower"),
        s("Face pull", 3, "15", "Thumbs back, elbows high"),
      ]),
      FLOW,
      train("Deadlift 5 × 3", 70, "Singles with a reset. Every rep starts from a dead stop.", [
        s("Deadlift", 5, "3", "Reset on the floor each rep"),
        s("Front squat", 4, "5", "Elbows up out of the hole"),
        s("Barbell row", 4, "6", "Torso stays still"),
        s("Ab wheel", 3, "8", "Hips tucked"),
      ]),
      train("Press 5 × 5", 60, "The smallest plates in the room exist for this lift. Use them.", [
        s("Overhead press", 5, "5", "Glutes tight, head through"),
        s("Close-grip bench", 4, "6", "Elbows tucked"),
        s("Chin-up", 4, "6", "Chest to bar"),
        s("Loaded carry", 4, "40 m", "Heavy, upright, unhurried"),
      ]),
      WALK,
      FULL_REST,
    ],
  },
  {
    id: "first-gear",
    code: "03",
    name: "First Gear",
    goal: "conditioning",
    level: "starter",
    weeks: 4,
    perWeek: 3,
    minutes: 30,
    blurb: "Thirty-minute interval sessions with generous rest. Built for people starting, or starting again.",
    week: [
      train("Bike intervals", 30, "Work at a pace where you could say a short sentence. Not a paragraph.", [
        iv("Easy spin warm-up", 1, 300, 0, "Build from light to steady"),
        iv("Bike push", 8, 30, 60, "Steady hard, same effort every round"),
        iv("Cool-down spin", 1, 240, 0, "Let the breath come down"),
      ]),
      FULL_REST,
      train("Row and carry", 30, "Count strokes per minute and keep it level from the first round to the last.", [
        iv("Row", 6, 60, 60, "22 to 24 strokes per minute"),
        s("Farmer carry", 4, "20 m", "Light bells, tall posture"),
        s("Step-up", 3, "10 / side", "Whole foot on the box"),
      ]),
      WALK,
      train("Circuit 20", 30, "Move through the stations without rushing the changeovers.", [
        iv("Sled push", 6, 20, 70, "Low hips, short steps"),
        iv("Ski erg", 6, 30, 60, "Long pulls, soft knees"),
        s("Bodyweight squat", 3, "12", "Smooth and even"),
      ]),
      FLOW,
      FULL_REST,
    ],
  },
  {
    id: "engine-room",
    code: "04",
    name: "Engine Room",
    goal: "conditioning",
    level: "intermediate",
    weeks: 6,
    perWeek: 4,
    minutes: 40,
    blurb: "Work-to-rest ratios that tighten every fortnight. Rower, bike, sled and your own two feet.",
    week: [
      train("40 : 20", 40, "The first round should feel too easy. Hold that pace when it stops being easy.", [
        iv("Row", 8, 40, 20, "Hold one split for all eight"),
        iv("Air bike", 8, 40, 20, "Arms and legs together"),
        s("Walking lunge", 3, "20 steps", "Recover while you move"),
      ]),
      train("Tempo run", 40, "One steady effort. You should finish knowing you had one more block in you.", [
        iv("Jog warm-up", 1, 480, 0, "Easy, conversational"),
        iv("Tempo block", 3, 360, 120, "Comfortably hard"),
        s("Calf raise", 3, "15", "Full range, slow down"),
      ]),
      FLOW,
      train("Sled ladder", 40, "Load goes up, distance stays the same. Walk back as your rest.", [
        iv("Sled push", 10, 20, 40, "Add a plate every second round"),
        iv("Ski erg", 6, 45, 30, "Breathe out on the pull"),
        s("Hollow hold", 4, "20 s", "Lower back pinned"),
      ]),
      WALK,
      train("Saturday grinder", 45, "Long intervals. Find a rhythm and sit in it.", [
        iv("Row", 4, 240, 90, "Even splits"),
        iv("Bike", 4, 180, 60, "Stay seated"),
        s("Kettlebell swing", 5, "15", "Snap the hips, float the bell"),
      ]),
      FULL_REST,
    ],
  },
  {
    id: "full-range",
    code: "05",
    name: "Full Range",
    goal: "mobility",
    level: "starter",
    weeks: 4,
    perWeek: 5,
    minutes: 20,
    blurb: "Twenty minutes, five days a week. Hips, shoulders and spine, counted in slow breaths and holds.",
    week: [
      train("Hips", 20, "Count breaths, not seconds, if the clock makes you rush.", [
        s("90/90 switch", 3, "8 / side", "Sit tall, rotate from the hip"),
        s("Couch stretch", 2, "60 s / side", "Squeeze the back glute"),
        s("Deep squat hold", 3, "40 s", "Heels down, chest up"),
      ]),
      train("Shoulders", 20, "Pain-free range only. It gets bigger by itself.", [
        s("Wall slide", 3, "10", "Forearms stay on the wall"),
        s("Thread the needle", 2, "8 / side", "Follow the hand with your eyes"),
        s("Dead hang", 4, "20 s", "Shoulders relaxed, ribs down"),
      ]),
      train("Spine", 20, "Slow is the whole point. One vertebra at a time.", [
        s("Segmental cat-cow", 3, "6", "Five seconds each way"),
        s("Jefferson curl", 3, "5", "Empty bar or no load"),
        s("Side-lying windmill", 2, "8 / side", "Knees stay stacked"),
      ]),
      FULL_REST,
      train("Ankles and feet", 20, "Shoes off. Notice which side is tighter and give it one extra set.", [
        s("Knee-to-wall rock", 3, "10 / side", "Heel stays planted"),
        s("Tibialis raise", 3, "15", "Back against the wall"),
        s("Single-leg balance", 3, "30 s / side", "Eyes forward, soft knee"),
      ]),
      train("Full flow", 25, "Everything from the week in one unbroken sequence.", [
        iv("Flow sequence", 5, 180, 30, "Move continuously, breathe through the nose"),
        s("Deep squat hold", 2, "60 s", "Use a post if you need it"),
      ]),
      FULL_REST,
    ],
  },
  {
    id: "double-shift",
    code: "06",
    name: "Double Shift",
    goal: "hybrid",
    level: "intermediate",
    weeks: 10,
    perWeek: 5,
    minutes: 60,
    blurb: "Lift first, breathe second. A heavy barbell piece followed by a short, honest conditioning block.",
    week: [
      train("Squat + row", 60, "Finish the lifting completely before you look at the rower.", [
        s("Back squat", 4, "6", "Leave one rep in reserve"),
        s("Dumbbell row", 3, "10 / side", "Hip square to the bench"),
        iv("Row", 6, 60, 30, "Hard but repeatable"),
      ]),
      train("Press + bike", 55, "Short rests on the accessories, full rests on the press.", [
        s("Overhead press", 5, "4", "Strict, no leg drive"),
        s("Dip", 3, "8", "Shoulders stay down"),
        iv("Air bike", 10, 20, 40, "All-out for the twenty"),
      ]),
      FLOW,
      train("Deadlift + sled", 60, "Grip goes first today. Chalk up.", [
        s("Deadlift", 4, "4", "Fast off the floor"),
        s("Pull-up", 4, "6", "Full hang each rep"),
        iv("Sled push", 8, 20, 40, "Moderate load, fast feet"),
      ]),
      train("Bench + ski", 55, "Last heavy upper day of the week. Keep the bar path identical.", [
        s("Bench press", 4, "6", "Pause on the chest"),
        s("Barbell row", 4, "8", "Pull to the belt line"),
        iv("Ski erg", 8, 30, 30, "Hinge, don't squat"),
      ]),
      train("Long Saturday", 60, "One long mixed piece. Pick loads you never have to put down.", [
        iv("Run", 4, 300, 90, "Steady, even pace"),
        s("Kettlebell swing", 4, "20", "Between runs"),
        s("Walking lunge", 4, "20 steps", "Bells at your sides"),
      ]),
      FULL_REST,
    ],
  },
];

export type KitShape = "shaker" | "gloves" | "bands" | "duffel" | "kettlebell";

export type Colourway = { id: string; name: string; body: string; shade: string; accent: string; mark: string };

export type KitItem = {
  id: KitShape;
  no: string;
  name: string;
  spec: string;
  line: string;
  colourways: Colourway[];
};

const CW = {
  carbon: { id: "carbon", name: "Carbon / Volt", body: "#3A403D", shade: "#252927", accent: "#C6FF1A", mark: "#C6FF1A" },
  chalk: { id: "chalk", name: "Chalk / Carbon", body: "#F2F4F1", shade: "#C9CEC9", accent: "#101211", mark: "#101211" },
  steel: { id: "steel", name: "Steel / Chalk", body: "#8A8F8C", shade: "#666B68", accent: "#F2F4F1", mark: "#101211" },
  volt: { id: "volt", name: "Volt / Carbon", body: "#C6FF1A", shade: "#9BCB0E", accent: "#101211", mark: "#101211" },
} satisfies Record<string, Colourway>;

export const KIT: KitItem[] = [
  {
    id: "kettlebell",
    no: "01",
    name: "Cast kettlebell",
    spec: "8 to 32 kg · flat base · single cast",
    line: "The number is cast in, not painted on.",
    colourways: [CW.carbon, CW.steel, CW.volt],
  },
  {
    id: "shaker",
    no: "02",
    name: "Count shaker",
    spec: "750 ml · steel agitator · leak-lock lid",
    line: "Volume marks every 100 ml.",
    colourways: [CW.volt, CW.carbon, CW.chalk],
  },
  {
    id: "gloves",
    no: "03",
    name: "Grip gloves",
    spec: "Open finger · padded palm · wrist wrap",
    line: "Padding only where the bar sits.",
    colourways: [CW.carbon, CW.chalk, CW.volt],
  },
  {
    id: "bands",
    no: "04",
    name: "Resistance bands",
    spec: "Set of three · 5 / 15 / 25 kg pull",
    line: "Load is printed on every loop.",
    colourways: [CW.volt, CW.steel, CW.chalk],
  },
  {
    id: "duffel",
    no: "05",
    name: "Session duffel",
    spec: "42 litres · vented shoe pocket · wet sleeve",
    line: "Fits a week of kit and a belt.",
    colourways: [CW.carbon, CW.steel, CW.volt],
  },
];

export const fmtClock = (total: number) => {
  const m = Math.floor(total / 60);
  const sec = total % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
};

export const fmtShort = (sec: number) => (sec >= 60 ? (sec % 60 === 0 ? `${sec / 60} min` : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`) : `${sec} s`);
