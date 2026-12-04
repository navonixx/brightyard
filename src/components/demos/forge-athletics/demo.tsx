"use client";

import { useEffect, useId, useReducer, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { DAYS, GOALS, KIT, LEVELS, PROGRAMMES, fmtClock, fmtShort, type Block, type Goal, type KitItem, type Level } from "./data";
import { Barbell, FMark, KitGraphic } from "./kit";
import styles from "./demo.module.css";

const NAV = [
  { href: "#programmes", label: "Programmes" },
  { href: "#plan", label: "Week plan" },
  { href: "#timer", label: "Timer" },
  { href: "#kit", label: "Kit" },
];

const pad = (n: number) => String(n).padStart(2, "0");
const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

/* ───────────────────────── Timer ───────────────────────── */

type Phase = "ready" | "work" | "rest" | "done";
type TimerState = { work: number; rest: number; rounds: number; phase: Phase; round: number; left: number; running: boolean };
type TimerAction =
  | { type: "toggle" }
  | { type: "reset" }
  | { type: "tick" }
  | { type: "adjust"; field: "work" | "rest" | "rounds"; delta: number }
  | { type: "load"; work: number; rest: number; rounds: number };

const LIMITS = { work: [5, 600], rest: [5, 300], rounds: [1, 20] } as const;
const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v));

const initialTimer: TimerState = { work: 40, rest: 20, rounds: 8, phase: "ready", round: 1, left: 40, running: false };

function timerReducer(state: TimerState, action: TimerAction): TimerState {
  switch (action.type) {
    case "toggle":
      if (state.phase === "done") return { ...state, phase: "work", round: 1, left: state.work, running: true };
      if (state.phase === "ready") return { ...state, phase: "work", running: true };
      return { ...state, running: !state.running };
    case "reset":
      return { ...state, phase: "ready", round: 1, left: state.work, running: false };
    case "adjust": {
      const next = { ...state, [action.field]: clamp(state[action.field] + action.delta, LIMITS[action.field]) };
      return { ...next, phase: "ready", round: 1, left: next.work, running: false };
    }
    case "load": {
      const work = clamp(action.work, LIMITS.work);
      return { work, rest: clamp(action.rest, LIMITS.rest), rounds: clamp(action.rounds, LIMITS.rounds), phase: "ready", round: 1, left: work, running: false };
    }
    case "tick": {
      if (!state.running) return state;
      if (state.left > 1) return { ...state, left: state.left - 1 };
      if (state.phase === "work") {
        if (state.round >= state.rounds) return { ...state, phase: "done", left: 0, running: false };
        return { ...state, phase: "rest", left: state.rest };
      }
      return { ...state, phase: "work", round: state.round + 1, left: state.work };
    }
  }
}

const PHASE_LABEL: Record<Phase, string> = { ready: "Ready", work: "Work", rest: "Rest", done: "Done" };

function Stepper({
  label,
  value,
  display,
  step,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  step: number;
  onChange: (delta: number) => void;
}) {
  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <span className={styles.stepperLabel}>{label}</span>
      <div className={styles.stepperRow}>
        <button type="button" className={styles.stepBtn} onClick={() => onChange(-step)} aria-label={`Decrease ${label.toLowerCase()}`}>
          <span aria-hidden="true">−</span>
        </button>
        <output className={styles.stepValue} aria-label={`${label}: ${display}`} data-value={value}>
          {display}
        </output>
        <button type="button" className={styles.stepBtn} onClick={() => onChange(step)} aria-label={`Increase ${label.toLowerCase()}`}>
          <span aria-hidden="true">+</span>
        </button>
      </div>
    </div>
  );
}

/* ───────────────────────── Kit tile ───────────────────────── */

