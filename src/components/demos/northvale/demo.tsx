"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { SiteImage } from "@/components/ui/site-image";
import {
  CATEGORIES,
  COLOURS,
  LOOKS,
  PIECES,
  SIZE_GUIDE,
  SORTS,
  type Category,
  type Colour,
  type Piece,
  type SortId,
} from "./data";
import { GarmentFlat } from "./garments";
import styles from "./demo.module.css";

type BagLine = { pieceId: string; size: string; qty: number };

const MAX_QTY = 9;

function money(value: number): string {
  return `$${value.toFixed(0)}`;
}

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

function findPiece(id: string): Piece {
  return PIECES.find((p) => p.id === id) ?? PIECES[0];
}

function colourLabel(id: Colour): string {
  return COLOURS.find((c) => c.id === id)?.label ?? id;
}

function cx(...names: (string | false | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}

function sortPieces(list: Piece[], sort: SortId): Piece[] {
  const copy = [...list];
  if (sort === "low") copy.sort((a, b) => a.price - b.price || a.drop - b.drop);
  else if (sort === "high") copy.sort((a, b) => b.price - a.price || a.drop - b.drop);
  else copy.sort((a, b) => a.drop - b.drop);
  return copy;
}

export default function NorthvaleDemo() {
  const [category, setCategory] = useState<Category | "all">("all");
  const [colour, setColour] = useState<Colour | "all">("all");
  const [sort, setSort] = useState<SortId>("newest");
  const [lookIndex, setLookIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [addedNote, setAddedNote] = useState("");
  const [bag, setBag] = useState<BagLine[]>([]);
  const [announce, setAnnounce] = useState("");
  const [checkoutNote, setCheckoutNote] = useState(false);

  const drawerRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLLIElement>(null);
  const tileRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const firstSizeRef = useRef<HTMLInputElement | null>(null);

  const visible = sortPieces(
    PIECES.filter((p) => (category === "all" || p.category === category) && (colour === "all" || p.colour === colour)),
    sort,
  );
  const selected = selectedId ? (visible.find((p) => p.id === selectedId) ?? null) : null;
  const chosenSize = selected ? (selected.sizes.length === 1 ? selected.sizes[0] : size) : null;

  const itemCount = bag.reduce((sum, l) => sum + l.qty, 0);
  const total = bag.reduce((sum, l) => sum + findPiece(l.pieceId).price * l.qty, 0);
  const look = LOOKS[lookIndex];

  // Moving focus is a DOM side effect, not state: the sheet only exists after the click has rendered.
  useEffect(() => {
    if (selectedId) panelRef.current?.focus();
  }, [selectedId]);

  function describe(nextCategory: Category | "all", nextColour: Colour | "all") {
    const n = PIECES.filter(
      (p) => (nextCategory === "all" || p.category === nextCategory) && (nextColour === "all" || p.colour === nextColour),
    ).length;
    setAnnounce(n === 0 ? "No pieces match these filters." : `${n} of ${PIECES.length} pieces shown.`);
  }

  function pickCategory(next: Category | "all") {
    setCategory(next);
    describe(next, colour);
  }

  function pickColour(next: Colour | "all") {
    setColour(next);
    describe(category, next);
  }

  function pickSort(next: SortId) {
    setSort(next);
    setAnnounce(`Sorted: ${SORTS.find((s) => s.id === next)?.label ?? next}.`);
  }

  function resetFilters() {
    setCategory("all");
    setColour("all");
    describe("all", "all");
  }

  function selectPiece(id: string) {
    if (selectedId === id) {
      closePiece();
      return;
    }
    setSelectedId(id);
    setSize(null);
    setSizeError(false);
    setAddedNote("");
  }

  function closePiece() {
    const id = selectedId;
    setSelectedId(null);
    setSizeError(false);
    setAddedNote("");
    if (id) tileRefs.current[id]?.focus();
  }

  function viewFromLook(id: string) {
    setCategory("all");
    setColour("all");
    if (selectedId === id) {
      panelRef.current?.focus();
      return;
    }
    setSelectedId(id);
    setSize(null);
    setSizeError(false);
    setAddedNote("");
  }

  function addSelected() {
    if (!selected) return;
    if (!chosenSize) {
      setSizeError(true);
      setAddedNote("");
      firstSizeRef.current?.focus();
      return;
    }
    const pickedSize = chosenSize;
    setSizeError(false);
    setBag((lines) => {
      const found = lines.find((l) => l.pieceId === selected.id && l.size === pickedSize);
      if (found) return lines.map((l) => (l === found ? { ...l, qty: Math.min(MAX_QTY, l.qty + 1) } : l));
      return [...lines, { pieceId: selected.id, size: pickedSize, qty: 1 }];
    });
    setAddedNote(`${selected.name}, ${colourLabel(selected.colour)}, size ${pickedSize}, is in your bag.`);
  }

  function changeQty(line: BagLine, delta: number) {
    const next = Math.min(MAX_QTY, Math.max(1, line.qty + delta));
    if (next === line.qty) return;
    setBag((lines) => lines.map((l) => (l.pieceId === line.pieceId && l.size === line.size ? { ...l, qty: next } : l)));
    setAnnounce(`${findPiece(line.pieceId).name}, size ${line.size}: quantity ${next}.`);
  }

  function removeLine(line: BagLine) {
    setBag((lines) => lines.filter((l) => !(l.pieceId === line.pieceId && l.size === line.size)));
    setAnnounce(`${findPiece(line.pieceId).name}, size ${line.size}, removed from your bag.`);
    setCheckoutNote(false);
  }

  function openBag() {
    setCheckoutNote(false);
    drawerRef.current?.showModal();
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  function stepLook(delta: number) {
    const next = (lookIndex + delta + LOOKS.length) % LOOKS.length;
    setLookIndex(next);
    setAnnounce(`Look ${LOOKS[next].no} of ${pad(LOOKS.length)}: ${LOOKS[next].title}.`);
  }

  const sizeErrorId = "nv-size-error";

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <a href="#top" className={styles.wordmark} aria-label="NORTHVALE, back to top">
          NORTHVALE
        </a>
        <nav className={styles.nav} aria-label="NORTHVALE">
          <a href="#lookbook">Lookbook</a>
          <a href="#collection">Collection</a>
          <a href="#notes">Notes</a>
        </nav>
        <button type="button" className={styles.bagBtn} onClick={openBag} aria-haspopup="dialog">
          Bag <span aria-hidden="true">[{pad(itemCount)}]</span>
          <span className={styles.srOnly}>{itemCount === 1 ? "1 item" : `${itemCount} items`}</span>
        </button>
      </header>

      <p className={styles.srOnly} role="status" aria-live="polite">
        {announce}
      </p>

      <section className={styles.hero} id="top" aria-labelledby="nv-hero-title">
        <div className={styles.heroCopy}>
          <ul className={styles.heroMeta}>
            <li>
              <span>Collection</span>
              <span>01 / Concrete</span>
            </li>
            <li>
              <span>Pieces</span>
              <span>{pad(PIECES.length)}</span>
            </li>
            <li>
              <span>Colours</span>
              <span>Black, Bone, Stone</span>
            </li>
          </ul>
          <h1 id="nv-hero-title" className={styles.heroTitle}>
            Cut
            <br />
            and
            <br />
            weight.
          </h1>
          <div className={styles.heroFoot}>
            <p>
              Heavyweight essentials in three colours, shot in hard daylight against raw concrete. No logos to look
              at, so you look at the clothes.
            </p>
            <a href="#collection" className={styles.btnSolid}>
              Shop the collection
            </a>
          </div>
        </div>
        <div className={styles.heroMedia}>
          <SiteImage
            id="northvale-01"
            sizes="(max-width: 900px) 100vw, 50vw"
            priority
            className={styles.cover}
          />
          <p className={styles.plate}>
            <span>Plate 01</span>
            <span>North ramp</span>
          </p>
        </div>
        <ul className={styles.heroSide} aria-label="The three colours">
          <li className={styles.fieldBlack}>
            <span>Black</span>
            <span>Dyed twice</span>
          </li>
          <li className={styles.fieldStone}>
            <span>Stone</span>
            <span>Garment-dyed</span>
          </li>
          <li className={styles.fieldBone}>
            <span>Bone</span>
            <span>Undyed</span>
          </li>
        </ul>
      </section>

      <section className={styles.lookbook} id="lookbook" aria-labelledby="nv-look-title">
        <div className={styles.secHead}>
          <p className={styles.secNo}>01</p>
          <h2 id="nv-look-title" className={styles.secTitle}>
            Lookbook
          </h2>
          <p className={styles.secNote}>Five plates. Open any piece straight from the look it was shot in.</p>
        </div>
        <div className={styles.lookGrid}>
          <ol className={styles.lookIndex} aria-label="Looks">
            {LOOKS.map((l, i) => (
              <li key={l.no}>
                <button
                  type="button"
                  className={styles.lookPick}
                  aria-pressed={i === lookIndex}
                  onClick={() => {
                    setLookIndex(i);
                    setAnnounce(`Look ${l.no} of ${pad(LOOKS.length)}: ${l.title}.`);
                  }}
                >
                  <span>{l.no}</span>
                  <span>{l.title}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className={styles.lookStage}>
            <SiteImage
              key={look.image}
              id={look.image}
              sizes="(max-width: 900px) 100vw, 46vw"
              className={styles.lookImg}
            />
            <div className={styles.lookNav}>
              <button type="button" onClick={() => stepLook(-1)} aria-label="Previous look">
                <span aria-hidden="true">←</span>
              </button>
              <p aria-hidden="true">
                {look.no} / {pad(LOOKS.length)}
              </p>
              <button type="button" onClick={() => stepLook(1)} aria-label="Next look">
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
          <div className={styles.lookInfo}>
            <p className={styles.label}>Look {look.no}</p>
            <h3 className={styles.lookTitle}>{look.title}</h3>
            <p className={styles.lookPlace}>{look.place}</p>
            <p className={styles.label}>Pieces in this look</p>
            <ul className={styles.lookPieces}>
              {look.pieceIds.map((id) => {
                const piece = findPiece(id);
                return (
                  <li key={id}>
                    <a href="#collection" className={styles.lookPiece} onClick={() => viewFromLook(id)}>
                      <span className={styles.lookPieceCode}>{piece.code}</span>
                      <span className={styles.lookPieceName}>
                        {piece.name}
                        <span className={styles.lookPieceColour}>{colourLabel(piece.colour)}</span>
                      </span>
                      <span className={styles.lookPiecePrice}>{money(piece.price)}</span>
                      <span className={styles.srOnly}>, view this piece</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section className={styles.collection} id="collection" aria-labelledby="nv-coll-title">
        <div className={styles.secHead}>
          <p className={styles.secNo}>02</p>
          <h2 id="nv-coll-title" className={styles.secTitle}>
            Collection
          </h2>
          <p className={styles.secNote}>
            {pad(visible.length)} of {pad(PIECES.length)} pieces
          </p>
        </div>

        <div className={styles.toolbar}>
          <div className={styles.toolGroup} role="group" aria-labelledby="nv-f-cat">
            <p id="nv-f-cat" className={styles.label}>
              Category
            </p>
            <div className={styles.toolRow}>
              <button
                type="button"
                className={styles.toolBtn}
                aria-pressed={category === "all"}
                onClick={() => pickCategory("all")}
              >
                All
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={styles.toolBtn}
                  aria-pressed={category === c.id}
                  onClick={() => pickCategory(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.toolGroup} role="group" aria-labelledby="nv-f-col">
            <p id="nv-f-col" className={styles.label}>
              Colour
            </p>
            <div className={styles.toolRow}>
              <button
                type="button"
                className={styles.toolBtn}
                aria-pressed={colour === "all"}
                onClick={() => pickColour("all")}
              >
                All
              </button>
              {COLOURS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={styles.toolBtn}
                  aria-pressed={colour === c.id}
                  onClick={() => pickColour(c.id)}
                >
                  <span className={cx(styles.swatch, styles[`sw_${c.id}`])} aria-hidden="true" />
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.toolGroup}>
            <label htmlFor="nv-sort" className={styles.label}>
              Sort
            </label>
            <div className={styles.selectWrap}>
              <select
                id="nv-sort"
                className={styles.select}
                value={sort}
                onChange={(e) => pickSort(e.target.value as SortId)}
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>No piece in that combination.</p>
            <p>The collection is twelve pieces. Try another colour, or clear the filters.</p>
            <button type="button" className={styles.btnLine} onClick={resetFilters}>
              Clear filters
            </button>
          </div>
        ) : (
          <ul className={styles.grid}>
            {visible.flatMap((p) => {
              const isOpen = selected?.id === p.id;
              const tile = (
                <li key={p.id} className={cx(styles.tile, isOpen && styles.tileOpen)}>
                  <div className={styles.tileArt}>
                    <span className={styles.tileCode}>{p.code}</span>
                    <span className={styles.tileWeight}>{p.weight}</span>
                    <GarmentFlat garment={p.garment} colour={p.colour} />
                  </div>
                  <div className={styles.tileInfo}>
                    <h3 className={styles.tileName}>
                      <button
                        type="button"
                        className={styles.tileBtn}
                        aria-expanded={isOpen}
                        aria-controls={isOpen ? "nv-piece" : undefined}
                        ref={(node) => {
                          tileRefs.current[p.id] = node;
                        }}
                        onClick={() => selectPiece(p.id)}
                      >
                        {p.name}
                        <span className={styles.srOnly}>, {colourLabel(p.colour)}</span>
                      </button>
                    </h3>
                    <p className={styles.tilePrice}>{money(p.price)}</p>
                    <p className={styles.tileColour}>
                      <span className={cx(styles.swatch, styles[`sw_${p.colour}`])} aria-hidden="true" />
                      {colourLabel(p.colour)}
                    </p>
                    <p className={styles.tileCue} aria-hidden="true">
                      {isOpen ? "Close −" : "Open +"}
                    </p>
                  </div>
                </li>
              );
              if (!isOpen) return [tile];
              return [
                tile,
                <li
                  key="piece-sheet"
                  id="nv-piece"
                  ref={panelRef}
                  tabIndex={-1}
                  className={styles.sheet}
                  aria-label={`${p.name}, ${colourLabel(p.colour)}: piece details`}
                >
                  <div className={styles.sheetMedia}>
                    {p.look ? (
                      <SiteImage id={p.look} sizes="(max-width: 900px) 100vw, 34vw" className={styles.cover} />
                    ) : (
                      <div className={styles.sheetArt}>
                        <GarmentFlat garment={p.garment} colour={p.colour} />
                      </div>
                    )}
                  </div>
                  <div className={styles.sheetBody}>
                    <div className={styles.sheetTop}>
                      <p className={styles.label}>
                        {p.code} · {CATEGORIES.find((c) => c.id === p.category)?.label}
                      </p>
                      <button type="button" className={styles.sheetClose} onClick={closePiece}>
                        Close <span aria-hidden="true">×</span>
                      </button>
                    </div>
                    <p className={styles.sheetName}>{p.name}</p>
                    <p className={styles.sheetPrice}>
                      {money(p.price)}
                      <span>
                        <span className={cx(styles.swatch, styles[`sw_${p.colour}`])} aria-hidden="true" />
                        {colourLabel(p.colour)}
                      </span>
                    </p>
                    <p className={styles.sheetLine}>{p.line}</p>

                    {p.sizes.length === 1 ? (
                      <p className={styles.oneSize}>
                        <span className={styles.label}>Size</span>
                        {p.sizes[0]}
                      </p>
                    ) : (
                      <fieldset className={styles.sizes}>
                        <legend className={styles.label}>
                          Size{p.category === "bottoms" ? " (waist, inches)" : ""}
                        </legend>
                        <div
                          className={styles.sizeRow}
                          role="radiogroup"
                          aria-label="Size"
                          aria-required="true"
                          aria-invalid={sizeError ? true : undefined}
                          aria-describedby={sizeError ? sizeErrorId : undefined}
                        >
                          {p.sizes.map((s, i) => (
                            <label key={s} className={styles.sizeOpt}>
                              <input
                                type="radio"
                                name="nv-size"
                                value={s}
                                checked={size === s}
                                ref={i === 0 ? firstSizeRef : undefined}
                                onChange={() => {
                                  setSize(s);
                                  setSizeError(false);
                                  setAddedNote("");
                                }}
                              />
                              <span>{s}</span>
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    )}
                    <p id={sizeErrorId} className={styles.error} role="alert">
                      {sizeError ? "Choose a size before adding this piece to your bag." : ""}
                    </p>

                    <button
                      type="button"
                      className={styles.btnSolid}
                      aria-describedby={sizeError ? sizeErrorId : undefined}
                      onClick={addSelected}
                    >
                      Add to bag{chosenSize && p.sizes.length > 1 ? ` · ${chosenSize}` : ""}
                    </button>
                    <div className={styles.added} role="status" aria-live="polite">
                      {addedNote ? (
                        <>
                          <span>{addedNote}</span>
                          <button type="button" className={styles.textBtn} onClick={openBag}>
                            Open bag [{pad(itemCount)}]
                          </button>
                        </>
                      ) : null}
                    </div>

                    <dl className={styles.spec}>
                      <div>
                        <dt>Fabric</dt>
                        <dd>{p.fabric}</dd>
                      </div>
                      <div>
                        <dt>Weight</dt>
                        <dd>{p.weight}</dd>
                      </div>
                      <div>
                        <dt>Fit</dt>
                        <dd>{p.fit}</dd>
                      </div>
                      <div>
                        <dt>Care</dt>
                        <dd>{p.care}</dd>
                      </div>
                    </dl>
                  </div>
                </li>,
              ];
            })}
          </ul>
        )}
      </section>

      <section className={styles.notes} id="notes" aria-labelledby="nv-notes-title">
        <div className={styles.secHead}>
          <p className={styles.secNo}>03</p>
          <h2 id="nv-notes-title" className={styles.secTitle}>
            Notes
          </h2>
          <p className={styles.secNote}>How it is made, and how it fits.</p>
        </div>
        <div className={styles.notesGrid}>
          <div className={styles.notesMedia}>
            <SiteImage id="northvale-05" sizes="(max-width: 900px) 100vw, 33vw" alt="" className={styles.cover} />
          </div>
          <div className={styles.notesText}>
            <p className={styles.statement}>
              Three colours, because a fourth would need a reason. Black is dyed twice. Bone is not dyed at all.
              Stone sits between them.
            </p>
            <ul className={styles.principles}>
              <li>
                <span>A</span>
                <p>Fabric weight is printed on the label of every piece, in grams.</p>
              </li>
              <li>
                <span>B</span>
                <p>Branding is one woven tab inside the hem. Nothing on the chest.</p>
              </li>
              <li>
                <span>C</span>
                <p>Tops are cut wide and short. If you are between sizes, take the smaller.</p>
              </li>
            </ul>
          </div>
          <div className={styles.notesTable}>
            <table>
              <caption>Tops and outerwear, garment measurements in centimetres</caption>
              <thead>
                <tr>
                  <th scope="col">Size</th>
                  <th scope="col">Chest</th>
                  <th scope="col">Length</th>
                  <th scope="col">Sleeve</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_GUIDE.map((row) => (
                  <tr key={row.size}>
                    <th scope="row">{row.size}</th>
                    <td>{row.chest}</td>
                    <td>{row.length}</td>
                    <td>{row.sleeve}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <p className={styles.footMark} aria-hidden="true">
          NORTHVALE
        </p>
        <div className={styles.footRow}>
          <nav aria-label="Footer">
            <a href="#lookbook">Lookbook</a>
            <a href="#collection">Collection</a>
            <a href="#notes">Notes</a>
          </nav>
          <p>studio@northvale.example.com</p>
          <p className={styles.footNote}>
            NORTHVALE is a concept label. Pieces, prices and measurements are sample content and nothing here can
            be bought.
          </p>
        </div>
      </footer>

      <dialog ref={drawerRef} className={styles.drawer} aria-labelledby="nv-bag-title" onClick={closeOnBackdrop} onClose={() => setCheckoutNote(false)}>
        <div className={styles.drawerInner}>
          <div className={styles.drawerHead}>
            <h2 id="nv-bag-title">Bag [{pad(itemCount)}]</h2>
            <button type="button" className={styles.drawerClose} onClick={() => drawerRef.current?.close()}>
              Close <span aria-hidden="true">×</span>
            </button>
          </div>
          <p className={styles.srOnly} role="status" aria-live="polite">
            {announce}
          </p>

          {bag.length === 0 ? (
            <div className={styles.drawerEmpty}>
              <p className={styles.emptyTitle}>Empty.</p>
              <p>Open a piece in the collection, choose a size and add it. It will be listed here.</p>
              <button type="button" className={styles.btnLine} onClick={() => drawerRef.current?.close()}>
                Back to the collection
              </button>
            </div>
          ) : (
            <>
              <ul className={styles.lines}>
                {bag.map((line) => {
                  const piece = findPiece(line.pieceId);
                  return (
                    <li key={`${line.pieceId}:${line.size}`} className={styles.line}>
                      <div className={styles.lineArt} aria-hidden="true">
                        <GarmentFlat garment={piece.garment} colour={piece.colour} />
                      </div>
                      <div className={styles.lineInfo}>
                        <p className={styles.lineName}>{piece.name}</p>
                        <p className={styles.lineMeta}>
                          {piece.code} · {colourLabel(piece.colour)} · {line.size}
                        </p>
                        <div className={styles.lineControls}>
                          <div
                            className={styles.qty}
                            role="group"
                            aria-label={`Quantity of ${piece.name}, size ${line.size}`}
                          >
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              disabled={line.qty <= 1}
                              onClick={() => changeQty(line, -1)}
                            >
                              <span aria-hidden="true">−</span>
                            </button>
                            <span>{pad(line.qty)}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              disabled={line.qty >= MAX_QTY}
                              onClick={() => changeQty(line, 1)}
                            >
                              <span aria-hidden="true">+</span>
                            </button>
                          </div>
                          <button type="button" className={styles.textBtn} onClick={() => removeLine(line)}>
                            Remove<span className={styles.srOnly}> {piece.name}, size {line.size}</span>
                          </button>
                        </div>
                      </div>
                      <p className={styles.linePrice}>{money(piece.price * line.qty)}</p>
                    </li>
                  );
                })}
              </ul>
              <div className={styles.drawerFoot}>
                <dl className={styles.totals}>
                  <div>
                    <dt>Items</dt>
                    <dd>{pad(itemCount)}</dd>
                  </div>
                  <div className={styles.totalRow}>
                    <dt>Total</dt>
                    <dd>{money(total)}</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  className={styles.btnInvert}
                  aria-expanded={checkoutNote}
                  aria-controls="nv-checkout-note"
                  onClick={() => setCheckoutNote(true)}
                >
                  Checkout
                </button>
                <div id="nv-checkout-note" className={styles.checkoutNote} role="status" aria-live="polite">
                  {checkoutNote ? (
                    <p>
                      <strong>Checkout is not connected in this concept demo.</strong> NORTHVALE is a fictional
                      label: no order was placed and no payment was taken. Your bag stays as it is.
                    </p>
                  ) : null}
                </div>
              </div>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
