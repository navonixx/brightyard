"use client";

import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { SiteImage } from "@/components/ui/site-image";
import {
  BOX_ITEMS,
  BUNDLES,
  FINISHES,
  NAV_LINKS,
  PRODUCT,
  SPEC_TABS,
  type BundleId,
  type FinishId,
  type SpecTabId,
} from "./data";
import styles from "./demo.module.css";

type DialogMode = "reserve" | "notify";
type FormStatus = "idle" | "invalid" | "done";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const money = (n: number) => `$${n.toLocaleString("en-US")}`;

function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 28" aria-hidden="true" focusable="false">
      <path d="M16 1 31 27h-7.2L16 13.2 12.6 19H19l3 5.2H2.6L16 1Z" fill="currentColor" />
    </svg>
  );
}

/** Line drawing of the headphone. Only the trim paths take the selected finish colour. */
function Drawing({ trim, finishName }: { trim: string; finishName: string }) {
  return (
    <svg
      className={styles.drawing}
      viewBox="0 0 640 400"
      role="img"
      aria-label={`Line drawing of AXENT One, front and side view, with ${finishName} trim`}
    >
      <g className={styles.drawGrid}>
        <path d="M20 356h600M20 40h600" />
        <path d="M170 24v348M470 24v348" strokeDasharray="2 6" />
      </g>

      {/* Front view */}
      <g className={styles.drawBody}>
        <path d="M64 232C64 60 276 60 276 232" />
        <path d="M84 232C84 88 256 88 256 232" />
        <path d="M118 96c32-22 72-22 104 0" strokeWidth="5" />
        <rect x="40" y="214" width="52" height="124" rx="24" />
        <rect x="248" y="214" width="52" height="124" rx="24" />
        <rect x="92" y="226" width="20" height="100" rx="10" />
        <rect x="228" y="226" width="20" height="100" rx="10" />
        <path d="M64 232v-18M276 232v-18M84 232v-14M256 232v-14" />
      </g>
      <g stroke={trim} className={styles.drawTrim}>
        <path d="M58 200h32M250 200h32" />
        <path d="M48 246v60M292 246v60" />
      </g>

      {/* Side view */}
      <g className={styles.drawBody}>
        <circle cx="470" cy="262" r="92" />
        <circle cx="470" cy="262" r="78" strokeDasharray="1 5" />
        <path d="M452 172V112c0-34 12-62 34-78" />
        <path d="M488 172V116c0-28 8-52 24-66" />
        <path d="M446 172h48" />
      </g>
      <g stroke={trim} className={styles.drawTrim}>
        <circle cx="470" cy="262" r="56" fill="none" />
        <path d="M446 150h48" />
      </g>
      <path d="m470 240 20 36h-9.6L470 257l-4.6 8h8.6l4 7.2h-26L470 240Z" fill={trim} />

      {/* Dimensions */}
      <g className={styles.drawDim}>
        <path d="M40 372h260M40 366v12M300 366v12" />
        <path d="M586 170v184M580 170h12M580 354h12" />
        <text x="170" y="392" textAnchor="middle">
          168 mm
        </text>
        <text x="600" y="266" textAnchor="start">
          96
        </text>
        <text x="40" y="32">
          FRONT
        </text>
        <text x="378" y="32">
          SIDE
        </text>
      </g>
    </svg>
  );
}