function KitTile({ item, feature }: { item: KitItem; feature: boolean }) {
  const [cw, setCw] = useState(item.colourways[0].id);
  const colourway = item.colourways.find((c) => c.id === cw) ?? item.colourways[0];
  return (
    <li className={cx(styles.tile, feature && styles.tileFeature)}>
      <div className={styles.tileStage}>
        <span className={styles.tileNo} aria-hidden="true">
          {item.no}
        </span>
        <span className={styles.tileSlash} aria-hidden="true" />
        <KitGraphic shape={item.id} colourway={colourway} className={styles.tileArt} />
      </div>
      <div className={styles.tileBody}>
        <h3 className={styles.tileName}>{item.name}</h3>
        <p className={styles.tileSpec}>{item.spec}</p>
        <p className={styles.tileLine}>{item.line}</p>
        <div className={styles.swatches} role="group" aria-label={`${item.name} colourway`}>
          {item.colourways.map((c) => (
            <button
              key={c.id}
              type="button"
              className={styles.swatch}
              aria-pressed={c.id === colourway.id}
              aria-label={c.name}
              onClick={() => setCw(c.id)}
            >
              <span className={styles.swatchChip} aria-hidden="true">
                <span style={{ background: c.body }} />
                <span style={{ background: c.accent }} />
              </span>
            </button>
          ))}
        </div>
        <p className={styles.tileCw} aria-live="polite">
          Colourway: <strong>{colourway.name}</strong>
        </p>
      </div>
    </li>
  );
}

/* ───────────────────────── Trial form ───────────────────────── */

type TrialField = "name" | "email" | "goal" | "day";
type TrialErrors = Partial<Record<TrialField, string>>;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function TrialForm() {
  const uid = useId();
  const [values, setValues] = useState<Record<TrialField, string>>({ name: "", email: "", goal: "", day: "" });
  const [errors, setErrors] = useState<TrialErrors>({});
  const [done, setDone] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const set = (field: TrialField, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    setDone(false);
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: TrialErrors = {};
    if (values.name.trim().length < 2) next.name = "Enter your name (at least 2 characters).";
    if (!values.email.trim()) next.email = "Enter your email address.";
    else if (!EMAIL_RE.test(values.email.trim())) next.email = "Enter an email in the format name@example.com.";
    if (!values.goal) next.goal = "Choose the goal you want to train for.";
    if (!values.day) next.day = "Choose the day you would prefer.";
    setErrors(next);
    const first = (["name", "email", "goal", "day"] as const).find((f) => next[f]);
    if (first) {
      setDone(false);
      const target = formRef.current?.querySelector<HTMLElement>(first === "day" ? `input[name="day"]` : `[name="${first}"]`);
      target?.focus();
      return;
    }
    setDone(true);
  };

  const fid = (f: string) => `${uid}-${f}`;
  const err = (f: TrialField) =>
    errors[f] ? (
      <p className={styles.fieldError} id={fid(`${f}-err`)}>
        {errors[f]}
      </p>
    ) : null;

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate ref={formRef} aria-labelledby="trial-title">
      <div className={styles.field}>
        <label htmlFor={fid("name")}>Name</label>
        <input
          id={fid("name")}
          name="name"
          type="text"
          autoComplete="name"
          required
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? fid("name-err") : undefined}
        />
        {err("name")}
      </div>
      <div className={styles.field}>
        <label htmlFor={fid("email")}>Email</label>
        <input
          id={fid("email")}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          placeholder="name@example.com"
          value={values.email}
          onChange={(e) => set("email", e.target.value)}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? fid("email-err") : undefined}
        />
        {err("email")}
      </div>
      <div className={styles.field}>
        <label htmlFor={fid("goal")}>Goal</label>
        <select
          id={fid("goal")}
          name="goal"
          required
          value={values.goal}
          onChange={(e) => set("goal", e.target.value)}
          aria-invalid={errors.goal ? true : undefined}
          aria-describedby={errors.goal ? fid("goal-err") : undefined}
        >
          <option value="">Choose a goal</option>
          {GOALS.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
          ))}
        </select>
        {err("goal")}
      </div>
      <fieldset
        className={styles.dayField}
        aria-invalid={errors.day ? true : undefined}
        aria-describedby={errors.day ? fid("day-err") : undefined}
      >
        <legend>Preferred day</legend>
        <div className={styles.dayChips}>
          {DAYS.map((d) => (
            <label key={d.id} className={styles.dayChip}>
              <input
                type="radio"
                name="day"
                value={d.id}
                required
                checked={values.day === d.id}
                onChange={() => set("day", d.id)}
                aria-describedby={errors.day ? fid("day-err") : undefined}
              />
              <span>
                <span aria-hidden="true">{d.short}</span>
                <span className={styles.srOnly}>{d.long}</span>
              </span>
            </label>
          ))}
        </div>
        {err("day")}
      </fieldset>
      <button type="submit" className={styles.submit}>
        <span>Request trial session</span>
      </button>
      <div role="status" aria-live="polite" className={styles.formStatus}>
        {done ? (
          <p className={styles.formDone}>
            <strong>This is a concept demo — nothing was sent.</strong> Your details passed validation and stayed in this browser tab. FORGE
            Athletics is a fictional club, so no trial has been requested.
          </p>
        ) : null}
      </div>
    </form>
  );
}

