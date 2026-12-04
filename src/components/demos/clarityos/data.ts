export type Status = "todo" | "doing" | "done";
export type RangeDays = 7 | 30 | 90;
export type ViewId = "dashboard" | "projects" | "tasks";

export type Project = { id: string; name: string; leadId: string };
export type Person = { id: string; name: string; initials: string };
export type Task = {
  id: string;
  title: string;
  projectId: string;
  ownerId: string;
  status: Status;
  /** Days until due; negative means overdue. */
  dueIn: number;
  /** Days since the task last changed. */
  updatedAgo: number;
};

export const STATUSES: readonly { id: Status; label: string }[] = [
  { id: "todo", label: "To do" },
  { id: "doing", label: "In progress" },
  { id: "done", label: "Done" },
];

export const RANGES: readonly RangeDays[] = [7, 30, 90];

/** Role names, not people: nobody in this workspace is real. */
export const PEOPLE: readonly Person[] = [
  { id: "dl", name: "Design lead", initials: "DL" },
  { id: "pm", name: "Product manager", initials: "PM" },
  { id: "ea", name: "Engineer A", initials: "EA" },
  { id: "eb", name: "Engineer B", initials: "EB" },
  { id: "rs", name: "Researcher", initials: "RS" },
  { id: "ua", name: "Sample User A", initials: "SA" },
];

export const PROJECTS: readonly Project[] = [
  { id: "web", name: "Website refresh", leadId: "dl" },
  { id: "onb", name: "Mobile onboarding", leadId: "pm" },
  { id: "bill", name: "Billing migration", leadId: "ea" },
  { id: "res", name: "Customer research", leadId: "rs" },
  { id: "sys", name: "Design system", leadId: "dl" },
];

export const INITIAL_TASKS: readonly Task[] = [
  { id: "t01", title: "Draft homepage wireframes", projectId: "web", ownerId: "dl", status: "done", dueIn: -3, updatedAgo: 1 },
  { id: "t02", title: "Write pricing page copy", projectId: "web", ownerId: "pm", status: "doing", dueIn: 2, updatedAgo: 0 },
  { id: "t03", title: "Audit image sizes on product pages", projectId: "web", ownerId: "eb", status: "todo", dueIn: 5, updatedAgo: 3 },
  { id: "t04", title: "Set up redirects from old URLs", projectId: "web", ownerId: "ea", status: "todo", dueIn: 9, updatedAgo: 12 },
  { id: "t05", title: "Review navigation labels", projectId: "web", ownerId: "rs", status: "done", dueIn: -10, updatedAgo: 18 },
  { id: "t06", title: "Prototype the welcome flow", projectId: "onb", ownerId: "dl", status: "doing", dueIn: 1, updatedAgo: 1 },
  { id: "t07", title: "Shorten sign-in to two steps", projectId: "onb", ownerId: "ea", status: "doing", dueIn: 4, updatedAgo: 2 },
  { id: "t08", title: "Write empty-state messages", projectId: "onb", ownerId: "pm", status: "todo", dueIn: 6, updatedAgo: 5 },
  { id: "t09", title: "Test onboarding on small screens", projectId: "onb", ownerId: "eb", status: "todo", dueIn: -1, updatedAgo: 9 },
  { id: "t10", title: "Define activation checklist", projectId: "onb", ownerId: "pm", status: "done", dueIn: -20, updatedAgo: 26 },
  { id: "t11", title: "Map invoice fields to new schema", projectId: "bill", ownerId: "ea", status: "done", dueIn: -6, updatedAgo: 4 },
  { id: "t12", title: "Dry-run migration on staging", projectId: "bill", ownerId: "eb", status: "doing", dueIn: 3, updatedAgo: 0 },
  { id: "t13", title: "Write rollback plan", projectId: "bill", ownerId: "ea", status: "todo", dueIn: 7, updatedAgo: 14 },
  { id: "t14", title: "Reconcile tax rounding rules", projectId: "bill", ownerId: "eb", status: "done", dueIn: -30, updatedAgo: 41 },
  { id: "t15", title: "Notify finance of cut-over window", projectId: "bill", ownerId: "pm", status: "todo", dueIn: 12, updatedAgo: 22 },
  { id: "t16", title: "Recruit eight interview participants", projectId: "res", ownerId: "rs", status: "done", dueIn: -12, updatedAgo: 6 },
  { id: "t17", title: "Run interviews, round one", projectId: "res", ownerId: "rs", status: "doing", dueIn: 8, updatedAgo: 2 },
  { id: "t18", title: "Synthesise notes into themes", projectId: "res", ownerId: "rs", status: "todo", dueIn: 15, updatedAgo: 33 },
  { id: "t19", title: "Share findings with the team", projectId: "res", ownerId: "pm", status: "done", dueIn: -45, updatedAgo: 58 },
  { id: "t20", title: "Publish colour tokens", projectId: "sys", ownerId: "dl", status: "done", dueIn: -2, updatedAgo: 5 },
  { id: "t21", title: "Document table density options", projectId: "sys", ownerId: "dl", status: "doing", dueIn: 10, updatedAgo: 7 },
  { id: "t22", title: "Add focus styles to every control", projectId: "sys", ownerId: "eb", status: "done", dueIn: -50, updatedAgo: 66 },
  { id: "t23", title: "Retire the old button variants", projectId: "sys", ownerId: "ea", status: "todo", dueIn: 20, updatedAgo: 47 },
  { id: "t24", title: "Review icon naming", projectId: "sys", ownerId: "rs", status: "done", dueIn: -70, updatedAgo: 81 },
];