export default function Demo() {
  const uid = useId();
  const [finishId, setFinishId] = useState<FinishId>("signal");
  const [bundleId, setBundleId] = useState<BundleId>("solo");
  const [tabId, setTabId] = useState<SpecTabId>("sound");
  const [mode, setMode] = useState<DialogMode>("reserve");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");

  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const tabRefs = useRef<Partial<Record<SpecTabId, HTMLButtonElement | null>>>({});

  const finish = FINISHES.find((f) => f.id === finishId) ?? FINISHES[0];
  const bundle = BUNDLES.find((b) => b.id === bundleId) ?? BUNDLES[0];
  const tab = SPEC_TABS.find((t) => t.id === tabId) ?? SPEC_TABS[0];
  const total = PRODUCT.basePrice + finish.surcharge + bundle.add;
  const sku = `${PRODUCT.skuRoot}-${finish.sku}-${bundle.sku}`;
  const included = BOX_ITEMS.filter((item) => item.bundles.includes(bundle.id));
  const summaryLine = `${PRODUCT.name}, ${finish.name} trim, ${bundle.name.toLowerCase()}: ${money(total)}`;

  function openDialog(next: DialogMode, opener: HTMLElement) {
    openerRef.current = opener;
    setMode(next);
    setStatus("idle");
    setError("");
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (value === "") {
      setError("Enter your email address.");
      setStatus("invalid");
      emailRef.current?.focus();
      return;
    }
    if (!EMAIL_RE.test(value)) {
      setError("Enter an email address in the format name@example.com.");
      setStatus("invalid");
      emailRef.current?.focus();
      return;
    }
    setError("");
    setStatus("done");
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    const index = SPEC_TABS.findIndex((t) => t.id === tabId);
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % SPEC_TABS.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + SPEC_TABS.length) % SPEC_TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = SPEC_TABS.length - 1;
    else return;
    event.preventDefault();
    const target = SPEC_TABS[next];
    setTabId(target.id);
    tabRefs.current[target.id]?.focus();
  }

  const errorId = `${uid}-email-error`;
  const hintId = `${uid}-email-hint`;

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <a className={styles.brand} href="#top" aria-label="AXENT Audio, back to top">
          <Mark className={styles.brandMark} />
          <span>AXENT</span>
        </a>
        <nav className={styles.nav} aria-label="AXENT One sections">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className={styles.headerCta}
          onClick={(e) => openDialog("reserve", e.currentTarget)}
        >
          Reserve
        </button>
      </header>

      {/* Hero */}
      <section className={styles.hero} id="top" aria-labelledby={`${uid}-h1`}>
        <SiteImage id="axent-01" sizes="100vw" priority className={styles.heroImg} />
        <div className={styles.heroShade} aria-hidden="true" />
        <div className={styles.heroCopy}>
          <p className={styles.label}>
            <span className={styles.dot} aria-hidden="true" />
            Closed-back studio headphones
          </p>
          <h1 id={`${uid}-h1`} className={styles.h1}>
            AXENT <span>One</span>
          </h1>
          <p className={styles.heroLine}>
            Matte black, tuned flat, lit by one colour. A single pair for the session and the walk home.
          </p>
          <div className={styles.heroActions}>
            <a className={styles.btnPrimary} href="#configure">
              Configure yours
            </a>
            <button
              type="button"
              className={styles.btnGhost}
              onClick={(e) => openDialog("notify", e.currentTarget)}
            >
              Notify me
            </button>
          </div>
        </div>
        <dl className={styles.heroFigures}>
          <div>
            <dt>Driver</dt>
            <dd>
              40<small>mm</small>
            </dd>
          </div>
          <div>
            <dt>Playback</dt>
            <dd>
              60<small>h</small>
            </dd>
          </div>
          <div>
            <dt>Weight</dt>
            <dd>
              268<small>g</small>
            </dd>
          </div>
          <div>
            <dt>From</dt>
            <dd>
              <small>$</small>
              {PRODUCT.basePrice}
            </dd>
          </div>
        </dl>
      </section>

      {/* Configurator */}
      <section className={styles.configure} id="configure" aria-labelledby={`${uid}-conf`}>
        <div className={styles.sectionHead}>
          <p className={styles.index}>01 / Configure</p>
          <h2 id={`${uid}-conf`} className={styles.h2}>
            One body. Three trims. Three ways to ship it.
          </h2>
        </div>

        <div className={styles.confGrid}>
          <figure className={styles.stage}>
            <Drawing trim={finish.trim} finishName={finish.name} />
            <figcaption>
              <span>Technical drawing — trim shown in {finish.name}</span>
              <span>Photography on this page shows the Signal finish only.</span>
            </figcaption>
          </figure>

          <div className={styles.options}>
            <fieldset className={styles.fieldset}>
              <legend>
                <span className={styles.step}>A</span> Trim finish
              </legend>
              <div className={styles.finishRow}>
                {FINISHES.map((f) => (
                  <label key={f.id} className={styles.finish}>
                    <input
                      type="radio"
                      name={`${uid}-finish`}
                      value={f.id}
                      checked={finishId === f.id}
                      onChange={() => setFinishId(f.id)}
                    />
                    <span className={styles.finishCard}>
                      <span className={styles.swatch} style={{ backgroundColor: f.trim }} aria-hidden="true" />
                      <span className={styles.finishName}>{f.name}</span>
                      <span className={styles.finishPrice}>
                        {f.surcharge === 0 ? "Included" : `+ ${money(f.surcharge)}`}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
              <p className={styles.optionNote}>{finish.note}</p>
            </fieldset>

            <fieldset className={styles.fieldset}>
              <legend>
                <span className={styles.step}>B</span> Bundle
              </legend>
              <div className={styles.bundleList}>
                {BUNDLES.map((b) => (
                  <label key={b.id} className={styles.bundle}>
                    <input
                      type="radio"
                      name={`${uid}-bundle`}
                      value={b.id}
                      checked={bundleId === b.id}
                      onChange={() => setBundleId(b.id)}
                    />
                    <span className={styles.bundleCard}>
                      <span className={styles.radioMark} aria-hidden="true" />
                      <span className={styles.bundleText}>
                        <span className={styles.bundleName}>{b.name}</span>
                        <span className={styles.bundleBlurb}>{b.blurb}</span>
                      </span>
                      <span className={styles.bundlePrice}>{b.add === 0 ? "—" : `+ ${money(b.add)}`}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className={styles.summary}>
              <h3 className={styles.summaryTitle}>Your configuration</h3>
              <dl className={styles.summaryList}>
                <div>
                  <dt>{PRODUCT.name}</dt>
                  <dd>{money(PRODUCT.basePrice)}</dd>
                </div>
                <div>
                  <dt>{finish.name} trim</dt>
                  <dd>{finish.surcharge === 0 ? "Included" : `+ ${money(finish.surcharge)}`}</dd>
                </div>
                <div>
                  <dt>{bundle.name}</dt>
                  <dd>{bundle.add === 0 ? "Included" : `+ ${money(bundle.add)}`}</dd>
                </div>
              </dl>
              <div className={styles.totalRow}>
                <div>
                  <p className={styles.smallLabel}>Sample price</p>
                  <p className={styles.sku}>SKU {sku}</p>
                </div>
                <p className={styles.total}>{money(total)}</p>
              </div>
              <button
                type="button"
                className={styles.btnPrimaryWide}
                onClick={(e) => openDialog("reserve", e.currentTarget)}
              >
                Reserve this configuration
              </button>
              <p className={styles.srOnly} aria-live="polite" aria-atomic="true">
                {summaryLine}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Specifications */}
      <section className={styles.specs} id="specs" aria-labelledby={`${uid}-specs`}>
        <div className={styles.sectionHead}>
          <p className={styles.index}>02 / Specifications</p>
          <h2 id={`${uid}-specs`} className={styles.h2}>
            The numbers, set large.
          </h2>
        </div>

        <div className={styles.tablist} role="tablist" aria-label="Specification sections">
          {SPEC_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`${uid}-tab-${t.id}`}
              aria-selected={t.id === tabId}
              aria-controls={`${uid}-panel-${t.id}`}
              tabIndex={t.id === tabId ? 0 : -1}
              className={styles.tab}
              ref={(node) => {
                tabRefs.current[t.id] = node;
              }}
              onClick={() => setTabId(t.id)}
              onKeyDown={onTabKey}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div
          key={tab.id}
          className={styles.panel}
          role="tabpanel"
          id={`${uid}-panel-${tab.id}`}
          aria-labelledby={`${uid}-tab-${tab.id}`}
          tabIndex={0}
        >
          <p className={styles.panelLead}>{tab.lead}</p>
          <ul className={styles.figures}>
            {tab.figures.map((f) => (
              <li key={f.label}>
                <p className={styles.figure}>
                  {f.value}
                  <span>{f.unit}</span>
                </p>
                <p className={styles.figureLabel}>{f.label}</p>
              </li>
            ))}
          </ul>
          <dl className={styles.specRows}>
            {tab.rows.map((row) => (
              <div key={row.label}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Cinematic band */}
      <section className={styles.band} aria-labelledby={`${uid}-band`}>
        <SiteImage id="axent-03" sizes="100vw" className={styles.bandImg} />
        <div className={styles.bandShade} aria-hidden="true" />
        <div className={styles.bandCopy}>
          <p className={styles.index}>03 / After hours</p>
          <h2 id={`${uid}-band`} className={styles.bandTitle}>
            The darkest thing in the room.
          </h2>
          <p>
            No gloss, no chrome, no status light you can see from across the desk. One orange line tells you which
            side is right.
          </p>
        </div>
      </section>

      {/* In the box */}
      <section className={styles.box} id="in-the-box" aria-labelledby={`${uid}-box`}>
        <div className={styles.boxMedia}>
          <SiteImage id="axent-02" sizes="(max-width: 900px) 100vw, 50vw" className={styles.cover} />
        </div>
        <div className={styles.boxCopy}>
          <p className={styles.index}>04 / What&rsquo;s in the box</p>
          <h2 id={`${uid}-box`} className={styles.h2}>
            {included.length} things, nothing loose.
          </h2>
          <p className={styles.boxLead}>
            Showing the contents for <strong>{bundle.name.toLowerCase()}</strong>. Change the bundle to see the list
            update.
          </p>
          <div className={styles.chips} role="group" aria-label="Bundle shown in the box list">
            {BUNDLES.map((b) => (
              <button
                key={b.id}
                type="button"
                className={styles.chip}
                aria-pressed={b.id === bundleId}
                onClick={() => setBundleId(b.id)}
              >
                {b.name}
              </button>
            ))}
          </div>
          <ol className={styles.boxList}>
            {BOX_ITEMS.map((item) => {
              const isIn = item.bundles.includes(bundle.id);
              return (
                <li key={item.id} className={isIn ? styles.boxItem : styles.boxItemOut}>
                  <span className={styles.boxName}>{item.name}</span>
                  <span className={styles.boxDetail}>{isIn ? item.detail : "Not in this bundle"}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Bundle comparison */}
      <section className={styles.compare} id="bundles" aria-labelledby={`${uid}-cmp`}>
        <div className={styles.sectionHead}>
          <p className={styles.index}>05 / Bundles compared</p>
          <h2 id={`${uid}-cmp`} className={styles.h2}>
            Same headphones. Pick how much desk you want with them.
          </h2>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption className={styles.srOnly}>
              Contents and sample price of each AXENT One bundle, in {finish.name} trim
            </caption>
            <thead>
              <tr>
                <td />
                {BUNDLES.map((b) => (
                  <th key={b.id} scope="col" className={b.id === bundleId ? styles.colOn : undefined}>
                    <span className={styles.thLong}>{b.name}</span>
                    <span className={styles.thShort} aria-hidden="true">
                      {b.short}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BOX_ITEMS.map((item) => (
                <tr key={item.id}>
                  <th scope="row">{item.name}</th>
                  {BUNDLES.map((b) => {
                    const yes = item.bundles.includes(b.id);
                    return (
                      <td key={b.id} className={b.id === bundleId ? styles.colOn : undefined}>
                        <span className={yes ? styles.yes : styles.no} aria-hidden="true" />
                        <span className={styles.srOnly}>{yes ? "Included" : "Not included"}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr className={styles.priceRow}>
                <th scope="row">Sample price</th>
                {BUNDLES.map((b) => (
                  <td key={b.id} className={b.id === bundleId ? styles.colOn : undefined}>
                    {money(PRODUCT.basePrice + finish.surcharge + b.add)}
                  </td>
                ))}
              </tr>
              <tr className={styles.pickRow}>
                <th scope="row">
                  <span className={styles.srOnly}>Choose a bundle</span>
                </th>
                {BUNDLES.map((b) => (
                  <td key={b.id} className={b.id === bundleId ? styles.colOn : undefined}>
                    <button
                      type="button"
                      className={styles.pick}
                      aria-pressed={b.id === bundleId}
                      aria-label={`${b.id === bundleId ? "Selected" : "Select"}: ${b.name}`}
                      onClick={() => setBundleId(b.id)}
                    >
                      <span className={styles.pickLong}>{b.id === bundleId ? "Selected" : "Select"}</span>
                      <span className={styles.pickShort}>{b.id === bundleId ? "Picked" : "Pick"}</span>
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Detail pair */}
      <section className={styles.details} aria-labelledby={`${uid}-det`}>
        <h2 id={`${uid}-det`} className={styles.srOnly}>
          Details
        </h2>
        <figure className={styles.detailLarge}>
          <SiteImage id="axent-04" sizes="(max-width: 900px) 100vw, 60vw" className={styles.cover} />
          <figcaption>
            <span className={styles.figNo}>Fig. 1</span> Knurled cup edge, 0.4 mm pitch
          </figcaption>
        </figure>
        <figure className={styles.detailSmall}>
          <SiteImage id="axent-05" sizes="(max-width: 900px) 100vw, 40vw" className={styles.cover} />
          <figcaption>
            <span className={styles.figNo}>Fig. 2</span> Folds flat beside a notebook
          </figcaption>
        </figure>
      </section>

      {/* Closing call to action */}
      <section className={styles.closing} id="reserve" aria-labelledby={`${uid}-res`}>
        <p className={styles.index}>06 / Reserve</p>
        <h2 id={`${uid}-res`} className={styles.closingTitle}>
          {PRODUCT.name}
          <span>
            {finish.name} · {bundle.name}
          </span>
        </h2>
        <p className={styles.closingPrice}>{money(total)}</p>
        <div className={styles.heroActions}>
          <button
            type="button"
            className={styles.btnPrimary}
            onClick={(e) => openDialog("reserve", e.currentTarget)}
          >
            Reserve
          </button>
          <button type="button" className={styles.btnGhost} onClick={(e) => openDialog("notify", e.currentTarget)}>
            Notify me
          </button>
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footBrand}>
          <Mark className={styles.brandMark} />
          <span>AXENT Audio</span>
        </div>
        <nav aria-label="Footer">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <p className={styles.footNote}>
          AXENT Audio is a fictional concept brand. Product, specifications and prices are sample content; nothing on
          this page can be bought.
        </p>
      </footer>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={`${uid}-dlg`}
        onClose={() => openerRef.current?.focus()}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeDialog();
        }}
      >
        <div className={styles.dialogInner}>
          <div className={styles.dialogHead}>
            <h2 id={`${uid}-dlg`}>{mode === "reserve" ? "Reserve AXENT One" : "Get notified at launch"}</h2>
            <button type="button" className={styles.close} aria-label="Close dialog" onClick={closeDialog}>
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M5 5l14 14M19 5 5 19" />
              </svg>
            </button>
          </div>
          <p className={styles.dialogConfig}>
            <span className={styles.swatchSm} style={{ backgroundColor: finish.trim }} aria-hidden="true" />
            {finish.name} trim · {bundle.name} · {money(total)}
            <span className={styles.dialogSku}>SKU {sku}</span>
          </p>

          <form className={styles.form} noValidate onSubmit={onSubmit}>
            <label htmlFor={`${uid}-email`}>Email address</label>
            <input
              ref={emailRef}
              id={`${uid}-email`}
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              placeholder="name@example.com"
              required
              value={email}
              aria-invalid={status === "invalid"}
              aria-describedby={status === "invalid" ? `${errorId} ${hintId}` : hintId}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status !== "idle") {
                  setStatus("idle");
                  setError("");
                }
              }}
            />
            {status === "invalid" ? (
              <p id={errorId} className={styles.error}>
                {error}
              </p>
            ) : null}
            <p id={hintId} className={styles.hint}>
              {mode === "reserve"
                ? "A reservation would hold this configuration with no payment."
                : "One email on launch day would be the whole list."}
            </p>
            <button type="submit" className={styles.btnPrimaryWide}>
              {mode === "reserve" ? "Reserve" : "Notify me"}
            </button>
            <div role="status" aria-live="polite" className={styles.statusWrap}>
              {status === "done" ? (
                <p className={styles.status}>
                  This is a concept demo — nothing was sent. Your email address has not left this page, and no
                  reservation exists.
                </p>
              ) : null}
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
}