/* ───────────────────────── Page ───────────────────────── */

const blockVolume = (blocks: Block[]) => {
  let sets = 0;
  let work = 0;
  for (const b of blocks) {
    if (b.type === "sets") sets += b.sets;
    else {
      sets += b.rounds;
      work += b.rounds * b.work;
    }
  }
  return { sets, work };
};

export default function ForgeDemo() {
  const [goal, setGoal] = useState<Goal | "all">("all");
  const [level, setLevel] = useState<Level | "all">("all");
  const [programmeId, setProgrammeId] = useState(PROGRAMMES[0].id);
  const [day, setDay] = useState(0);
  const [timer, dispatch] = useReducer(timerReducer, initialTimer);
  const [reps, setReps] = useState(0);
  const [banked, setBanked] = useState<number[]>([]);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const running = timer.running;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => dispatch({ type: "tick" }), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const results = PROGRAMMES.filter((p) => (goal === "all" || p.goal === goal) && (level === "all" || p.level === level));
  const programme = PROGRAMMES.find((p) => p.id === programmeId) ?? PROGRAMMES[0];
  const session = programme.week[day];
  const volume = blockVolume(session.blocks);
  const goalLabel = (g: Goal) => GOALS.find((x) => x.id === g)?.label ?? g;
  const levelOf = (l: Level) => LEVELS.find((x) => x.id === l) ?? LEVELS[0];

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % DAYS.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index + DAYS.length - 1) % DAYS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = DAYS.length - 1;
    else return;
    event.preventDefault();
    setDay(next);
    tabRefs.current[next]?.focus();
  };

  const phaseTotal = timer.phase === "rest" ? timer.rest : timer.work;
  const progress = timer.phase === "ready" ? 0 : timer.phase === "done" ? 1 : 1 - timer.left / phaseTotal;
  const timerAnnounce =
    timer.phase === "done"
      ? `Done. ${timer.rounds} ${timer.rounds === 1 ? "round" : "rounds"} complete.`
      : timer.phase === "ready"
        ? ""
        : `${PHASE_LABEL[timer.phase]}, round ${timer.round} of ${timer.rounds}${timer.running ? "" : ", paused"}.`;

  return (
    <div className={styles.root}>
      {/* ── Header ── */}
      <header className={styles.header}>
        <a href="#top" className={styles.brand} aria-label="FORGE Athletics, back to top">
          <FMark className={styles.brandMark} />
          <span className={styles.brandWord}>FORGE</span>
          <span className={styles.brandSub}>Athletics</span>
        </a>
        <nav className={styles.nav} aria-label="FORGE sections">
          {NAV.map((n) => (
            <a key={n.href} href={n.href}>
              {n.label}
            </a>
          ))}
        </nav>
        <a href="#trial" className={styles.headerCta}>
          <span>Book a trial</span>
        </a>
      </header>

      {/* ── Hero ── */}
      <section className={styles.hero} id="top" aria-labelledby="forge-h1">
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <p className={styles.kicker}>
              <span className={styles.kickerTag}>Training club</span>
              <span>+ equipment line</span>
            </p>
            <h1 id="forge-h1" className={styles.h1}>
              <span>Effort</span>
              <span>you can</span>
              <span className={styles.h1Volt}>count.</span>
            </h1>
            <p className={styles.heroLead}>
              Six programmes, written down to the set, the rep and the second. Pick a goal, open the week, start the clock.
            </p>
            <div className={styles.heroActions}>
              <a href="#programmes" className={styles.btnVolt}>
                <span>Find a programme</span>
              </a>
              <a href="#plan" className={styles.btnLine}>
                <span>See a week</span>
              </a>
            </div>
          </div>
          <div className={styles.heroSlab} aria-hidden="true">
            <div className={styles.slabInner}>
              <span className={styles.slabLabel}>Today / Heavy Five</span>
              <span className={styles.slabNum}>
                5<i>×</i>5
              </span>
              <span className={styles.slabRow}>
                <b>180</b> s rest
              </span>
              <span className={styles.tally}>
                {Array.from({ length: 25 }, (_, i) => (
                  <i key={i} className={i < 15 ? styles.tallyOn : undefined} />
                ))}
              </span>
              <span className={styles.slabFoot}>Set 03 of 05 · 15 reps counted</span>
            </div>
          </div>
        </div>
        <Barbell className={styles.barbell} />
        <div className={styles.hazard} aria-hidden="true" />
        <dl className={styles.scoreboard}>
          <div>
            <dt>Programmes</dt>
            <dd>{pad(PROGRAMMES.length)}</dd>
          </div>
          <div>
            <dt>Goals</dt>
            <dd>{pad(GOALS.length)}</dd>
          </div>
          <div>
            <dt>Days planned</dt>
            <dd>07</dd>
          </div>
          <div>
            <dt>Guesswork</dt>
            <dd>00</dd>
          </div>
        </dl>
      </section>

      {/* ── Programmes ── */}
      <section className={styles.section} id="programmes" aria-labelledby="programmes-title">
        <div className={styles.sectionHead}>
          <span className={styles.sectionNo} aria-hidden="true">
            01
          </span>
          <h2 id="programmes-title" className={styles.h2}>
            Programmes
          </h2>
          <p className={styles.sectionLead}>Filter by what you are training for and how long you have been doing it.</p>
        </div>

        <div className={styles.filters}>
          <div className={styles.filterGroup} role="group" aria-labelledby="filter-goal">
            <span className={styles.filterLabel} id="filter-goal">
              Goal
            </span>
            <div className={styles.chips}>
              <button type="button" className={styles.chip} aria-pressed={goal === "all"} onClick={() => setGoal("all")}>
                <span>All</span>
              </button>
              {GOALS.map((g) => (
                <button key={g.id} type="button" className={styles.chip} aria-pressed={goal === g.id} onClick={() => setGoal(g.id)}>
                  <span>{g.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className={styles.filterGroup} role="group" aria-labelledby="filter-level">
            <span className={styles.filterLabel} id="filter-level">
              Level
            </span>
            <div className={styles.chips}>
              <button type="button" className={styles.chip} aria-pressed={level === "all"} onClick={() => setLevel("all")}>
                <span>All</span>
              </button>
              {LEVELS.map((l) => (
                <button key={l.id} type="button" className={styles.chip} aria-pressed={level === l.id} onClick={() => setLevel(l.id)}>
                  <span>{l.label}</span>
                </button>
              ))}
            </div>
          </div>
          <p className={styles.count} role="status" aria-live="polite">
            <b>{pad(results.length)}</b>
            <span>
              {results.length === 1 ? "programme" : "programmes"} of {pad(PROGRAMMES.length)} shown
            </span>
          </p>
        </div>

        {results.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyNum} aria-hidden="true">
              00
            </p>
            <p>No programme matches that goal and level yet.</p>
            <button
              type="button"
              className={styles.btnLine}
              onClick={() => {
                setGoal("all");
                setLevel("all");
              }}
            >
              <span>Clear filters</span>
            </button>
          </div>
        ) : (
          <ul className={styles.programmes}>
            {results.map((p) => {
              const lv = levelOf(p.level);
              return (
                <li key={p.id} className={styles.card}>
                  <div className={styles.cardTop}>
                    <span className={styles.cardCode}>P/{p.code}</span>
                    <span className={styles.goalTag}>
                      <span>{goalLabel(p.goal)}</span>
                    </span>
                  </div>
                  <h3 className={styles.cardName}>{p.name}</h3>
                  <p className={styles.cardBlurb}>{p.blurb}</p>
                  <dl className={styles.cardStats}>
                    <div>
                      <dd>{pad(p.weeks)}</dd>
                      <dt>Weeks</dt>
                    </div>
                    <div>
                      <dd>{pad(p.perWeek)}</dd>
                      <dt>Per week</dt>
                    </div>
                    <div>
                      <dd>{p.minutes}</dd>
                      <dt>Minutes</dt>
                    </div>
                  </dl>
                  <div className={styles.cardFoot}>
                    <p className={styles.level}>
                      <span className={styles.levelBars} aria-hidden="true">
                        {[1, 2, 3].map((n) => (
                          <i key={n} className={n <= lv.rank ? styles.levelOn : undefined} />
                        ))}
                      </span>
                      <span>{lv.label}</span>
                    </p>
                    <a
                      href="#plan"
                      className={styles.cardLink}
                      onClick={() => {
                        setProgrammeId(p.id);
                        setDay(0);
                      }}
                    >
                      Open the week<span className={styles.srOnly}> for {p.name}</span>
                      <span aria-hidden="true"> →</span>
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* ── Week plan ── */}
      <section className={cx(styles.section, styles.plan)} id="plan" aria-labelledby="plan-title">
        <div className={styles.sectionHead}>
          <span className={styles.sectionNo} aria-hidden="true">
            02
          </span>
          <h2 id="plan-title" className={styles.h2}>
            The week
          </h2>
          <p className={styles.sectionLead}>Pick a programme and a day. Every session is written as sets × reps or work : rest.</p>
        </div>

        <div className={styles.planGrid}>
          <div className={styles.planSide}>
            <label className={styles.selectLabel} htmlFor="plan-programme">
              Programme
            </label>
            <div className={styles.selectWrap}>
              <select
                id="plan-programme"
                value={programme.id}
                onChange={(e) => {
                  setProgrammeId(e.target.value);
                }}
              >
                {PROGRAMMES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} — {p.name}
                  </option>
                ))}
              </select>
            </div>
            <p className={styles.planMeta}>
              {goalLabel(programme.goal)} · {levelOf(programme.level).label} · {programme.weeks} weeks
            </p>

            <div className={styles.dayTabs} role="tablist" aria-label="Day of the week">
              {DAYS.map((d, i) => {
                const sess = programme.week[i];
                return (
                  <button
                    key={d.id}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`day-tab-${d.id}`}
                    aria-selected={i === day}
                    aria-controls="day-panel"
                    tabIndex={i === day ? 0 : -1}
                    className={styles.dayTab}
                    onClick={() => setDay(i)}
                    onKeyDown={(e) => onTabKey(e, i)}
                  >
                    <span className={styles.dayTabNo} aria-hidden="true">
                      {pad(i + 1)}
                    </span>
                    <span className={styles.dayTabName}>
                      <span aria-hidden="true">{d.short}</span>
                      <span className={styles.srOnly}>{d.long}</span>
                    </span>
                    <span className={cx(styles.dayDot, sess.kind === "train" && styles.dayDotOn)} aria-hidden="true" />
                    <span className={styles.srOnly}>{sess.kind === "train" ? ", training day" : ", recovery day"}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={styles.session}
            role="tabpanel"
            id="day-panel"
            aria-labelledby={`day-tab-${DAYS[day].id}`}
            tabIndex={0}
          >
            <div className={styles.sessionHead}>
              <span className={styles.sessionDay} aria-hidden="true">
                {pad(day + 1)}
              </span>
              <div>
                <p className={styles.sessionKicker}>
                  {DAYS[day].long} · {programme.name}
                </p>
                <h3 className={styles.sessionTitle}>{session.title}</h3>
              </div>
              <dl className={styles.sessionTotals}>
                <div>
                  <dt>Minutes</dt>
                  <dd>{pad(session.minutes)}</dd>
                </div>
                <div>
                  <dt>Sets</dt>
                  <dd>{pad(volume.sets)}</dd>
                </div>
                <div>
                  <dt>Timed work</dt>
                  <dd>{fmtClock(volume.work)}</dd>
                </div>
              </dl>
            </div>

            {session.blocks.length === 0 ? (
              <div className={styles.restDay}>
                <p className={styles.restBig} aria-hidden="true">
                  0 × 0
                </p>
                <p>{session.note}</p>
              </div>
            ) : (
              <ol className={styles.blocks}>
                {session.blocks.map((b, i) => (
                  <li key={`${programme.id}-${day}-${i}`} className={styles.block}>
                    <span className={styles.blockNo} aria-hidden="true">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <div className={styles.blockMain}>
                      <p className={styles.blockName}>{b.name}</p>
                      <p className={styles.blockDetail}>{b.detail}</p>
                    </div>
                    {b.type === "sets" ? (
                      <p className={styles.blockCount}>
                        <b>{b.sets}</b>
                        <i aria-hidden="true">×</i>
                        <span className={styles.srOnly}> sets of </span>
                        <b>{b.reps}</b>
                      </p>
                    ) : (
                      <div className={styles.blockInterval}>
                        <p className={styles.blockCount}>
                          {b.rest > 0 ? (
                            <>
                              <b>{fmtShort(b.work)}</b>
                              <i aria-hidden="true">:</i>
                              <span className={styles.srOnly}> work, </span>
                              <b>{fmtShort(b.rest)}</b>
                              <span className={styles.srOnly}> rest</span>
                            </>
                          ) : (
                            <b>{fmtShort(b.work)}</b>
                          )}
                          {b.rounds > 1 ? (
                            <em>
                              <span aria-hidden="true">× </span>
                              {b.rounds}
                              <span className={styles.srOnly}> rounds</span>
                            </em>
                          ) : null}
                        </p>
                        {b.rest > 0 && b.rounds > 1 ? (
                          <a
                            href="#timer"
                            className={styles.toTimer}
                            onClick={() => dispatch({ type: "load", work: b.work, rest: b.rest, rounds: b.rounds })}
                          >
                            Load in timer<span className={styles.srOnly}>: {b.name}</span>
                          </a>
                        ) : null}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            )}
            {session.blocks.length > 0 ? (
              <p className={styles.coach}>
                <span>Coach note</span>
                {session.note}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* ── Timer ── */}
      <section className={styles.timerBand} id="timer" aria-labelledby="timer-title">
        <div className={styles.timerInner}>
          <div className={styles.timerHead}>
            <span className={styles.sectionNoDark} aria-hidden="true">
              03
            </span>
            <h2 id="timer-title" className={styles.h2Dark}>
              Count it
            </h2>
            <p>An interval clock and a rep counter. Both run in this tab and nowhere else.</p>
          </div>

          <div className={styles.timerGrid}>
            <div className={styles.clock} data-phase={timer.phase}>
              <p className={styles.clockPhase}>
                <span className={styles.clockPhaseTag}>
                  <span>{PHASE_LABEL[timer.phase]}</span>
                </span>
                <span>
                  Round {pad(timer.phase === "done" ? timer.rounds : timer.round)} / {pad(timer.rounds)}
                </span>
              </p>
              <p className={styles.clockDigits} role="timer" aria-label={`${PHASE_LABEL[timer.phase]}: ${fmtClock(timer.left)} remaining`}>
                {fmtClock(timer.left)}
              </p>
              <div className={styles.clockBar} aria-hidden="true">
                <span style={{ transform: `scaleX(${progress})` }} />
              </div>
              <div className={styles.clockRounds} aria-hidden="true">
                {Array.from({ length: timer.rounds }, (_, i) => (
                  <i
                    key={i}
                    className={
                      timer.phase === "done" || i < timer.round - 1 ? styles.roundDone : i === timer.round - 1 && timer.phase !== "ready" ? styles.roundNow : undefined
                    }
                  />
                ))}
              </div>
              <div className={styles.clockControls}>
                <button type="button" className={styles.btnDark} onClick={() => dispatch({ type: "toggle" })}>
                  <span>{timer.running ? "Pause" : timer.phase === "done" ? "Go again" : timer.phase === "ready" ? "Start" : "Resume"}</span>
                </button>
                <button type="button" className={styles.btnDarkLine} onClick={() => dispatch({ type: "reset" })}>
                  <span>Reset</span>
                </button>
              </div>
              <p className={styles.srOnly} role="status" aria-live="polite">
                {timerAnnounce}
              </p>
              <div className={styles.steppers}>
                <Stepper label="Work" value={timer.work} display={fmtShort(timer.work)} step={5} onChange={(d) => dispatch({ type: "adjust", field: "work", delta: d })} />
                <Stepper label="Rest" value={timer.rest} display={fmtShort(timer.rest)} step={5} onChange={(d) => dispatch({ type: "adjust", field: "rest", delta: d })} />
                <Stepper label="Rounds" value={timer.rounds} display={pad(timer.rounds)} step={1} onChange={(d) => dispatch({ type: "adjust", field: "rounds", delta: d })} />
              </div>
            </div>

            <div className={styles.reps}>
              <h3 className={styles.repsTitle}>Rep counter</h3>
              <p className={styles.repsNum} aria-live="polite" aria-atomic="true">
                <span className={styles.srOnly}>Reps this set: </span>
                {pad(reps)}
              </p>
              <button type="button" className={styles.repBtn} onClick={() => setReps((r) => Math.min(999, r + 1))}>
                <span>+1 rep</span>
              </button>
              <div className={styles.repRow}>
                <button type="button" className={styles.btnLine} onClick={() => setReps((r) => Math.max(0, r - 1))} disabled={reps === 0}>
                  <span>Undo</span>
                </button>
                <button
                  type="button"
                  className={styles.btnLine}
                  disabled={reps === 0}
                  onClick={() => {
                    setBanked((b) => [...b, reps].slice(-8));
                    setReps(0);
                  }}
                >
                  <span>Bank set</span>
                </button>
                <button
                  type="button"
                  className={styles.btnLine}
                  disabled={reps === 0 && banked.length === 0}
                  onClick={() => {
                    setBanked([]);
                    setReps(0);
                  }}
                >
                  <span>Clear</span>
                </button>
              </div>
              <div className={styles.banked} role="status" aria-live="polite">
                {banked.length === 0 ? (
                  <p>No sets banked yet.</p>
                ) : (
                  <>
                    <p>
                      {banked.length} {banked.length === 1 ? "set" : "sets"} banked · {banked.reduce((a, b) => a + b, 0)} reps
                    </p>
                    <ol>
                      {banked.map((n, i) => (
                        <li key={i}>
                          <span className={styles.srOnly}>Set {i + 1}: </span>
                          {n}
                        </li>
                      ))}
                    </ol>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Kit ── */}
      <section className={styles.section} id="kit" aria-labelledby="kit-title">
        <div className={styles.sectionHead}>
          <span className={styles.sectionNo} aria-hidden="true">
            04
          </span>
          <h2 id="kit-title" className={styles.h2}>
            Kit
          </h2>
          <p className={styles.sectionLead}>Five pieces, drawn here as product graphics. Choose a colourway on each.</p>
        </div>
        <ul className={styles.kit}>
          {KIT.map((item, i) => (
            <KitTile key={item.id} item={item} feature={i === 0} />
          ))}
        </ul>
      </section>

      {/* ── Trial ── */}
      <section className={styles.trial} id="trial" aria-labelledby="trial-title">
        <div className={styles.trialCopy}>
          <span className={styles.sectionNo} aria-hidden="true">
            05
          </span>
          <h2 id="trial-title" className={styles.h2}>
            Book a trial session
          </h2>
          <p className={styles.sectionLead}>One coached hour on the floor. Tell us the goal and the day, and we will build the session around it.</p>
          <ul className={styles.trialList}>
            <li>
              <b>01</b> Coach, one to one
            </li>
            <li>
              <b>60</b> Minutes on the floor
            </li>
            <li>
              <b>03</b> Lifts assessed and logged
            </li>
          </ul>
        </div>
        <TrialForm />
      </section>

      {/* ── Footer ── */}
      <footer className={styles.footer}>
        <div className={styles.hazard} aria-hidden="true" />
        <div className={styles.footerGrid}>
          <div>
            <p className={styles.footerWord}>
              <FMark className={styles.footerMark} />
              FORGE
            </p>
            <p className={styles.footerTag}>Effort you can count.</p>
          </div>
          <address className={styles.footerCol}>
            <span className={styles.footerHead}>The club</span>
            Unit 5, Foundry Yard
            <br />
            Sample City
            <br />
            (312) 555-0146
            <br />
            floor@forge-athletics.example.com
          </address>
          <div className={styles.footerCol}>
            <span className={styles.footerHead}>Floor hours</span>
            Mon to Fri · 05:30 to 22:00
            <br />
            Sat · 07:00 to 18:00
            <br />
            Sun · 08:00 to 14:00
          </div>
          <nav className={styles.footerNav} aria-label="Footer">
            <span className={styles.footerHead}>Sections</span>
            {NAV.map((n) => (
              <a key={n.href} href={n.href}>
                {n.label}
              </a>
            ))}
            <a href="#trial">Book a trial</a>
          </nav>
        </div>
        <p className={styles.footerNote}>
          FORGE Athletics is a concept brand. Programmes, sessions, kit specifications, hours and contact details on this page are sample content.
        </p>
      </footer>
    </div>
  );
}
