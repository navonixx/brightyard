"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { SiteImage } from "@/components/ui/site-image";
import { COURSES, DIETS, HOURS, MENU, PHOTOS, TIME_SLOTS, type CourseId, type Diet } from "./data";
import styles from "./demo.module.css";

const NAV = [
  { href: "#eo-menu", label: "Menu" },
  { href: "#eo-fire", label: "The fire" },
  { href: "#eo-gallery", label: "Gallery" },
  { href: "#eo-visit", label: "Visit" },
];

function LeafMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 40" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M16 2c2 2 2.200 4.200 1.600 5.800 2.500-1.100 5-.6 6.100 1.500-2 1-2.600 2.600-2.100 4.100 2.600-.6 5.100.5 5.600 3-2.500.6-3.600 2.100-3.600 3.600 2.100.1 4.100 1.600 4.100 3.600-3 1-5.600.6-7.200.5-.4 2-1.500 3.700-3.300 4.800V38h-2.400v-9.100c-1.800-1.100-2.900-2.800-3.300-4.800-1.600.1-4.200.5-7.200-.5 0-2 2-3.500 4.100-3.600 0-1.500-1.100-3-3.600-3.600.5-2.500 3-3.600 5.600-3-.5-1.500-.1-3.100-2.100-4.100 1.100-2.100 3.600-2.600 6.100-1.500C13.800 6.200 14 4 16 2z"
      />
    </svg>
  );
}

/* ─── Header ─────────────────────────────────────────────────── */

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <a className={styles.brand} href="#eo-top" aria-label="Ember & Oak, back to top">
          <LeafMark className={styles.brandMark} />
          <span>Ember &amp; Oak</span>
        </a>
        <nav className={styles.nav} aria-label="Ember & Oak">
          <button
            type="button"
            className={styles.navToggle}
            aria-expanded={open}
            aria-controls="eo-nav-list"
            onClick={() => setOpen((v) => !v)}
          >
            <span className={styles.navToggleIcon} aria-hidden="true" />
            <span className={styles.srOnly}>{open ? "Close navigation" : "Open navigation"}</span>
          </button>
          <ul id="eo-nav-list" className={styles.navList} data-open={open}>
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={() => setOpen(false)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a className={styles.headerCta} href="#eo-reserve">
          Reserve
        </a>
      </div>
    </header>
  );
}

/* ─── Menu ───────────────────────────────────────────────────── */