/**
 * Tasks closed per day across the sample workspace, oldest first. 180 values: the last N are the
 * selected range, the N before that are the comparison period. Fixed sample data.
 */
export const CLOSED_PER_DAY: readonly number[] = [
  6, 6, 7, 6, 7, 8, 8, 8, 7, 8, 9, 7, 9, 7, 8, 8, 6, 8, 7, 8, 7, 7, 6, 6, 6, 6, 5, 5, 4, 6,
  5, 4, 4, 4, 6, 6, 5, 5, 5, 7, 7, 6, 7, 6, 8, 7, 7, 7, 9, 8, 10, 9, 10, 10, 9, 7, 8, 7, 7, 7,
  7, 6, 8, 7, 7, 7, 6, 5, 5, 6, 5, 6, 5, 7, 6, 6, 7, 8, 6, 8, 9, 8, 9, 8, 9, 8, 10, 9, 10, 9,
  10, 10, 10, 10, 10, 9, 10, 11, 10, 8, 9, 8, 9, 7, 8, 8, 7, 7, 8, 8, 6, 7, 7, 7, 6, 8, 6, 8, 7, 8,
  7, 8, 8, 8, 9, 9, 9, 10, 10, 10, 10, 10, 12, 10, 12, 11, 11, 11, 10, 11, 10, 10, 8, 8, 9, 10, 8, 9, 9, 9,
  7, 7, 9, 7, 8, 8, 7, 8, 9, 9, 9, 10, 10, 10, 11, 9, 10, 10, 11, 11, 11, 11, 11, 12, 11, 12, 12, 10, 11, 10,
];

export const statusLabel = (id: Status) => STATUSES.find((s) => s.id === id)?.label ?? id;
export const projectName = (id: string) => PROJECTS.find((p) => p.id === id)?.name ?? "No project";
export const person = (id: string): Person => PEOPLE.find((p) => p.id === id) ?? PEOPLE[PEOPLE.length - 1];

export function dueLabel(dueIn: number): string {
  if (dueIn === 0) return "Due today";
  if (dueIn === 1) return "Due tomorrow";
  if (dueIn > 1) return `Due in ${dueIn} days`;
  if (dueIn === -1) return "1 day overdue";
  return `${-dueIn} days overdue`;
}

export function dayLabel(daysAgo: number): string {
  if (daysAgo === 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  return `${daysAgo} days ago`;
}
