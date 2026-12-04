"use client";

import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { SiteImage } from "@/components/ui/site-image";
import {
  BOTANICALS,
  CONCERNS,
  PRODUCTS,
  RITUALS,
  STEPS,
  type ConcernId,
  type Product,
  type StepId,
  type VesselShape,
} from "./data";
import styles from "./demo.module.css";

type BagLine = { productId: string; sizeIndex: number; qty: number };
type Toast = { id: number; text: string };

const MAX_QTY = 9;

function money(value: number): string {
  return `$${value.toFixed(0)}`;
}

function findProduct(id: string): Product {
  return PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];
}

function stepLabel(id: StepId): string {
  return STEPS.find((s) => s.id === id)?.label ?? id;
}

function cx(...names: (string | false | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}

/** A drawn bottle on a stone ledge with one hard cast shadow, used where there is no photograph. */
function Vessel({ shape, dark }: { shape: VesselShape; dark: boolean }) {
  const glass = dark ? styles.vGlassDark : styles.vGlass;
  const parts = (shadow: boolean) => {
    const g = shadow ? undefined : glass;
    const brass = shadow ? undefined : styles.vBrass;
    const cap = shadow ? undefined : styles.vCap;
    switch (shape) {
      case "dropper":
        return (
          <>
            <rect x="70" y="24" width="20" height="36" rx="8" className={cap} />
            <rect x="67" y="56" width="26" height="13" rx="2" className={brass} />
            <path d="M55 82 Q55 68 69 68 H91 Q105 68 105 82 V142 Q105 150 97 150 H63 Q55 150 55 142 Z" className={g} />
          </>
        );
      case "jar":
        return (
          <>
            <rect x="38" y="84" width="84" height="18" rx="3" className={brass} />
            <rect x="41" y="100" width="78" height="50" rx="9" className={g} />
          </>
        );
      case "pump":
        return (
          <>
            <path d="M64 30 H92 Q96 30 96 34 V38 H83 V50 H77 V38 H64 Z" className={cap} />
            <rect x="71" y="50" width="18" height="11" rx="2" className={brass} />
            <rect x="57" y="60" width="46" height="90" rx="8" className={g} />
          </>
        );
      case "bottle":
        return (
          <>
            <rect x="68" y="34" width="24" height="20" rx="3" className={brass} />
            <rect x="73" y="52" width="14" height="12" className={g} />
            <rect x="55" y="62" width="50" height="88" rx="13" className={g} />
          </>
        );
      case "tube":
        return (
          <>
            <path d="M56 36 H104 L98 132 H62 Z" className={g} />
            <rect x="60" y="130" width="40" height="20" rx="3" className={brass} />
          </>
        );
    }
  };
  const label = () => {
    switch (shape) {
      case "dropper":
        return <rect x="64" y="96" width="32" height="34" />;
      case "jar":
        return <rect x="60" y="112" width="40" height="24" />;
      case "pump":
        return <rect x="65" y="86" width="30" height="40" />;
      case "bottle":
        return <rect x="64" y="90" width="32" height="38" />;
      case "tube":
        return <rect x="66" y="62" width="28" height="40" />;
    }
  };
  return (
    <svg className={styles.vessel} viewBox="0 0 200 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <rect x="0" y="150" width="200" height="20" className={styles.vLedge} />
      <g transform="matrix(1 0 -0.55 0.34 82.5 99)" className={styles.vShadow}>
        {parts(true)}
      </g>
      {parts(false)}
      <g className={styles.vLabel}>{label()}</g>
      <g className={styles.vInk}>
        {shape === "tube" ? (
          <>
            <rect x="71" y="72" width="18" height="1.6" />
            <rect x="74" y="78" width="12" height="1.2" />
          </>
        ) : null}
      </g>
    </svg>
  );
}

function Visual({ product, sizes, wide }: { product: Product; sizes: string; wide?: boolean }) {
  return (
    <div className={cx(styles.visual, styles[`tone_${product.tone}`], wide && styles.visualWide)}>
      {product.photo ? (
        <SiteImage id={product.photo} sizes={sizes} alt="" className={styles.visualPhoto} />
      ) : (
        <Vessel shape={product.shape} dark={product.tone === "moss"} />
      )}
    </div>
  );
}

export default function VelmoraDemo() {
  const [step, setStep] = useState<StepId | "all">("all");
  const [concern, setConcern] = useState<ConcernId | "any">("any");
  const [bag, setBag] = useState<BagLine[]>([]);
  const [activeId, setActiveId] = useState<string>(PRODUCTS[0].id);
  const [sizeIndex, setSizeIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [addedInDialog, setAddedInDialog] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [filterNote, setFilterNote] = useState("");
  const [ritual, setRitual] = useState<"morning" | "evening">("morning");

  const detailRef = useRef<HTMLDialogElement>(null);
  const checkoutRef = useRef<HTMLDialogElement>(null);
  const bagHeadingRef = useRef<HTMLHeadingElement>(null);
  const rangeHeadingRef = useRef<HTMLHeadingElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const toastSeq = useRef(0);

  const active = findProduct(activeId);
  const activeSize = active.sizes[sizeIndex] ?? active.sizes[0];

  const visible = PRODUCTS.filter(
    (p) => (step === "all" || p.step === step) && (concern === "any" || p.concerns.includes(concern)),
  );

  const itemCount = bag.reduce((sum, line) => sum + line.qty, 0);
  const subtotal = bag.reduce(
    (sum, line) => sum + findProduct(line.productId).sizes[line.sizeIndex].price * line.qty,
    0,
  );

  function say(text: string) {
    toastSeq.current += 1;
    setToast({ id: toastSeq.current, text });
  }

  function countFor(nextStep: StepId | "all", nextConcern: ConcernId | "any"): number {
    return PRODUCTS.filter(
      (p) =>
        (nextStep === "all" || p.step === nextStep) &&
        (nextConcern === "any" || p.concerns.includes(nextConcern)),
    ).length;
  }

  function applyFilters(nextStep: StepId | "all", nextConcern: ConcernId | "any") {
    setStep(nextStep);
    setConcern(nextConcern);
    const n = countFor(nextStep, nextConcern);
    setFilterNote(n === 0 ? "No formulas match these filters." : `Showing ${n} of ${PRODUCTS.length} formulas.`);
  }

  function addToBag(product: Product, index: number, amount: number) {
    setBag((lines) => {
      const found = lines.find((l) => l.productId === product.id && l.sizeIndex === index);
      if (found) {
        return lines.map((l) => (l === found ? { ...l, qty: Math.min(MAX_QTY, l.qty + amount) } : l));
      }
      return [...lines, { productId: product.id, sizeIndex: index, qty: Math.min(MAX_QTY, amount) }];
    });
    say(`${product.name}, ${product.sizes[index].label}, added to your bag.`);
  }

  function changeQty(line: BagLine, delta: number) {
    const product = findProduct(line.productId);
    const next = Math.min(MAX_QTY, Math.max(1, line.qty + delta));
    if (next === line.qty) return;
    setBag((lines) =>
      lines.map((l) => (l.productId === line.productId && l.sizeIndex === line.sizeIndex ? { ...l, qty: next } : l)),
    );
    say(`${product.name}, ${product.sizes[line.sizeIndex].label}: quantity ${next}.`);
  }

  function removeLine(line: BagLine) {
    const product = findProduct(line.productId);
    setBag((lines) => lines.filter((l) => !(l.productId === line.productId && l.sizeIndex === line.sizeIndex)));
    say(`${product.name}, ${product.sizes[line.sizeIndex].label}, removed from your bag.`);
    bagHeadingRef.current?.focus();
  }

  function openDetail(id: string) {
    setActiveId(id);
    setSizeIndex(0);
    setQty(1);
    setAddedInDialog(false);
    detailRef.current?.showModal();
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  function goToBag() {
    detailRef.current?.close();
    bagHeadingRef.current?.scrollIntoView({ block: "start" });
    bagHeadingRef.current?.focus({ preventScroll: true });
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = ritual === "morning" ? "evening" : "morning";
    setRitual(next);
    tabRefs.current[next]?.focus();
  }

  const activeRitual = RITUALS.find((r) => r.id === ritual) ?? RITUALS[0];

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <a href="#top" className={styles.wordmark} aria-label="VELMORA Skin, back to top">
          VELMORA
        </a>
        <nav className={styles.nav} aria-label="VELMORA">
          <a href="#range">The range</a>
          <a href="#ritual">Ritual</a>
          <a href="#botanicals">Botanicals</a>
        </nav>
        <a href="#bag" className={styles.bagLink}>
          <span>Bag</span>
          <span className={styles.bagCount} aria-hidden="true">
            {itemCount}
          </span>
          <span className={styles.srOnly}>
            {itemCount === 1 ? "1 item" : `${itemCount} items`}
          </span>
        </a>
      </header>

      <section className={styles.hero} id="top" aria-labelledby="vm-hero-title">
        <div className={styles.heroText}>
          <p className={styles.eyebrow}>Botanical skincare · Seven formulas</p>
          <h1 id="vm-hero-title" className={styles.heroTitle}>
            Stone, water and <em>morning light.</em>
          </h1>
          <p className={styles.heroLede}>
            A short range of serums and creams in frosted sage glass. Few enough to know by name, made to be used
            in order, twice a day.
          </p>
          <div className={styles.heroActions}>
            <a href="#range" className={styles.btnPrimary}>
              Browse the range
            </a>
            <a href="#ritual" className={styles.btnText}>
              See the ritual
            </a>
          </div>
        </div>
        <div className={styles.heroMedia}>
          <div className={styles.heroFrame}>
            <SiteImage
              id="velmora-01"
              sizes="(max-width: 860px) 88vw, 40vw"
              priority
              className={styles.heroImg}
            />
          </div>
          <dl className={styles.heroSpec}>
            <div>
              <dt>Glass</dt>
              <dd>Frosted sage</dd>
            </div>
            <div>
              <dt>Collar</dt>
              <dd>Brushed brass</dd>
            </div>
            <div>
              <dt>Scent</dt>
              <dd>None added</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className={styles.range} id="range" aria-labelledby="vm-range-title">
        <div className={styles.sectionHead}>
          <p className={styles.eyebrow}>The range</p>
          <h2 id="vm-range-title" ref={rangeHeadingRef} tabIndex={-1} className={styles.h2}>
            Eight things, in the order you use them.
          </h2>
        </div>

        <div className={styles.filters}>
          <div className={styles.filterGroup} role="group" aria-labelledby="vm-f-step">
            <p id="vm-f-step" className={styles.filterLabel}>
              Routine step
            </p>
            <div className={styles.stepRow}>
              <button
                type="button"
                className={styles.stepBtn}
                aria-pressed={step === "all"}
                onClick={() => applyFilters("all", concern)}
              >
                <span className={styles.stepNo} aria-hidden="true">
                  00
                </span>
                All
              </button>
              {STEPS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={styles.stepBtn}
                  aria-pressed={step === s.id}
                  onClick={() => applyFilters(s.id, concern)}
                >
                  <span className={styles.stepNo} aria-hidden="true">
                    {s.order}
                  </span>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.filterGroup} role="group" aria-labelledby="vm-f-concern">
            <p id="vm-f-concern" className={styles.filterLabel}>
              Skin concern
            </p>
            <div className={styles.chipRow}>
              <button
                type="button"
                className={styles.chip}
                aria-pressed={concern === "any"}
                onClick={() => applyFilters(step, "any")}
              >
                Any
              </button>
              {CONCERNS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={styles.chip}
                  aria-pressed={concern === c.id}
                  onClick={() => applyFilters(step, c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <p className={styles.resultCount} aria-hidden="true">
            {visible.length} of {PRODUCTS.length}
          </p>
        </div>
        <p className={styles.srOnly} role="status" aria-live="polite">
          {filterNote}
        </p>

        {visible.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>Nothing sits in both.</p>
            <p>
              No formula is filed under {step === "all" ? "this step" : stepLabel(step).toLowerCase()} and{" "}
              {CONCERNS.find((c) => c.id === concern)?.label.toLowerCase() ?? "this concern"} together. It is a
              small range.
            </p>
            <button
              type="button"
              className={styles.btnOutline}
              onClick={() => {
                applyFilters("all", "any");
                rangeHeadingRef.current?.focus();
              }}
            >
              Show all eight
            </button>
          </div>
        ) : (
          <ul className={styles.grid}>
            {visible.map((p) => {
              const wide = p.id === "sage-glass-serum" || p.id === "the-morning-set";
              return (
                <li key={p.id} className={cx(styles.tile, wide && styles.tileWide, p.step === "sets" && styles.tileSet)}>
                  <Visual
                    product={p}
                    wide={wide}
                    sizes={wide ? "(max-width: 700px) 92vw, 46vw" : "(max-width: 700px) 40vw, 23vw"}
                  />
                  <div className={styles.tileBody}>
                    <p className={styles.tileStep}>{stepLabel(p.step)}</p>
                    <h3 className={styles.tileName}>{p.name}</h3>
                    <p className={styles.tileKind}>{p.kind}</p>
                    <p className={styles.tilePrice}>
                      <span className={styles.srOnly}>Price </span>
                      From {money(p.sizes[0].price)}
                    </p>
                    <div className={styles.tileActions}>
                      <button type="button" className={styles.tileOpen} onClick={() => openDetail(p.id)}>
                        Details<span className={styles.srOnly}>: {p.name}</span>
                      </button>
                      <button type="button" className={styles.tileAdd} onClick={() => addToBag(p, 0, 1)}>
                        <span aria-hidden="true">+ </span>Add
                        <span className={styles.srOnly}>
                          {" "}
                          {p.name}, {p.sizes[0].label}, to bag
                        </span>
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className={styles.band} aria-labelledby="vm-band-title">
        <SiteImage id="velmora-02" sizes="100vw" className={styles.bandImg} />
        <div className={styles.bandCard}>
          <p className={styles.eyebrow}>The house</p>
          <h2 id="vm-band-title" className={styles.h2}>
            Gold only where the bottle has it.
          </h2>
          <p>
            The collar and the lid are brass. Everything else is glass, stone or leaf. We kept the range short so
            each piece could be made slowly and explained in a sentence.
          </p>
        </div>
      </section>

      <section className={styles.ritual} id="ritual" aria-labelledby="vm-ritual-title">
        <div className={styles.ritualMedia}>
          <SiteImage id="velmora-03" sizes="(max-width: 860px) 100vw, 42vw" className={styles.ritualImg} />
        </div>
        <div className={styles.ritualBody}>
          <p className={styles.eyebrow}>The ritual</p>
          <h2 id="vm-ritual-title" className={styles.h2}>
            Thinnest first, richest last.
          </h2>
          <div className={styles.tabs} role="tablist" aria-label="Time of day">
            {RITUALS.map((r) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                id={`vm-tab-${r.id}`}
                aria-selected={ritual === r.id}
                aria-controls="vm-ritual-panel"
                tabIndex={ritual === r.id ? 0 : -1}
                className={styles.tab}
                ref={(node) => {
                  tabRefs.current[r.id] = node;
                }}
                onClick={() => setRitual(r.id)}
                onKeyDown={onTabKey}
              >
                {r.label}
              </button>
            ))}
          </div>
          <div
            id="vm-ritual-panel"
            role="tabpanel"
            aria-labelledby={`vm-tab-${activeRitual.id}`}
            tabIndex={0}
            className={styles.panel}
          >
            <p className={styles.panelIntro}>{activeRitual.intro}</p>
            <ol className={styles.steps}>
              {activeRitual.steps.map((s, i) => {
                const product = findProduct(s.productId);
                return (
                  <li key={s.productId} className={styles.stepItem}>
                    <span className={styles.stepIndex} aria-hidden="true">
                      {i + 1}
                    </span>
                    <div className={styles.stepText}>
                      <p className={styles.stepKind}>{s.step}</p>
                      <p className={styles.stepName}>{product.name}</p>
                      <p className={styles.stepNote}>{s.note}</p>
                    </div>
                    <button type="button" className={styles.stepView} onClick={() => openDetail(product.id)}>
                      View<span className={styles.srOnly}> {product.name}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      <section className={styles.botanicals} id="botanicals" aria-labelledby="vm-bot-title">
        <div className={styles.botHead}>
          <p className={styles.eyebrow}>Botanicals</p>
          <h2 id="vm-bot-title" className={styles.h2}>
            Six plants do most of the work.
          </h2>
          <p className={styles.botLede}>
            Every formula lists its full ingredients in the product details. These are the ones you will see most.
          </p>
        </div>
        <dl className={styles.botList}>
          {BOTANICALS.map((b) => (
            <div key={b.name} className={styles.botRow}>
              <dt>
                <span className={styles.botName}>{b.name}</span>
                <span className={styles.botLatin} lang="la">
                  {b.latin}
                </span>
              </dt>
              <dd>
                <span>{b.part}</span>
                <span className={styles.botIn}>{b.foundIn}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.bag} id="bag" aria-labelledby="vm-bag-title">
        <div className={styles.bagInner}>
          <div className={styles.bagHead}>
            <p className={styles.eyebrow}>Your bag</p>
            <h2 id="vm-bag-title" ref={bagHeadingRef} tabIndex={-1} className={styles.h2}>
              {itemCount === 0 ? "Nothing here yet." : itemCount === 1 ? "One piece, ready." : `${itemCount} pieces, ready.`}
            </h2>
          </div>

          {bag.length === 0 ? (
            <div className={styles.bagEmpty}>
              <p>Add a formula from the range and it will wait for you here, with a running total.</p>
              <a href="#range" className={styles.btnOutline}>
                Browse the range
              </a>
            </div>
          ) : (
            <div className={styles.bagGrid}>
              <ul className={styles.lines}>
                {bag.map((line) => {
                  const product = findProduct(line.productId);
                  const size = product.sizes[line.sizeIndex];
                  return (
                    <li key={`${line.productId}:${line.sizeIndex}`} className={styles.line}>
                      <div className={cx(styles.lineSwatch, styles[`tone_${product.tone}`])} aria-hidden="true">
                        <Vessel shape={product.shape} dark={product.tone === "moss"} />
                      </div>
                      <div className={styles.lineInfo}>
                        <p className={styles.lineName}>{product.name}</p>
                        <p className={styles.lineMeta}>
                          {size.label} · {money(size.price)} each
                        </p>
                        <button type="button" className={styles.lineRemove} onClick={() => removeLine(line)}>
                          Remove<span className={styles.srOnly}> {product.name}, {size.label}</span>
                        </button>
                      </div>
                      <div className={styles.stepper} role="group" aria-label={`Quantity of ${product.name}, ${size.label}`}>
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={line.qty <= 1}
                          onClick={() => changeQty(line, -1)}
                        >
                          <span aria-hidden="true">−</span>
                        </button>
                        <span className={styles.stepperValue}>{line.qty}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={line.qty >= MAX_QTY}
                          onClick={() => changeQty(line, 1)}
                        >
                          <span aria-hidden="true">+</span>
                        </button>
                      </div>
                      <p className={styles.lineTotal}>{money(size.price * line.qty)}</p>
                    </li>
                  );
                })}
              </ul>
              <div className={styles.summary}>
                <dl>
                  <div>
                    <dt>Items</dt>
                    <dd>{itemCount}</dd>
                  </div>
                  <div>
                    <dt>Delivery</dt>
                    <dd>Not calculated in the demo</dd>
                  </div>
                  <div className={styles.summaryTotal}>
                    <dt>Subtotal</dt>
                    <dd>{money(subtotal)}</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  className={styles.btnPrimary}
                  onClick={() => checkoutRef.current?.showModal()}
                >
                  Checkout
                </button>
                <p className={styles.summaryNote}>Sample prices in US dollars.</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footTop}>
          <p className={styles.footMark}>VELMORA</p>
          <p className={styles.footLine}>Quiet skincare in frosted sage glass.</p>
        </div>
        <div className={styles.footCols}>
          <nav aria-label="Footer">
            <a href="#range">The range</a>
            <a href="#ritual">Ritual</a>
            <a href="#botanicals">Botanicals</a>
            <a href="#bag">Bag</a>
          </nav>
          <address>
            Studio enquiries
            <br />
            <span>hello@velmora.example.com</span>
            <br />
            <span>(212) 555-0142</span>
          </address>
        </div>
        <p className={styles.footNote}>
          VELMORA Skin is a concept brand. Products, prices, ingredients and contact details are sample content, and
          nothing on this page can be purchased.
        </p>
      </footer>

      <div className={cx(styles.toast, toast !== null && styles.toastOn)} role="status" aria-live="polite">
        {toast ? (
          <>
            <p key={toast.id} className={styles.toastText}>
              {toast.text}
            </p>
            <a href="#bag" className={styles.toastLink} onClick={() => setToast(null)}>
              View bag
            </a>
            <button type="button" className={styles.toastClose} aria-label="Dismiss message" onClick={() => setToast(null)}>
              <span aria-hidden="true">×</span>
            </button>
          </>
        ) : null}
      </div>

      <dialog
        ref={detailRef}
        className={styles.detail}
        aria-labelledby="vm-detail-title"
        onClick={closeOnBackdrop}
      >
        <div className={styles.detailInner}>
          <button
            type="button"
            className={styles.detailClose}
            aria-label="Close product details"
            onClick={() => detailRef.current?.close()}
          >
            <span aria-hidden="true">×</span>
          </button>
          <div className={cx(styles.detailVisual, styles[`tone_${active.tone}`])}>
            {active.photo ? (
              <SiteImage
                id={active.photo}
                sizes="(max-width: 860px) 100vw, 440px"
                alt=""
                className={styles.visualPhoto}
              />
            ) : (
              <Vessel shape={active.shape} dark={active.tone === "moss"} />
            )}
          </div>
          <div className={styles.detailBody}>
            <p className={styles.eyebrow}>
              {stepLabel(active.step)} · {active.texture}
            </p>
            <h2 id="vm-detail-title" className={styles.detailTitle}>
              {active.name}
            </h2>
            <p className={styles.detailKind}>{active.kind}</p>
            <p className={styles.detailBlurb}>{active.blurb}</p>
            <ul className={styles.detailTags} aria-label="Filed under">
              {active.concerns.map((c) => (
                <li key={c}>{CONCERNS.find((x) => x.id === c)?.label}</li>
              ))}
            </ul>

            <fieldset className={styles.sizes}>
              <legend>Size</legend>
              <div className={styles.sizeRow}>
                {active.sizes.map((s, i) => (
                  <label key={s.label} className={styles.sizeOpt}>
                    <input
                      type="radio"
                      name="vm-size"
                      checked={sizeIndex === i}
                      onChange={() => {
                        setSizeIndex(i);
                        setAddedInDialog(false);
                      }}
                    />
                    <span>
                      <span className={styles.sizeLabel}>{s.label}</span>
                      <span className={styles.sizePrice}>{money(s.price)}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className={styles.buyRow}>
              <div className={styles.stepper} role="group" aria-label="Quantity">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <span aria-hidden="true">−</span>
                </button>
                <span className={styles.stepperValue} aria-live="polite">
                  {qty}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={qty >= MAX_QTY}
                  onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
                >
                  <span aria-hidden="true">+</span>
                </button>
              </div>
              <button
                type="button"
                className={styles.btnPrimary}
                onClick={() => {
                  addToBag(active, sizeIndex, qty);
                  setAddedInDialog(true);
                }}
              >
                Add to bag · {money(activeSize.price * qty)}
              </button>
            </div>
            <div className={styles.detailStatus} role="status" aria-live="polite">
              {addedInDialog ? (
                <>
                  <span>In your bag.</span>
                  <button type="button" className={styles.linkBtn} onClick={goToBag}>
                    View bag ({itemCount})
                  </button>
                </>
              ) : null}
            </div>

            <details className={styles.acc} name="vm-detail" open>
              <summary>Ingredients</summary>
              <ul className={styles.keyList}>
                {active.ingredients.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <p className={styles.inci}>{active.inci}</p>
            </details>
            <details className={styles.acc} name="vm-detail">
              <summary>How to use</summary>
              <ol className={styles.howTo}>
                {active.howTo.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
            </details>
          </div>
        </div>
      </dialog>

      <dialog
        ref={checkoutRef}
        className={styles.note}
        aria-labelledby="vm-note-title"
        onClick={closeOnBackdrop}
      >
        <div className={styles.noteInner}>
          <p className={styles.eyebrow}>Concept demo</p>
          <h2 id="vm-note-title" className={styles.noteTitle}>
            Checkout is not connected.
          </h2>
          <p>
            VELMORA Skin is a fictional brand, so this is where the demo stops. No order was placed, no payment was
            taken and nothing was sent anywhere. Your bag of {itemCount === 1 ? "1 item" : `${itemCount} items`} (
            {money(subtotal)}) stays on this page until you leave it.
          </p>
          <button type="button" className={styles.btnPrimary} onClick={() => checkoutRef.current?.close()}>
            Back to the bag
          </button>
        </div>
      </dialog>
    </div>
  );
}
