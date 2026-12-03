"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CAMPAIGNS } from "@/lib/portfolio";
import "./product.css";

const lamp = CAMPAIGNS.find((c) => c.slug === "nock-vale")!;
const lengths = ["1.5 m cord", "3 m cord"];
export default function NockVale() {
  const [shot, setShot] = useState(0);
  const [variant, setVariant] = useState(0);
  const [bag, setBag] = useState([0, 0]);
  const count = bag.reduce((a, b) => a + b, 0);
  function change(i: number, delta: number) {
    setBag((items) =>
      items.map((n, j) => (j === i ? Math.max(0, n + delta) : n)),
    );
  }
  return (
    <main className="nv-store">
      <aside>
        Concept storefront by Alderwell Creative{" "}
        <Link href="/#work">Back to live demos ↗</Link>
      </aside>
      <header>
        <strong>
          Nock Vale<span>®</span>
        </strong>
        <a href="#bag">Bag ({count})</a>
      </header>
      <div className="nv-layout">
        <div>
          <Image
            className="nv-photo"
            src={lamp.shots[shot].src}
            alt={lamp.shots[shot].alt}
            width={900}
            height={720}
            unoptimized
            priority
          />
          <div className="nv-gallery" aria-label="Product images">
            {lamp.shots.map((s, i) => (
              <button
                key={s.src}
                type="button"
                aria-pressed={shot === i}
                aria-label={"View " + s.kind}
                onClick={() => setShot(i)}
              >
                <Image src={s.src} alt="" width={88} height={68} unoptimized />
              </button>
            ))}
          </div>
        </div>
        <section>
          <small>Desk lighting / Vermilion</small>
          <h1>The Angle Lamp</h1>
          <p>
            A compact task light with a wide shade, a weighted base and a warm
            pool of light for the work at hand.
          </p>
          <fieldset>
            <legend>Cord length</legend>
            {lengths.map((v, i) => (
              <label key={v}>
                <input
                  type="radio"
                  name="length"
                  checked={variant === i}
                  onChange={() => setVariant(i)}
                />
                {v}
              </label>
            ))}
          </fieldset>
          <button
            type="button"
            className="nv-buy"
            onClick={() => change(variant, 1)}
          >
            Add to demo bag
          </button>
          <p className="nv-hint" role="status">
            {count
              ? count +
                " " +
                (count === 1 ? "item" : "items") +
                " in your demo bag."
              : "Try the product gallery, cord options and shopping bag."}
          </p>
          <details>
            <summary>Materials & care</summary>
            <p>
              Powder-coated metal with a painted finish. Dust the shade with a
              soft, dry cloth.
            </p>
          </details>
          <div className="nv-bag" id="bag">
            <h2>Your demo bag</h2>
            {count === 0 ? (
              <p>Your bag is empty.</p>
            ) : (
              bag.map(
                (n, i) =>
                  n > 0 && (
                    <div key={i}>
                      <span>Angle Lamp · {lengths[i]}</span>
                      <button
                        aria-label={"Remove one " + lengths[i]}
                        onClick={() => change(i, -1)}
                      >
                        −
                      </button>
                      <b>{n}</b>
                      <button
                        aria-label={"Add one " + lengths[i]}
                        onClick={() => change(i, 1)}
                      >
                        +
                      </button>
                    </div>
                  ),
              )
            )}
            <p className="nv-hint">
              Concept preview. Orders and payments are unavailable.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
