"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { StatusDonut, StatusDot, TrendChart } from "./charts";
import {
  CLOSED_PER_DAY,
  INITIAL_TASKS,
  PROJECTS,
  RANGES,
  STATUSES,
  dueLabel,
  person,
  projectName,
  statusLabel,
  type RangeDays,
  type Status,
  type Task,
  type ViewId,
} from "./data";
import styles from "./demo.module.css";

type StatusFilter = Status | "all";

const VIEWS: readonly { id: ViewId; label: string; icon: ReactNode }[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: <path d="M4 13h6V4H4v9Zm0 7h6v-4H4v4Zm10 0h6v-9h-6v9Zm0-16v4h6V4h-6Z" />,
  },
  {
    id: "projects",
    label: "Projects",
    icon: <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6H10l2 2.5h7.5A1.5 1.5 0 0 1 21 10v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18V7.5Z" />,
  },
  {
    id: "tasks",
    label: "Tasks",
    icon: <path d="m4 7 2 2 3.5-4M4 16l2 2 3.5-4M13 7.5h7M13 16.5h7" />,
  },
];

const INITIAL_DONE = INITIAL_TASKS.filter((t) => t.status === "done").length;
const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);

function Logo() {
  return (
    <svg className={styles.logo} viewBox="0 0 28 28" aria-hidden="true" focusable="false">
      <rect width="28" height="28" rx="8" fill="#2057F5" />
      <path d="M19 10.2a6.2 6.2 0 1 0 0 7.6" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function Avatar({ ownerId }: { ownerId: string }) {
  const p = person(ownerId);
  return (
    <span className={styles.owner}>
      <span className={styles.avatar} aria-hidden="true">
        {p.initials}
      </span>
      <span className={styles.ownerName}>{p.name}</span>
    </span>
  );
}

function TaskRow({ task, onStatus }: { task: Task; onStatus: (id: string, status: Status) => void }) {
  const overdue = task.dueIn < 0 && task.status !== "done";
  return (
    <li className={styles.row}>
      <div className={styles.rowMain}>
        <p className={task.status === "done" ? styles.rowTitleDone : styles.rowTitle}>{task.title}</p>
        <p className={styles.rowProject}>{projectName(task.projectId)}</p>
      </div>
      <Avatar ownerId={task.ownerId} />
      <p className={overdue ? styles.dueLate : styles.due}>{task.status === "done" ? "Closed" : dueLabel(task.dueIn)}</p>
      <label className={styles.statusSelect}>
        <span className={styles.srOnly}>Status for {task.title}</span>
        <StatusDot status={task.status} />
        <select value={task.status} onChange={(e) => onStatus(task.id, e.target.value as Status)}>
          {STATUSES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
    </li>
  );
}

function RowHead() {
  return (
    <div className={styles.rowHead} aria-hidden="true">
      <span>Task</span>
      <span>Owner</span>
      <span>Due</span>
      <span>Status</span>
    </div>
  );
}

export default function Demo() {
  const uid = useId();
  const [view, setView] = useState<ViewId>("dashboard");
  const [range, setRange] = useState<RangeDays>(30);
  const [tasks, setTasks] = useState<readonly Task[]>(INITIAL_TASKS);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [projectFilter, setProjectFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");

  const [draftTitle, setDraftTitle] = useState("");
  const [draftProject, setDraftProject] = useState(PROJECTS[0].id);
  const [draftStatus, setDraftStatus] = useState<Status>("todo");
  const [titleError, setTitleError] = useState("");

  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);

  /* ── Derived figures ── */
  const doneNow = tasks.filter((t) => t.status === "done").length;
  const sessionDelta = doneNow - INITIAL_DONE;
  const end = CLOSED_PER_DAY.length;
  const baseSeries = CLOSED_PER_DAY.slice(end - range);
  const series = baseSeries.map((v, i) => (i === baseSeries.length - 1 ? Math.max(0, v + sessionDelta) : v));
  const previous = CLOSED_PER_DAY.slice(end - range * 2, end - range);
  const closed = sum(series);
  const closedPrev = sum(previous);
  const change = Math.round(((closed - closedPrev) / closedPrev) * 100);
  const average = (closed / range).toFixed(1);

  const open = tasks.filter((t) => t.status !== "done");
  const overdueCount = open.filter((t) => t.dueIn < 0).length;
  const inRange = tasks.filter((t) => t.updatedAgo < range);
  const counts: Record<Status, number> = {
    todo: inRange.filter((t) => t.status === "todo").length,
    doing: inRange.filter((t) => t.status === "doing").length,
    done: inRange.filter((t) => t.status === "done").length,
  };
  const rate = inRange.length === 0 ? 0 : Math.round((counts.done / inRange.length) * 100);
  const attention = [...open].sort((a, b) => a.dueIn - b.dueIn).slice(0, 5);

  const needle = query.trim().toLowerCase();
  const filtered = tasks.filter(
    (t) =>
      (statusFilter === "all" || t.status === statusFilter) &&
      (projectFilter === "all" || t.projectId === projectFilter) &&
      (needle === "" ||
        t.title.toLowerCase().includes(needle) ||
        projectName(t.projectId).toLowerCase().includes(needle)),
  );
  const filtersOn = statusFilter !== "all" || projectFilter !== "all" || needle !== "";

  /* ── Actions ── */
  function changeStatus(id: string, status: Status) {
    const target = tasks.find((t) => t.id === id);
    if (!target || target.status === status) return;
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status, updatedAgo: 0 } : t)));
    setNotice(`“${target.title}” moved to ${statusLabel(status).toLowerCase()}. Figures updated.`);
  }

  function clearFilters() {
    setStatusFilter("all");
    setProjectFilter("all");
    setQuery("");
  }

  function openProject(projectId: string) {
    setStatusFilter("all");
    setQuery("");
    setProjectFilter(projectId);
    setView("tasks");
  }

  function openDialog(opener: HTMLElement) {
    openerRef.current = opener;
    setTitleError("");
    dialogRef.current?.showModal();
  }

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = draftTitle.trim();
    if (title === "") {
      setTitleError("Give the task a title.");
      titleRef.current?.focus();
      return;
    }
    const id = `new-${nextId.current}`;
    nextId.current += 1;
    const task: Task = { id, title, projectId: draftProject, ownerId: "ua", status: draftStatus, dueIn: 7, updatedAgo: 0 };
    setTasks([task, ...tasks]);
    setNotice(`Added “${title}” to ${projectName(draftProject)}. It lives in this page's memory only and is cleared on reload.`);
    setDraftTitle("");
    setDraftStatus("todo");
    setTitleError("");
    dialogRef.current?.close();
  }

  const viewLabel = VIEWS.find((v) => v.id === view)?.label ?? "Dashboard";
  const titleErrorId = `${uid}-title-error`;

  return (
    <div className={styles.root}>
      <nav className={styles.side} aria-label="ClarityOS">
        <div className={styles.sideBrand}>
          <Logo />
          <span>ClarityOS</span>
        </div>
        <p className={styles.sideLabel}>Sample workspace</p>
        <ul className={styles.sideNav}>
          {VIEWS.map((v) => (
            <li key={v.id}>
              <button
                type="button"
                className={styles.navBtn}
                aria-current={view === v.id ? "page" : undefined}
                onClick={() => setView(v.id)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  {v.icon}
                </svg>
                <span>{v.label}</span>
                {v.id === "tasks" ? <span className={styles.navCount}>{open.length}</span> : null}
              </button>
            </li>
          ))}
        </ul>
        <p className={styles.sideNote}>
          Everything here is sample data. Changes stay in this tab and reset on reload.
        </p>
      </nav>

      <div className={styles.content}>
        <header className={styles.top}>
          <div className={styles.topTitle}>
            <span className={styles.mobileLogo}>
              <Logo />
            </span>
            <h1>{viewLabel}</h1>
            <span className={styles.sample}>
              <span aria-hidden="true" />
              Sample data
            </span>
          </div>
          <button type="button" className={styles.primary} onClick={(e) => openDialog(e.currentTarget)}>
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M8 3v10M3 8h10" />
            </svg>
            Add task
          </button>
        </header>

        <p className={notice === "" ? styles.srOnly : styles.notice} role="status" aria-live="polite">
          {notice}
        </p>

        {view === "dashboard" ? (
          <div className={styles.view}>
            <section aria-labelledby={`${uid}-ov`}>
              <div className={styles.sectionBar}>
                <div>
                  <h2 id={`${uid}-ov`}>Overview</h2>
                  <p className={styles.sub}>Last {range} days, compared with the {range} days before.</p>
                </div>
                <div className={styles.segmented} role="group" aria-label="Date range">
                  {RANGES.map((r) => (
                    <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)}>
                      {r}
                      <span className={styles.srOnly}> days</span>
                      <span aria-hidden="true">d</span>
                    </button>
                  ))}
                </div>
              </div>

              <ul className={styles.kpis}>
                <li>
                  <p className={styles.kpiLabel}>Tasks closed</p>
                  <p className={styles.kpiValue}>{closed}</p>
                  <p className={`${styles.kpiNote} ${change >= 0 ? styles.up : styles.down}`}>
                    <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                      <path d={change >= 0 ? "M6 2.5 10 8H2l4-5.5Z" : "M6 9.5 2 4h8L6 9.5Z"} />
                    </svg>
                    {change >= 0 ? "Up" : "Down"} {Math.abs(change)}% <span>from {closedPrev}</span>
                  </p>
                </li>
                <li>
                  <p className={styles.kpiLabel}>Closed per day</p>
                  <p className={styles.kpiValue}>{average}</p>
                  <p className={styles.kpiNote}>average across the range</p>
                </li>
                <li>
                  <p className={styles.kpiLabel}>Open tasks</p>
                  <p className={styles.kpiValue}>{open.length}</p>
                  <p className={styles.kpiNote}>{overdueCount === 0 ? "none overdue" : `${overdueCount} overdue`}</p>
                </li>
                <li>
                  <p className={styles.kpiLabel}>Completion rate</p>
                  <p className={styles.kpiValue}>
                    {rate}
                    <small>%</small>
                  </p>
                  <p className={styles.kpiNote}>
                    {counts.done} of {inRange.length} tasks touched
                  </p>
                </li>
              </ul>
            </section>

            <div className={styles.charts}>
              <section aria-labelledby={`${uid}-trend`}>
                <h2 id={`${uid}-trend`}>Tasks closed per day</h2>
                <p className={styles.sub}>All projects. Today includes changes you make here.</p>
                <TrendChart values={series} rangeDays={range} total={closed} average={average} />
              </section>
              <section aria-labelledby={`${uid}-split`}>
                <h2 id={`${uid}-split`}>Status of recent work</h2>
                <p className={styles.sub}>Tasks changed in the last {range} days.</p>
                <StatusDonut counts={counts} rangeDays={range} />
              </section>
            </div>

            <section aria-labelledby={`${uid}-att`}>
              <div className={styles.sectionBar}>
                <div>
                  <h2 id={`${uid}-att`}>Due next</h2>
                  <p className={styles.sub}>The five open tasks closest to their due date.</p>
                </div>
                <button type="button" className={styles.linkBtn} onClick={() => setView("tasks")}>
                  All tasks
                </button>
              </div>
              {attention.length === 0 ? (
                <p className={styles.empty}>Nothing open. Every sample task is done.</p>
              ) : (
                <>
                  <RowHead />
                  <ul className={styles.rows}>
                    {attention.map((t) => (
                      <TaskRow key={t.id} task={t} onStatus={changeStatus} />
                    ))}
                  </ul>
                </>
              )}
            </section>
          </div>
        ) : null}

        {view === "projects" ? (
          <div className={styles.view}>
            <section aria-labelledby={`${uid}-pr`}>
              <div className={styles.sectionBar}>
                <div>
                  <h2 id={`${uid}-pr`}>{PROJECTS.length} projects</h2>
                  <p className={styles.sub}>Progress is counted from the task list, so it moves when you change a status.</p>
                </div>
              </div>
              <ul className={styles.projects}>
                {PROJECTS.map((p) => {
                  const own = tasks.filter((t) => t.projectId === p.id);
                  const done = own.filter((t) => t.status === "done").length;
                  const doing = own.filter((t) => t.status === "doing").length;
                  const pct = own.length === 0 ? 0 : Math.round((done / own.length) * 100);
                  return (
                    <li key={p.id} className={styles.project}>
                      <div className={styles.projectName}>
                        <h3>{p.name}</h3>
                        <Avatar ownerId={p.leadId} />
                      </div>
                      <div className={styles.progress}>
                        <p>
                          <strong>{pct}%</strong>
                          <span>
                            {done} of {own.length} done · {doing} in progress
                          </span>
                        </p>
                        <svg
                          viewBox="0 0 100 6"
                          preserveAspectRatio="none"
                          role="img"
                          aria-label={`${p.name}: ${pct}% complete`}
                        >
                          <rect className={styles.barTrack} width="100" height="6" rx="3" />
                          <rect className={styles.barFill} width={pct} height="6" rx="3" />
                        </svg>
                      </div>
                      <button
                        type="button"
                        className={styles.secondary}
                        aria-label={`View tasks in ${p.name}`}
                        onClick={() => openProject(p.id)}
                      >
                        View tasks
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        ) : null}

        {view === "tasks" ? (
          <div className={styles.view}>
            <section aria-labelledby={`${uid}-tk`}>
              <h2 id={`${uid}-tk`} className={styles.srOnly}>
                Task list
              </h2>
              <div className={styles.filters}>
                <div className={styles.field}>
                  <label htmlFor={`${uid}-q`}>Search</label>
                  <input
                    id={`${uid}-q`}
                    type="search"
                    value={query}
                    placeholder="Title or project"
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor={`${uid}-pf`}>Project</label>
                  <select id={`${uid}-pf`} value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
                    <option value="all">All projects</option>
                    {PROJECTS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={styles.fieldWide}>
                  <span id={`${uid}-sf`} className={styles.fieldLabel}>
                    Status
                  </span>
                  <div className={styles.segmented} role="group" aria-labelledby={`${uid}-sf`}>
                    <button type="button" aria-pressed={statusFilter === "all"} onClick={() => setStatusFilter("all")}>
                      All <span className={styles.count}>{tasks.length}</span>
                    </button>
                    {STATUSES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={statusFilter === s.id}
                        onClick={() => setStatusFilter(s.id)}
                      >
                        {s.label} <span className={styles.count}>{tasks.filter((t) => t.status === s.id).length}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.resultBar}>
                <p role="status" aria-live="polite">
                  Showing {filtered.length} of {tasks.length} tasks
                </p>
                {filtersOn ? (
                  <button type="button" className={styles.linkBtn} onClick={clearFilters}>
                    Clear filters
                  </button>
                ) : null}
              </div>

              {filtered.length === 0 ? (
                <p className={styles.empty}>No tasks match these filters.</p>
              ) : (
                <>
                  <RowHead />
                  <ul className={styles.rows}>
                    {filtered.map((t) => (
                      <TaskRow key={t.id} task={t} onStatus={changeStatus} />
                    ))}
                  </ul>
                </>
              )}
            </section>
          </div>
        ) : null}

        <footer className={styles.footer}>
          <p>
            ClarityOS is a fictional concept product. Every figure, task and team member shown is sample data; nothing
            is saved or sent.
          </p>
        </footer>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={`${uid}-dlg`}
        onClose={() => openerRef.current?.focus()}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialogRef.current?.close();
        }}
      >
        <form className={styles.dialogForm} noValidate onSubmit={addTask}>
          <div className={styles.dialogHead}>
            <h2 id={`${uid}-dlg`}>Add a task</h2>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="Close dialog"
              onClick={() => dialogRef.current?.close()}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="m4 4 8 8M12 4l-8 8" />
              </svg>
            </button>
          </div>
          <div className={styles.field}>
            <label htmlFor={`${uid}-title`}>
              Title <span className={styles.req}>(required)</span>
            </label>
            <input
              ref={titleRef}
              id={`${uid}-title`}
              type="text"
              required
              maxLength={80}
              value={draftTitle}
              aria-invalid={titleError !== ""}
              aria-describedby={titleError !== "" ? titleErrorId : undefined}
              onChange={(e) => {
                setDraftTitle(e.target.value);
                if (titleError !== "") setTitleError("");
              }}
            />
            {titleError !== "" ? (
              <p id={titleErrorId} className={styles.error}>
                {titleError}
              </p>
            ) : null}
          </div>
          <div className={styles.fieldPair}>
            <div className={styles.field}>
              <label htmlFor={`${uid}-dp`}>Project</label>
              <select id={`${uid}-dp`} value={draftProject} onChange={(e) => setDraftProject(e.target.value)}>
                {PROJECTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.field}>
              <label htmlFor={`${uid}-ds`}>Status</label>
              <select id={`${uid}-ds`} value={draftStatus} onChange={(e) => setDraftStatus(e.target.value as Status)}>
                {STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className={styles.dialogNote}>
            The task is added to this page only, assigned to Sample User A and due in 7 days. Nothing is saved.
          </p>
          <div className={styles.dialogActions}>
            <button type="button" className={styles.secondary} onClick={() => dialogRef.current?.close()}>
              Cancel
            </button>
            <button type="submit" className={styles.primary}>
              Add task
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
