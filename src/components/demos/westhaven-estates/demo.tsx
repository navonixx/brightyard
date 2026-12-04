"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { SiteImage } from "@/components/ui/site-image";
import { BED_OPTIONS, HOME_TYPES, LISTINGS, PRICE_OPTIONS, num, usd, type Crop, type HomeType, type Listing } from "./data";
import styles from "./demo.module.css";

const CROP_CLASS: Record<Crop, string> = {
  left: styles.cropLeft,
  center: styles.cropCenter,
  right: styles.cropRight,
};

function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 28" aria-hidden="true" focusable="false">
      <path
        d="M2 25 16 8l6 7 6-11 18 21"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M2 25h44" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function Facts({ home }: { home: Listing }) {
  return (
    <ul className={styles.factLine} aria-label="Key facts">
      <li>
        <span className={styles.figure}>{home.beds}</span> bedrooms
      </li>
      <li>
        <span className={styles.figure}>{home.baths}</span> bathrooms
      </li>
      <li>
        <span className={styles.figure}>{num(home.sqft)}</span> sq ft
      </li>
    </ul>
  );
}

/* ─── Listings + detail dialog ───────────────────────────────── */

function Listings({ onEnquire }: { onEnquire: (id: string) => void }) {
  const [beds, setBeds] = useState(0);
  const [maxPrice, setMaxPrice] = useState(0);
  const [type, setType] = useState<HomeType | "all">("all");
  const [selectedId, setSelectedId] = useState(LISTINGS[0].id);
  const [photo, setPhoto] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  const results = LISTINGS.filter(
    (home) => home.beds >= beds && (maxPrice === 0 || home.price <= maxPrice) && (type === "all" || home.type === type),
  );
  const filtered = beds !== 0 || maxPrice !== 0 || type !== "all";
  const selected = LISTINGS.find((home) => home.id === selectedId) ?? LISTINGS[0];
  const shot = selected.shots[photo] ?? selected.shots[0];

  const countText =
    results.length === 0
      ? "No homes match these filters."
      : `Showing ${results.length} of ${LISTINGS.length} homes${filtered ? " that match your filters" : ""}.`;

  function reset() {
    setBeds(0);
    setMaxPrice(0);
    setType("all");
  }
  function open(id: string, opener: HTMLButtonElement) {
    openerRef.current = opener;
    setSelectedId(id);
    setPhoto(0);
    dialogRef.current?.showModal();
  }
  function step(delta: number) {
    setPhoto((p) => (p + delta + selected.shots.length) % selected.shots.length);
  }
  function onDialogKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    }
  }
  function enquire() {
    // The form is the next stop, so focus should not bounce back to the listing card.
    openerRef.current = null;
    dialogRef.current?.close();
    onEnquire(selected.id);
  }

  return (
    <section id="wh-homes" className={styles.homes} aria-labelledby="wh-homes-title">
      <div className={styles.wrap}>
        <div className={styles.sectionHead}>
          <p className={styles.kicker}>The portfolio</p>
          <h2 id="wh-homes-title" className={styles.h2}>
            Homes for sale
          </h2>
        </div>

        <div className={styles.filters} role="group" aria-label="Filter homes">
          <div className={styles.filter}>
            <span className={styles.filterLabel} id="wh-beds-label">
              Bedrooms
            </span>
            <div className={styles.segments} role="group" aria-labelledby="wh-beds-label">
              {BED_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={styles.segment}
                  aria-pressed={beds === option.value}
                  onClick={() => setBeds(option.value)}
                >
                  {option.label}
                  <span className={styles.srOnly}> {option.value === 0 ? "number of bedrooms" : "bedrooms"}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.filter}>
            <label className={styles.filterLabel} htmlFor="wh-price">
              Maximum price
            </label>
            <select id="wh-price" className={styles.select} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))}>
              {PRICE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filter}>
            <label className={styles.filterLabel} htmlFor="wh-type">
              Property type
            </label>
            <select
              id="wh-type"
              className={styles.select}
              value={type}
              onChange={(e) => setType(e.target.value === "all" ? "all" : (HOME_TYPES.find((t) => t === e.target.value) ?? "all"))}
            >
              <option value="all">All types</option>
              {HOME_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterEnd}>
            <p className={styles.count} role="status" aria-live="polite">
              {countText}
            </p>
            <button type="button" className={styles.reset} onClick={reset} disabled={!filtered}>
              Clear filters
            </button>
          </div>
        </div>

        {results.length > 0 ? (
          <ul className={styles.list}>
            {results.map((home, i) => {
              const lead = home.shots[0];
              return (
                <li key={home.id} className={styles.home}>
                  <div className={styles.homePhoto}>
                    <SiteImage
                      id={lead.id}
                      alt=""
                      sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 58vw"
                      className={`${styles.homeImg} ${CROP_CLASS[lead.crop]}`}
                    />
                    <span className={styles.homeIndex} aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className={styles.homeBody}>
                    <p className={styles.homeMeta}>
                      {home.neighbourhood} <span aria-hidden="true">·</span> {home.type}
                    </p>
                    <h3 className={styles.homeAddress}>{home.address}</h3>
                    <p className={styles.homeSummary}>{home.summary}</p>
                    <div className={styles.homeFoot}>
                      <p className={styles.price}>{usd(home.price)}</p>
                      <Facts home={home} />
                    </div>
                    <button
                      type="button"
                      className={styles.homeOpen}
                      aria-haspopup="dialog"
                      onClick={(event) => open(home.id, event.currentTarget)}
                    >
                      View home<span className={styles.srOnly}>: {home.address}</span>
                      <span aria-hidden="true"> →</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className={styles.empty}>
            <h3 className={styles.emptyTitle}>Nothing in the portfolio fits that brief yet.</h3>
            <p>Try a higher maximum price, fewer bedrooms or a different property type.</p>
            <button type="button" className={styles.btnDark} onClick={reset}>
              Clear filters and show all {LISTINGS.length} homes
            </button>
          </div>
        )}
      </div>

      <dialog
        ref={dialogRef}
        className={styles.detail}
        aria-labelledby="wh-detail-title"
        onKeyDown={onDialogKeyDown}
        onClose={() => openerRef.current?.focus()}
      >
        <div className={styles.detailBar}>
          <p className={styles.detailBrand}>
            <Mark className={styles.markSmall} />
            <span>
              {selected.neighbourhood} <span aria-hidden="true">·</span> {selected.type}
            </span>
          </p>
          <button type="button" className={styles.close} onClick={() => dialogRef.current?.close()}>
            Close<span className={styles.srOnly}> home details</span>
          </button>
        </div>

        <div className={styles.detailGrid}>
          <div className={styles.viewer} role="group" aria-label={`Photos of ${selected.address}`}>
            <figure className={styles.viewerFigure}>
              <div className={styles.viewerFrame}>
                <SiteImage
                  key={`${selected.id}-${photo}`}
                  id={shot.id}
                  alt={`${shot.label}. Representative photograph.`}
                  sizes="(max-width: 1023px) 100vw, 60vw"
                  className={`${styles.viewerImg} ${CROP_CLASS[shot.crop]}`}
                />
                <div className={styles.viewerNav}>
                  <button type="button" className={styles.arrow} onClick={() => step(-1)} aria-label="Previous photo">
                    <span aria-hidden="true">←</span>
                  </button>
                  <button type="button" className={styles.arrow} onClick={() => step(1)} aria-label="Next photo">
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
              <figcaption className={styles.viewerCaption}>
                <span aria-live="polite">
                  <span className={styles.figure}>
                    {photo + 1} / {selected.shots.length}
                  </span>{" "}
                  {shot.label}
                </span>
                <span className={styles.rep}>Representative photography</span>
              </figcaption>
            </figure>
            <ul className={styles.thumbs}>
              {selected.shots.map((s, i) => (
                <li key={`${s.id}-${s.crop}`}>
                  <button
                    type="button"
                    className={styles.thumb}
                    aria-label={`Photo ${i + 1} of ${selected.shots.length}: ${s.label}`}
                    aria-current={i === photo ? "true" : undefined}
                    onClick={() => setPhoto(i)}
                  >
                    <SiteImage id={s.id} alt="" sizes="160px" className={`${styles.thumbImg} ${CROP_CLASS[s.crop]}`} />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.detailInfo}>
            <h2 id="wh-detail-title" className={styles.detailTitle}>
              {selected.address}
            </h2>
            <p className={styles.detailPrice}>{usd(selected.price)}</p>

            <dl className={styles.spec}>
              <div>
                <dt>Bedrooms</dt>
                <dd>{selected.beds}</dd>
              </div>
              <div>
                <dt>Bathrooms</dt>
                <dd>{selected.baths}</dd>
              </div>
              <div>
                <dt>Interior</dt>
                <dd>{num(selected.sqft)} sq ft</dd>
              </div>
              <div>
                <dt>Lot</dt>
                <dd>{selected.lot}</dd>
              </div>
              <div>
                <dt>Built</dt>
                <dd>{selected.built}</dd>
              </div>
              <div>
                <dt>Type</dt>
                <dd>{selected.type}</dd>
              </div>
            </dl>

            <div className={styles.prose}>
              {selected.description.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <h3 className={styles.detailSub}>Of note</h3>
            <ul className={styles.features}>
              {selected.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>

            <button type="button" className={styles.btnDark} onClick={enquire}>
              Enquire about this home
            </button>
            <p className={styles.fine}>Sample listing for a concept brand. This home is not for sale.</p>
          </div>
        </div>
      </dialog>
    </section>
  );
}

/* ─── Enquiry form ───────────────────────────────────────────── */

type Field = "name" | "email" | "phone" | "method" | "home" | "message";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

const FIELD_ORDER: Field[] = ["name", "email", "phone", "method", "home", "message"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values: Values): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = "Enter your full name.";

  const email = values.email.trim();
  if (!email) errors.email = "Enter your email address.";
  else if (!EMAIL_RE.test(email)) errors.email = "Enter an email address in the format name@example.com.";

  const phone = values.phone.trim();
  const digits = phone.replace(/\D/g, "");
  if (!phone && values.method === "phone") {
    errors.phone = "Enter a phone number, or choose email as your preferred contact method.";
  } else if (phone && (!/^[\d\s()+.-]+$/.test(phone) || digits.length < 7 || digits.length > 15)) {
    errors.phone = "Enter a phone number with 7 to 15 digits, for example (555) 555-0123.";
  }

  if (!values.method) errors.method = "Choose how you would like to be contacted.";
  if (!values.home) errors.home = "Choose a home, or select the general enquiry option.";

  const message = values.message.trim();
  if (!message) errors.message = "Write a short message.";
  else if (message.length < 10) errors.message = "Add a little more detail: at least 10 characters.";
  else if (message.length > 800) errors.message = "Keep your message to 800 characters or fewer.";

  return errors;
}

function Enquiry({ home, onHomeChange }: { home: string; onHomeChange: (id: string) => void }) {
  const [fields, setFields] = useState<Omit<Values, "home">>({ name: "", email: "", phone: "", method: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  function set(field: Field, value: string) {
    if (field === "home") onHomeChange(value);
    else setFields((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
    if (done) setDone(null);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values: Values = { ...fields, home };
    const next = validate(values);
    setErrors(next);
    const firstInvalid = FIELD_ORDER.find((f) => next[f]);
    if (firstInvalid) {
      setDone(null);
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    const listing = LISTINGS.find((l) => l.id === home);
    setDone(listing ? `a viewing of ${listing.address}` : "a general enquiry");
    statusRef.current?.focus();
  }

  const errorCount = FIELD_ORDER.filter((f) => errors[f]).length;
  const describe = (field: Field, hint?: string) =>
    [errors[field] ? `wh-${field}-error` : null, hint ?? null].filter(Boolean).join(" ") || undefined;
  const invalid = (field: Field) => (errors[field] ? true : undefined);
  const errorFor = (field: Field) =>
    errors[field] ? (
      <p id={`wh-${field}-error`} className={styles.error}>
        <span aria-hidden="true">— </span>
        {errors[field]}
      </p>
    ) : null;

  return (
    <section id="wh-enquire" className={styles.enquire} aria-labelledby="wh-enquire-title">
      <div className={`${styles.wrap} ${styles.enquireGrid}`}>
        <div className={styles.enquireIntro}>
          <p className={styles.kicker}>Viewings</p>
          <h2 id="wh-enquire-title" className={styles.h2}>
            Arrange a viewing
          </h2>
          <p className={styles.lede}>
            Tell us which home has caught your eye and how to reach you. Viewings are by appointment and timed for the
            last hour of daylight, when each house is at its best.
          </p>
          <dl className={styles.contact}>
            <div>
              <dt>Office</dt>
              <dd>
                2 Lookout Row, Marlowe Ridge
                <br />
                <span className={styles.fine}>Sample address</span>
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href="mailto:viewings@example.com">viewings@example.com</a>
              </dd>
            </div>
          </dl>
        </div>

        <form ref={formRef} className={styles.form} noValidate onSubmit={onSubmit} aria-label="Viewing enquiry">
          <p className={styles.formNote}>
            Fields are required unless marked optional. This is a concept demo: the form checks your answers but does
            not send them.
          </p>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="wh-name">Full name</label>
              <input
                id="wh-name"
                name="name"
                type="text"
                autoComplete="name"
                value={fields.name}
                onChange={(e) => set("name", e.target.value)}
                aria-invalid={invalid("name")}
                aria-describedby={describe("name")}
                required
              />
              {errorFor("name")}
            </div>
            <div className={styles.field}>
              <label htmlFor="wh-email">Email</label>
              <input
                id="wh-email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={fields.email}
                onChange={(e) => set("email", e.target.value)}
                aria-invalid={invalid("email")}
                aria-describedby={describe("email")}
                required
              />
              {errorFor("email")}
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="wh-phone">
                Phone <span className={styles.optional}>(optional)</span>
              </label>
              <input
                id="wh-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                value={fields.phone}
                onChange={(e) => set("phone", e.target.value)}
                aria-invalid={invalid("phone")}
                aria-describedby={describe("phone", "wh-phone-hint")}
              />
              <p id="wh-phone-hint" className={styles.hint}>
                Needed only if you prefer a call.
              </p>
              {errorFor("phone")}
            </div>

            <fieldset className={styles.fieldset}>
              <legend id="wh-method-label">Preferred contact method</legend>
              <div
                className={styles.radios}
                role="radiogroup"
                aria-labelledby="wh-method-label"
                aria-required="true"
                aria-invalid={invalid("method")}
                aria-describedby={describe("method")}
              >
                {[
                  { value: "email", label: "Email" },
                  { value: "phone", label: "Phone" },
                ].map((option) => (
                  <label key={option.value} className={styles.radio}>
                    <input
                      type="radio"
                      name="method"
                      value={option.value}
                      checked={fields.method === option.value}
                      onChange={() => set("method", option.value)}
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
              {errorFor("method")}
            </fieldset>
          </div>

          <div className={styles.field}>
            <label htmlFor="wh-home">Which home?</label>
            <select
              id="wh-home"
              name="home"
              value={home}
              onChange={(e) => set("home", e.target.value)}
              aria-invalid={invalid("home")}
              aria-describedby={describe("home")}
              required
            >
              <option value="">Select a home</option>
              {LISTINGS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.address}, {l.neighbourhood}
                </option>
              ))}
              <option value="general">Not sure yet: general enquiry</option>
            </select>
            {errorFor("home")}
          </div>

          <div className={styles.field}>
            <label htmlFor="wh-message">Message</label>
            <textarea
              id="wh-message"
              name="message"
              rows={5}
              value={fields.message}
              onChange={(e) => set("message", e.target.value)}
              aria-invalid={invalid("message")}
              aria-describedby={describe("message", "wh-message-hint")}
              required
            />
            <p id="wh-message-hint" className={styles.hint}>
              Dates that suit you, and anything you would like to see. <span className={styles.figure}>{fields.message.length}</span>/800
            </p>
            {errorFor("message")}
          </div>

          <div className={styles.formEnd}>
            <button type="submit" className={styles.btnDark}>
              Send enquiry
            </button>
            {errorCount > 0 && (
              <p className={styles.errorSummary} role="alert">
                {errorCount === 1 ? "1 answer needs" : `${errorCount} answers need`} correcting before this can be sent.
              </p>
            )}
          </div>

          <div ref={statusRef} className={styles.status} role="status" aria-live="polite" tabIndex={-1} data-shown={done !== null}>
            {done !== null && (
              <>
                <p className={styles.statusTitle}>This is a concept demo. Nothing was sent.</p>
                <p>
                  Your answers passed every check for {done}, but Westhaven Estates is a fictional brokerage: no
                  enquiry left this page and nobody will be in touch.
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

export default function WesthavenDemo() {
  const [home, setHome] = useState("");

  function enquireAbout(id: string) {
    setHome(id);
    const name = document.getElementById("wh-name");
    document.getElementById("wh-enquire")?.scrollIntoView({ block: "start" });
    name?.focus({ preventScroll: true });
  }

  return (
    <div className={styles.root} id="wh-top">
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a className={styles.brand} href="#wh-top" aria-label="Westhaven Estates, back to top">
            <Mark className={styles.mark} />
            <span className={styles.brandName}>
              Westhaven<span className={styles.brandRest}> Estates</span>
            </span>
          </a>
          <nav aria-label="Westhaven Estates">
            <ul className={styles.nav}>
              <li>
                <a href="#wh-homes">Homes</a>
              </li>
              <li className={styles.navWide}>
                <a href="#wh-hour">The hour</a>
              </li>
              <li className={styles.navWide}>
                <a href="#wh-viewings">Viewings</a>
              </li>
              <li>
                <a href="#wh-enquire" className={styles.navCta}>
                  Enquire
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <section className={styles.hero} aria-labelledby="wh-hero-title">
        <div className={`${styles.wrap} ${styles.heroTop}`}>
          <h1 id="wh-hero-title" className={styles.h1}>
            Hillside homes, shown in the last light of the day.
          </h1>
          <div className={styles.heroAside}>
            <p>
              A small brokerage for houses on the ridges above the lake. We photograph and show every home at the same
              hour, so you can compare the architecture and not the weather.
            </p>
            <a className={styles.textLink} href="#wh-homes">
              Browse the six homes <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
        <figure className={styles.heroFigure}>
          <SiteImage id="westhaven-01" priority sizes="100vw" className={styles.heroImg} />
          <figcaption className={styles.heroCaption}>
            <span>Marlowe Ridge, looking west</span>
            <span>Representative photography</span>
          </figcaption>
        </figure>
      </section>

      <Listings onEnquire={enquireAbout} />

      <section id="wh-hour" className={styles.hour} aria-labelledby="wh-hour-title">
        <div className={`${styles.wrap} ${styles.hourGrid}`}>
          <div className={styles.hourText}>
            <p className={styles.kicker}>The hour</p>
            <h2 id="wh-hour-title" className={styles.h2Large}>
              Every home at the same hour.
            </h2>
            <p className={styles.lede}>
              Exteriors, interiors and aerials are all made in the final light before sunset. Stone warms, glass turns
              transparent and the valley comes into the room. Very different houses begin to read as one portfolio.
            </p>
          </div>
          <div className={styles.hourA}>
            <SiteImage id="westhaven-02" sizes="(max-width: 900px) 100vw, 34vw" className={`${styles.hourImg} ${styles.cropRight}`} />
          </div>
          <div className={styles.hourB}>
            <SiteImage id="westhaven-03" sizes="(max-width: 900px) 100vw, 50vw" className={styles.hourImg} />
          </div>
        </div>
      </section>

      <section id="wh-viewings" className={styles.viewings} aria-labelledby="wh-viewings-title">
        <div className={styles.viewingsPhoto}>
          <SiteImage id="westhaven-04" sizes="(max-width: 1023px) 100vw, 50vw" className={styles.viewingsImg} />
        </div>
        <div className={styles.viewingsBody}>
          <p className={styles.kickerLight}>Viewings</p>
          <h2 id="wh-viewings-title" className={styles.h2}>
            How a viewing works
          </h2>
          <ol className={styles.steps}>
            <li>
              <h3>Tell us what you are looking for</h3>
              <p>Send an enquiry about one home or several. An agent replies with the full particulars and floor plans.</p>
            </li>
            <li>
              <h3>Visit at golden hour</h3>
              <p>Private appointments begin ninety minutes before sunset. You see the house as it was photographed.</p>
            </li>
            <li>
              <h3>Take your time</h3>
              <p>Come back in the morning, bring your architect, walk the boundary. There is no open house and no queue.</p>
            </li>
          </ol>
          <a className={styles.btnLight} href="#wh-enquire">
            Arrange a viewing
          </a>
        </div>
      </section>

      <Enquiry home={home} onHomeChange={setHome} />

      <footer className={styles.footer}>
        <div className={`${styles.wrap} ${styles.footerGrid}`}>
          <p className={styles.footerBrand}>
            <Mark className={styles.mark} />
            Westhaven Estates
          </p>
          <nav aria-label="Footer">
            <ul className={styles.footerNav}>
              <li>
                <a href="#wh-homes">Homes</a>
              </li>
              <li>
                <a href="#wh-hour">The hour</a>
              </li>
              <li>
                <a href="#wh-viewings">Viewings</a>
              </li>
              <li>
                <a href="#wh-enquire">Enquire</a>
              </li>
            </ul>
          </nav>
          <p className={styles.footerNote}>
            Westhaven Estates is a concept brand. The homes, addresses, prices and specifications shown here are sample
            content, the photography is representative, and no property on this page is for sale.
          </p>
        </div>
      </footer>
    </div>
  );
}
