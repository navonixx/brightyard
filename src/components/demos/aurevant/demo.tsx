"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import {
  CRAFT,
  DIALS,
  FAMILIES,
  FINISHES,
  REFERENCES,
  STRAPS,
  type DialTone,
  type Family,
  type Finish,
  type Strap,
} from "./data";
import { CraftIcon, Monogram, Watch } from "./watch";
import styles from "./demo.module.css";

const NAV = [
  { href: "#collection", label: "Collection" },
  { href: "#reference", label: "Reference" },
  { href: "#craft", label: "Craft" },
  { href: "#enquire", label: "Enquire" },
];

const familyLabel = (f: Family) => FAMILIES.find((x) => x.id === f)?.label ?? f;

type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function EnquiryForm({ reference }: { reference: string }) {
  const uid = useId();
  const [values, setValues] = useState<Record<Field, string>>({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const fid = (f: string) => `${uid}-${f}`;

  const set = (field: Field, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    setDone(false);
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Errors = {};
    if (values.name.trim().length < 2) next.name = "Please enter your name.";
    if (!values.email.trim()) next.email = "Please enter your email address.";
    else if (!EMAIL_RE.test(values.email.trim()))
      next.email = "Please enter an email in the format name@example.com.";
    if (values.message.trim().length < 10)
      next.message = "Please write a short message (at least 10 characters).";
    setErrors(next);
    const first = (["name", "email", "message"] as const).find((f) => next[f]);
    if (first) {
      setDone(false);
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setDone(true);
  };

  const error = (f: Field) =>
    errors[f] ? (
      <p className={styles.fieldError} id={fid(`${f}-err`)}>
        {errors[f]}
      </p>
    ) : null;

  return (
    <form
      className={styles.form}
      onSubmit={onSubmit}
      noValidate
      ref={formRef}
      aria-labelledby="enquire-title"
    >
      <div className={styles.field}>
        <label htmlFor={fid("reference")}>Reference</label>
        <input
          id={fid("reference")}
          name="reference"
          type="text"
          readOnly
          value={reference}
          aria-describedby={fid("reference-hint")}
        />
        <p className={styles.hint} id={fid("reference-hint")}>
          Filled in from your current selection.{" "}
          <a href="#reference">Change it above</a>.
        </p>
      </div>
      <div className={styles.fieldRow}>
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
          {error("name")}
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
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? fid("email-err") : undefined}
          />
          {error("email")}
        </div>
      </div>
      <div className={styles.field}>
        <label htmlFor={fid("message")}>Message</label>
        <textarea
          id={fid("message")}
          name="message"
          rows={4}
          required
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? fid("message-err") : undefined}
        />
        {error("message")}
      </div>
      <button type="submit" className={styles.submit}>
        Enquire about this reference
      </button>
      <div role="status" aria-live="polite" className={styles.formStatus}>
        {done ? (
          <p>
            <strong>This is a concept demo — nothing was sent.</strong>
            Your enquiry passed validation and stayed in this browser tab.
            AUREVANT is a fictional watch house.
          </p>
        ) : null}
      </div>
    </form>
  );
}

export default function AurevantDemo() {
  const [family, setFamily] = useState<Family | "all">("all");
  const [selectedId, setSelectedId] = useState(REFERENCES[0].id);
  const [finish, setFinish] = useState<Finish>(REFERENCES[0].defaults.finish);
  const [dial, setDial] = useState<DialTone>(REFERENCES[0].defaults.dial);
  const [strap, setStrap] = useState<Strap>(REFERENCES[0].defaults.strap);
  const detailTitle = useRef<HTMLHeadingElement>(null);

  const hero = REFERENCES[0];
  const shown = REFERENCES.filter(
    (r) => family === "all" || r.family === family,
  );
  const current = REFERENCES.find((r) => r.id === selectedId) ?? REFERENCES[0];
  const finishLabel = FINISHES.find((f) => f.id === finish)?.label ?? finish;
  const dialLabel = DIALS.find((d) => d.id === dial)?.label ?? dial;
  const strapInfo = STRAPS.find((s) => s.id === strap) ?? STRAPS[0];
  const summary = `${finishLabel} case, ${dialLabel.toLowerCase()} dial, ${strapInfo.label.toLowerCase()}`;
  const enquiryRef = `${current.ref} ${current.name} — ${summary}`;

  const select = (id: string) => {
    const next = REFERENCES.find((r) => r.id === id);
    if (!next) return;
    setSelectedId(id);
    setFinish(next.defaults.finish);
    setDial(next.defaults.dial);
    setStrap(next.defaults.strap);
    document.getElementById("reference")?.scrollIntoView();
    detailTitle.current?.focus({ preventScroll: true });
  };

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <a
          href="#top"
          className={styles.wordmark}
          aria-label="AUREVANT, back to top"
        >
          <Monogram className={styles.wordmarkMark} />
          <span>Aurevant</span>
        </a>
      </header>
      <nav className={styles.nav} aria-label="AUREVANT sections">
        {NAV.map((n) => (
          <a key={n.href} href={n.href}>
            {n.label}
          </a>
        ))}
      </nav>

      {/* ── Hero ── */}
      <section className={styles.hero} id="top" aria-labelledby="aurevant-h1">
        <p className={styles.eyebrow}>The collection</p>
        <div className={styles.heroStage}>
          <span className={styles.light} aria-hidden="true" />
          <Watch
            className={styles.heroWatch}
            family={hero.family}
            finish={hero.defaults.finish}
            dial={hero.defaults.dial}
            strap={hero.defaults.strap}
            indices={hero.indices}
            date={hero.date}
            animated
            label={`Illustration of the ${hero.name}: a yellow gold case, onyx dial and onyx calfskin strap, hands at ten past ten`}
          />
          <span className={styles.reflection} aria-hidden="true" />
        </div>
        <h1 id="aurevant-h1" className={styles.h1}>
          Black dials. <span>Gold cases.</span> Nothing else.
        </h1>
        <span className={styles.rule} aria-hidden="true" />
        <p className={styles.heroLine}>Five references. One light on each.</p>
        <a href="#collection" className={styles.textLink}>
          View the collection
        </a>
      </section>

      {/* ── Collection ── */}
      <section
        className={styles.section}
        id="collection"
        aria-labelledby="collection-title"
      >
        <p className={styles.eyebrow}>I</p>
        <h2 id="collection-title" className={styles.h2}>
          The collection
        </h2>
        <p className={styles.lead}>
          Browse by model. Select a reference to see it in detail.
        </p>

        <div
          className={styles.filters}
          role="group"
          aria-label="Filter by model"
        >
          <button
            type="button"
            className={styles.filter}
            aria-pressed={family === "all"}
            onClick={() => setFamily("all")}
          >
            All
          </button>
          {FAMILIES.map((f) => (
            <button
              key={f.id}
              type="button"
              className={styles.filter}
              aria-pressed={family === f.id}
              onClick={() => setFamily(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <p className={styles.count} role="status" aria-live="polite">
          {shown.length} {shown.length === 1 ? "reference" : "references"}
          {family === "all" ? "" : ` · ${familyLabel(family)}`}
        </p>

        <ul className={styles.refs} data-count={shown.length}>
          {shown.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                className={styles.refCard}
                aria-pressed={r.id === current.id}
                onClick={() => select(r.id)}
              >
                <span className={styles.refStage}>
                  <Watch
                    className={styles.refWatch}
                    family={r.family}
                    finish={r.id === current.id ? finish : r.defaults.finish}
                    dial={r.id === current.id ? dial : r.defaults.dial}
                    strap={r.id === current.id ? strap : r.defaults.strap}
                    indices={r.indices}
                    date={r.date}
                  />
                </span>
                <span className={styles.refFamily}>
                  {familyLabel(r.family)}
                </span>
                <span className={styles.refName}>{r.name}</span>
                <span className={styles.refNo}>
                  {r.ref}
                  <span className={styles.srOnly}>
                    {r.id === current.id ? ", selected" : ""}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Reference detail ── */}
      <section
        className={styles.detail}
        id="reference"
        aria-labelledby="reference-title"
      >
        <p className={styles.eyebrow}>
          II · {familyLabel(current.family)} · {current.ref}
        </p>
        <h2
          id="reference-title"
          className={styles.detailName}
          tabIndex={-1}
          ref={detailTitle}
        >
          {current.name}
        </h2>
        <p className={styles.detailLine}>{current.line}</p>

        <div className={styles.detailGrid}>
          <div className={styles.stage}>
            <span className={styles.light} aria-hidden="true" />
            <Watch
              className={styles.stageWatch}
              family={current.family}
              finish={finish}
              dial={dial}
              strap={strap}
              indices={current.indices}
              date={current.date}
              animated
              label={`Illustration of the ${current.name}: ${summary}`}
            />
            <p className={styles.stageCaption} aria-live="polite">
              {finishLabel} · {dialLabel} · {strapInfo.label}
            </p>
          </div>

          <div className={styles.options}>
            <div
              className={styles.option}
              role="group"
              aria-labelledby="opt-finish"
            >
              <p className={styles.optionLabel} id="opt-finish">
                Case <span>{finishLabel}</span>
              </p>
              <div className={styles.swatches}>
                {FINISHES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={styles.swatch}
                    aria-pressed={finish === f.id}
                    aria-label={f.label}
                    onClick={() => setFinish(f.id)}
                  >
                    <span
                      style={{
                        background: `linear-gradient(135deg, ${f.chip[0]}, ${f.chip[1]} 45%, ${f.chip[2]})`,
                      }}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
            <div
              className={styles.option}
              role="group"
              aria-labelledby="opt-dial"
            >
              <p className={styles.optionLabel} id="opt-dial">
                Dial <span>{dialLabel}</span>
              </p>
              <div className={styles.swatches}>
                {DIALS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className={styles.swatch}
                    aria-pressed={dial === d.id}
                    aria-label={d.label}
                    onClick={() => setDial(d.id)}
                  >
                    <span
                      style={{
                        background: `radial-gradient(circle at 35% 30%, ${d.chip[0]}, ${d.chip[1]} 75%)`,
                      }}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
            <div
              className={styles.option}
              role="group"
              aria-labelledby="opt-strap"
            >
              <p className={styles.optionLabel} id="opt-strap">
                Strap <span>{strapInfo.label}</span>
              </p>
              <div className={styles.strapList}>
                {STRAPS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={styles.strapBtn}
                    aria-pressed={strap === s.id}
                    onClick={() => setStrap(s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <p className={styles.optionNote}>{strapInfo.note}</p>
            </div>
          </div>

          <div className={styles.specs}>
            <p className={styles.story}>{current.story}</p>
            <dl className={styles.specList}>
              {current.specs.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
              <div>
                <dt>Price</dt>
                <dd>On request</dd>
              </div>
            </dl>
            <a href="#enquire" className={styles.textLink}>
              Enquire about this reference
            </a>
          </div>
        </div>
      </section>

      {/* ── Craft ── */}
      <section
        className={styles.section}
        id="craft"
        aria-labelledby="craft-title"
      >
        <p className={styles.eyebrow}>III</p>
        <h2 id="craft-title" className={styles.h2}>
          How it is made
        </h2>
        <p className={styles.lead}>
          Four stages, each finished before the next begins.
        </p>
        <ol className={styles.craft}>
          {CRAFT.map((step) => (
            <li key={step.id} className={styles.step}>
              <CraftIcon kind={step.id} className={styles.stepIcon} />
              <span className={styles.stepNo} aria-hidden="true">
                {step.numeral}
              </span>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepText}>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Enquire ── */}
      <section
        className={styles.enquire}
        id="enquire"
        aria-labelledby="enquire-title"
      >
        <p className={styles.eyebrow}>IV</p>
        <h2 id="enquire-title" className={styles.h2}>
          Enquire
        </h2>
        <p className={styles.lead}>
          Every reference is offered by private enquiry. Tell us which one you
          have in mind.
        </p>
        <EnquiryForm reference={enquiryRef} />
      </section>

      <footer className={styles.footer}>
        <Monogram className={styles.footerMark} />
        <p className={styles.footerWord}>Aurevant</p>
        <span className={styles.rule} aria-hidden="true" />
        <address className={styles.footerMeta}>
          <span>The Salon · 12 Lantern Row, Sample City</span>
          <span>By appointment · (212) 555-0162</span>
          <span>salon@aurevant.example.com</span>
        </address>
        <nav className={styles.footerNav} aria-label="Footer">
          {NAV.map((n) => (
            <a key={n.href} href={n.href}>
              {n.label}
            </a>
          ))}
        </nav>
        <p className={styles.footerNote}>
          AUREVANT is a concept brand. The references, specifications and
          contact details on this page are sample content, and the watches are
          illustrations drawn in code.
        </p>
      </footer>
    </div>
  );
}
