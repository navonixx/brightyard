import type { ReactNode } from "react";
import Link from "next/link";
import type { Brand } from "@/data/site/brands";
import styles from "./demo-frame.module.css";

/**
 * Chrome around every concept demo: a slim bar that says, in plain words, that the brand is
 * fictional, with a way back to the project and a way to start a real one.
 */
export function DemoFrame({ brand, children }: { brand: Brand; children: ReactNode }) {
  return (
    <div className={styles.frame}>
      <a className={styles.skip} href="#demo-main">
        Skip to the demo
      </a>
      <div className={styles.bar} role="region" aria-label="About this demo">
        <p>
          <span className={styles.tag}>Concept demo</span>
          <span className={styles.note}>
            <strong>{brand.name}</strong> is a fictional brand by Alderwell Creative
          </span>
        </p>
        <nav aria-label="Demo navigation">
          <Link href={`/work/${brand.slug}`}>Case study</Link>
          <Link href="/contact" className={styles.cta}>
            Start a project
          </Link>
        </nav>
      </div>
      <main id="demo-main" className={styles.main}>
        {children}
      </main>
    </div>
  );
}