function MenuSection() {
  const [course, setCourse] = useState<CourseId>("starters");
  const [diets, setDiets] = useState<Diet[]>([]);
  const tabRefs = useRef<Partial<Record<CourseId, HTMLButtonElement | null>>>({});

  const active = COURSES.find((c) => c.id === course) ?? COURSES[0];
  const inCourse = MENU.filter((item) => item.course === course);
  const shown = inCourse.filter((item) => diets.every((d) => item.diets.includes(d)));
  const dietLabels = DIETS.filter((d) => diets.includes(d.id)).map((d) => d.label.toLowerCase());

  const status =
    diets.length === 0
      ? `${active.label}: ${shown.length} items.`
      : `${active.label}: ${shown.length} of ${inCourse.length} items are ${dietLabels.join(" and ")}.`;

  function toggleDiet(id: Diet) {
    setDiets((current) => (current.includes(id) ? current.filter((d) => d !== id) : [...current, id]));
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const index = COURSES.findIndex((c) => c.id === course);
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % COURSES.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + COURSES.length) % COURSES.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = COURSES.length - 1;
    else return;
    event.preventDefault();
    const id = COURSES[next].id;
    setCourse(id);
    tabRefs.current[id]?.focus();
  }

  return (
    <section id="eo-menu" className={styles.menu} aria-labelledby="eo-menu-title">
      <div className={styles.wrap}>
        <div className={styles.sectionHead}>
          <p className={styles.kicker}>Dinner menu</p>
          <h2 id="eo-menu-title" className={styles.h2}>
            Tonight, over oak
          </h2>
        </div>

        <div className={styles.menuControls}>
          <div className={styles.tabs} role="tablist" aria-label="Menu courses">
            {COURSES.map((c) => {
              const selected = c.id === course;
              return (
                <button
                  key={c.id}
                  ref={(node) => {
                    tabRefs.current[c.id] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`eo-tab-${c.id}`}
                  aria-selected={selected}
                  aria-controls="eo-menu-panel"
                  tabIndex={selected ? 0 : -1}
                  className={styles.tab}
                  onClick={() => setCourse(c.id)}
                  onKeyDown={onTabKeyDown}
                >
                  {c.label}
                </button>
              );
            })}
          </div>

          <div className={styles.diets} role="group" aria-label="Dietary filters">
            <span className={styles.dietsLabel} aria-hidden="true">
              Show only
            </span>
            {DIETS.map((d) => (
              <button
                key={d.id}
                type="button"
                className={styles.diet}
                aria-pressed={diets.includes(d.id)}
                onClick={() => toggleDiet(d.id)}
              >
                <span className={styles.dietMark} aria-hidden="true">
                  {d.short}
                </span>
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div
          id="eo-menu-panel"
          className={styles.card}
          role="tabpanel"
          aria-labelledby={`eo-tab-${course}`}
          tabIndex={0}
        >
          <div className={styles.cardHead}>
            <LeafMark className={styles.cardMark} />
            <h3 className={styles.cardTitle}>{active.label}</h3>
            <p className={styles.cardNote}>{active.note}</p>
          </div>

          {shown.length > 0 ? (
            <ul className={styles.items}>
              {shown.map((item) => (
                <li key={item.name} className={styles.item}>
                  <div className={styles.itemTop}>
                    <h4 className={styles.itemName}>{item.name}</h4>
                    <span className={styles.leader} aria-hidden="true" />
                    <span className={styles.itemPrice}>
                      <span className={styles.srOnly}>Price: </span>${item.price}
                    </span>
                  </div>
                  <p className={styles.itemDesc}>
                    {item.description}
                    {item.diets.map((d) => {
                      const diet = DIETS.find((x) => x.id === d);
                      return diet ? (
                        <span key={d} className={styles.badge}>
                          <span aria-hidden="true">{diet.short}</span>
                          <span className={styles.srOnly}>{diet.label}</span>
                        </span>
                      ) : null;
                    })}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.empty}>
              <p>
                Nothing in {active.label.toLowerCase()} is both {dietLabels.join(" and ")}. Try another course, or clear
                the filters.
              </p>
              <button type="button" className={styles.emptyBtn} onClick={() => setDiets([])}>
                Clear dietary filters
              </button>
            </div>
          )}

          <p className={styles.cardFoot}>
            <span className={styles.badge} aria-hidden="true">
              V
            </span>{" "}
            vegetarian{" "}
            <span className={styles.badge} aria-hidden="true">
              GF
            </span>{" "}
            gluten-free. Please tell us about allergies. Sample menu and prices.
          </p>
        </div>

        <p className={styles.srOnly} role="status" aria-live="polite">
          {status}
        </p>
      </div>
    </section>
  );
}

/* ─── Gallery + lightbox ─────────────────────────────────────── */

function Gallery() {
  const [index, setIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const photo = PHOTOS[index];

  function open(i: number, opener: HTMLButtonElement) {
    openerRef.current = opener;
    setIndex(i);
    dialogRef.current?.showModal();
  }
  function step(delta: number) {
    setIndex((i) => (i + delta + PHOTOS.length) % PHOTOS.length);
  }
  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    }
  }

  return (
    <section id="eo-gallery" className={styles.gallery} aria-labelledby="eo-gallery-title">
      <div className={styles.wrap}>
        <div className={styles.sectionHead}>
          <p className={styles.kicker}>Food &amp; room</p>
          <h2 id="eo-gallery-title" className={styles.h2}>
            Shot in the light it is served in
          </h2>
          <p className={styles.lede}>No studio, no flash. Candles, brass lamps and the grill. Select a photo to see it large.</p>
        </div>

        <ul className={styles.grid}>
          {PHOTOS.map((p, i) => (
            <li key={p.id} className={styles.gridItem}>
              <button
                type="button"
                className={styles.thumb}
                aria-label={`Open photo ${i + 1} of ${PHOTOS.length}: ${p.title}`}
                onClick={(event) => open(i, event.currentTarget)}
              >
                <SiteImage
                  id={p.id}
                  alt=""
                  sizes={i === 0 ? "(max-width: 760px) 100vw, 50vw" : "(max-width: 760px) 50vw, 25vw"}
                  className={styles.thumbImg}
                />
                <span className={styles.thumbTag} aria-hidden="true">
                  <span className={styles.thumbNo}>0{i + 1}</span>
                  {p.title}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.lightbox}
        aria-label="Photo gallery"
        onKeyDown={onKeyDown}
        onClose={() => openerRef.current?.focus()}
      >
        <div className={styles.lbBar}>
          <p className={styles.lbCount} aria-live="polite">
            <span className={styles.srOnly}>Photo </span>
            {index + 1} / {PHOTOS.length}
            <span className={styles.srOnly}>: {photo.title}</span>
          </p>
          <button type="button" className={styles.lbClose} onClick={() => dialogRef.current?.close()}>
            Close<span className={styles.srOnly}> gallery</span>
          </button>
        </div>
        <figure className={styles.lbFigure}>
          <SiteImage key={photo.id} id={photo.id} sizes="100vw" className={styles.lbImg} />
          <figcaption className={styles.lbCaption}>
            <strong>{photo.title}</strong>
            <span>{photo.caption}</span>
          </figcaption>
        </figure>
        <div className={styles.lbNav}>
          <button type="button" className={styles.lbBtn} onClick={() => step(-1)}>
            <span aria-hidden="true">←</span> Previous<span className={styles.srOnly}> photo</span>
          </button>
          <button type="button" className={styles.lbBtn} onClick={() => step(1)}>
            Next<span className={styles.srOnly}> photo</span> <span aria-hidden="true">→</span>
          </button>
        </div>
      </dialog>
    </section>
  );
}

/* ─── Reservation enquiry ────────────────────────────────────── */

type Field = "name" | "email" | "date" | "time" | "party" | "notes";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

const EMPTY: Values = { name: "", email: "", date: "", time: "", party: "", notes: "" };
const FIELD_ORDER: Field[] = ["name", "email", "date", "time", "party", "notes"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Runs only inside the submit handler, so reading the clock here keeps render pure. */
function validate(values: Values): { errors: Errors; dateLabel: string } {
  const errors: Errors = {};
  let dateLabel = "";

  if (values.name.trim().length < 2) errors.name = "Enter the name the table should be under.";

  if (!values.email.trim()) errors.email = "Enter an email address so we could reply.";
  else if (!EMAIL_RE.test(values.email.trim())) errors.email = "Enter an email address in the format name@example.com.";

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(values.date);
  if (!match) {
    errors.date = "Choose a date.";
  } else {
    const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
    const chosen = new Date(y, m - 1, d);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const latest = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 90);
    if (chosen.getFullYear() !== y || chosen.getMonth() !== m - 1 || chosen.getDate() !== d) {
      errors.date = "Enter a real calendar date.";
    } else if (chosen < today) {
      errors.date = "That date has passed. Choose today or a later date.";
    } else if (chosen > latest) {
      errors.date = "We take enquiries up to 90 days ahead. Choose an earlier date.";
    } else if (chosen.getDay() === 1) {
      errors.date = "We are closed on Mondays. Choose Tuesday to Sunday.";
    } else {
      dateLabel = `${WEEKDAYS[chosen.getDay()]} ${d} ${MONTHS[m - 1]}`;
    }
  }

  if (!values.time) errors.time = "Choose a time.";
  if (!values.party) errors.party = "Choose how many guests.";
  if (values.notes.length > 400) errors.notes = "Keep notes to 400 characters or fewer.";

  return { errors, dateLabel };
}

function Reserve() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  function set(field: Field, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
    if (done) setDone(null);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validate(values);
    setErrors(result.errors);
    const firstInvalid = FIELD_ORDER.find((f) => result.errors[f]);
    if (firstInvalid) {
      setDone(null);
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    const guests = values.party === "1" ? "1 guest" : `${values.party} guests`;
    setDone(`${guests} on ${result.dateLabel} at ${values.time}, under ${values.name.trim()}`);
    statusRef.current?.focus();
  }

  const errorCount = FIELD_ORDER.filter((f) => errors[f]).length;
  const describe = (field: Field, hint?: string) =>
    [errors[field] ? `eo-${field}-error` : null, hint ?? null].filter(Boolean).join(" ") || undefined;

  return (
    <section id="eo-visit" className={styles.visit} aria-labelledby="eo-visit-title">
      <div className={styles.visitPhoto}>
        <SiteImage id="ember-oak-04" sizes="(max-width: 960px) 100vw, 42vw" className={styles.visitImg} />
      </div>

      <div className={styles.visitBody}>
        <div className={styles.sectionHead}>
          <p className={styles.kicker}>Visit</p>
          <h2 id="eo-visit-title" className={styles.h2}>
            Pull up a chair
          </h2>
        </div>

        <div className={styles.visitInfo}>
          <div>
            <h3 className={styles.h3}>Hours</h3>
            <dl className={styles.hours}>
              {HOURS.map((row) => (
                <div key={row.days} className={styles.hoursRow}>
                  <dt>{row.days}</dt>
                  <dd>{row.hours}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className={styles.h3}>Find us</h3>
            <address className={styles.address}>
              18 Cooper&rsquo;s Wharf Lane
              <br />
              Riverside District
              <br />
              <a href="mailto:tables@example.com">tables@example.com</a>
            </address>
            <p className={styles.small}>Walk-ins welcome at the bar. Sample address for a concept brand.</p>
          </div>
        </div>

        <form id="eo-reserve" ref={formRef} className={styles.form} noValidate onSubmit={onSubmit} aria-labelledby="eo-reserve-title">
          <h3 id="eo-reserve-title" className={styles.formTitle}>
            Reservation enquiry
          </h3>
          <p className={styles.formNote}>
            All fields are required unless marked optional. This form belongs to a concept demo: it checks what you
            type but never sends it anywhere.
          </p>

          <div className={styles.fields}>
            <div className={styles.field}>
              <label htmlFor="eo-name">Name</label>
              <input
                id="eo-name"
                name="name"
                type="text"
                autoComplete="name"
                value={values.name}
                onChange={(e) => set("name", e.target.value)}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={describe("name")}
                required
              />
              {errors.name && (
                <p id="eo-name-error" className={styles.error}>
                  {errors.name}
                </p>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="eo-email">Email</label>
              <input
                id="eo-email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={values.email}
                onChange={(e) => set("email", e.target.value)}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={describe("email")}
                required
              />
              {errors.email && (
                <p id="eo-email-error" className={styles.error}>
                  {errors.email}
                </p>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="eo-date">Date</label>
              <input
                id="eo-date"
                name="date"
                type="date"
                value={values.date}
                onChange={(e) => set("date", e.target.value)}
                aria-invalid={errors.date ? true : undefined}
                aria-describedby={describe("date", "eo-date-hint")}
                required
              />
              <p id="eo-date-hint" className={styles.hint}>
                Tuesday to Sunday, up to 90 days ahead.
              </p>
              {errors.date && (
                <p id="eo-date-error" className={styles.error}>
                  {errors.date}
                </p>
              )}
            </div>

            <div className={styles.fieldPair}>
              <div className={styles.field}>
                <label htmlFor="eo-time">Time</label>
                <select
                  id="eo-time"
                  name="time"
                  value={values.time}
                  onChange={(e) => set("time", e.target.value)}
                  aria-invalid={errors.time ? true : undefined}
                  aria-describedby={describe("time")}
                  required
                >
                  <option value="">Select</option>
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
                {errors.time && (
                  <p id="eo-time-error" className={styles.error}>
                    {errors.time}
                  </p>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="eo-party">Party size</label>
                <select
                  id="eo-party"
                  name="party"
                  value={values.party}
                  onChange={(e) => set("party", e.target.value)}
                  aria-invalid={errors.party ? true : undefined}
                  aria-describedby={describe("party")}
                  required
                >
                  <option value="">Select</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <option key={n} value={String(n)}>
                      {n} {n === 1 ? "guest" : "guests"}
                    </option>
                  ))}
                </select>
                {errors.party && (
                  <p id="eo-party-error" className={styles.error}>
                    {errors.party}
                  </p>
                )}
              </div>
            </div>

            <div className={`${styles.field} ${styles.fieldWide}`}>
              <label htmlFor="eo-notes">
                Notes <span className={styles.optional}>(optional)</span>
              </label>
              <textarea
                id="eo-notes"
                name="notes"
                rows={3}
                value={values.notes}
                onChange={(e) => set("notes", e.target.value)}
                aria-invalid={errors.notes ? true : undefined}
                aria-describedby={describe("notes", "eo-notes-hint")}
              />
              <p id="eo-notes-hint" className={styles.hint}>
                Allergies, a high chair, a birthday. {values.notes.length}/400 characters.
              </p>
              {errors.notes && (
                <p id="eo-notes-error" className={styles.error}>
                  {errors.notes}
                </p>
              )}
            </div>
          </div>

          <div className={styles.formEnd}>
            <button type="submit" className={styles.submit}>
              Send enquiry
            </button>
            {errorCount > 0 && (
              <p className={styles.errorSummary} role="alert">
                {errorCount === 1 ? "1 field needs" : `${errorCount} fields need`} attention before this can be sent.
              </p>
            )}
          </div>

          <div ref={statusRef} className={styles.status} role="status" aria-live="polite" tabIndex={-1} data-shown={done !== null}>
            {done !== null && (
              <>
                <p className={styles.statusTitle}>This is a concept demo. No reservation was sent.</p>
                <p>
                  Your details passed every check: {done}. Ember &amp; Oak is a fictional restaurant, so nothing left
                  this page and no table is being held.
                </p>
              </>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}

/* ─── Page ───────────────────────────────────────────────────── */

export default function EmberOakDemo() {
  return (
    <div className={styles.root} id="eo-top">
      <Header />

      <section className={styles.hero} aria-labelledby="eo-hero-title">
        <div className={styles.heroPhoto}>
          <SiteImage id="ember-oak-02" priority sizes="(max-width: 960px) 100vw, 48vw" className={styles.heroImg} />
        </div>
        <div className={styles.heroText}>
          <p className={styles.kicker}>Wood-fired American kitchen · Riverside District</p>
          <h1 id="eo-hero-title" className={styles.h1}>
            Cooked over oak.
            <span> Eaten by firelight.</span>
          </h1>
          <p className={styles.heroLede}>
            One open grill, burning white oak and applewood from three in the afternoon. Burgers, steaks and whole
            vegetables, salted at the pass and carried straight to your table.
          </p>
          <div className={styles.heroActions}>
            <a className={styles.btnPrimary} href="#eo-reserve">
              Reserve a table
            </a>
            <a className={styles.btnGhost} href="#eo-menu">
              See the menu
            </a>
          </div>
        </div>
      </section>

      <div className={styles.strip}>
        <ul className={styles.stripList} aria-label="Opening hours at a glance">
          <li>Tue – Thu · 5 – 10 pm</li>
          <li>Fri – Sat · 5 – 11 pm</li>
          <li>Sun · 4 – 9 pm</li>
          <li>Closed Monday</li>
        </ul>
      </div>

      <MenuSection />

      <section id="eo-fire" className={styles.fire} aria-labelledby="eo-fire-title">
        <div className={`${styles.wrap} ${styles.fireGrid}`}>
          <div className={styles.firePhoto}>
            <SiteImage id="ember-oak-01" sizes="(max-width: 960px) 100vw, 40vw" className={styles.fireImg} />
          </div>
          <div className={styles.fireText}>
            <p className={styles.kicker}>The fire</p>
            <h2 id="eo-fire-title" className={styles.h2Big}>
              One grill. Two woods. No shortcuts.
            </h2>
            <p className={styles.body}>
              Everything on the menu passes over the same six feet of iron. Oak gives the heat and the crust; applewood
              goes on last for the sweet edge of smoke you notice on the second bite.
            </p>
            <dl className={styles.facts}>
              <div>
                <dt>Wood</dt>
                <dd>White oak for heat, applewood to finish</dd>
              </div>
              <div>
                <dt>Beef</dt>
                <dd>Chuck and brisket, ground in-house each morning</dd>
              </div>
              <div>
                <dt>Bread</dt>
                <dd>Seeded brioche, baked before the grill is lit</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <Gallery />

      <section className={styles.togo} aria-labelledby="eo-togo-title">
        <div className={`${styles.wrap} ${styles.togoGrid}`}>
          <div className={styles.togoText}>
            <p className={styles.kicker}>Takeaway</p>
            <h2 id="eo-togo-title" className={styles.h2Big}>
              The fire travels.
            </h2>
            <p className={styles.body}>
              Any burger, fries and a bottle of house sauce, boxed at the pass and ready in about twenty minutes. Order
              at the counter from five, Tuesday to Sunday.
            </p>
            <ul className={styles.togoList}>
              <li>Vented boxes, so the bun stays a bun</li>
              <li>Fries packed separately, salted last</li>
              <li>House sauce by the bottle, $8</li>
            </ul>
            <a className={styles.btnGhost} href="#eo-visit">
              Hours &amp; address
            </a>
          </div>
          <div className={styles.togoPhoto}>
            <SiteImage id="ember-oak-05" sizes="(max-width: 960px) 100vw, 36vw" className={styles.togoImg} />
          </div>
        </div>
      </section>

      <Reserve />

      <footer className={styles.footer}>
        <div className={`${styles.wrap} ${styles.footerGrid}`}>
          <div>
            <p className={styles.footerBrand}>
              <LeafMark className={styles.brandMark} />
              Ember &amp; Oak
            </p>
            <p className={styles.footerLine}>Wood-fired American cooking.</p>
          </div>
          <nav aria-label="Footer">
            <ul className={styles.footerNav}>
              {NAV.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.label}</a>
                </li>
              ))}
              <li>
                <a href="#eo-reserve">Reserve</a>
              </li>
            </ul>
          </nav>
          <p className={styles.footerNote}>
            Ember &amp; Oak is a concept brand. The menu, prices, opening hours and address on this page are sample
            content, and the reservation form does not send anything.
          </p>
        </div>
      </footer>
    </div>
  );
}
