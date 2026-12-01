"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { LogoMark } from "@/components/logo";
import styles from "@/app/home.module.css";

const LINKS = [
  { href: "#websites", label: "Work" },
  { href: "#services", label: "Services" },
  { href: "#process", label: "How it works" },
  { href: "#faq", label: "FAQ" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className={styles.header} onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        document.getElementById("home-menu-button")?.focus();
      }
    }}>
      <div className={`${styles.wrap} ${styles.headerInner}`}>
        <Link href="/" className={styles.wordmark} onClick={() => setOpen(false)}>
          <LogoMark className="size-8" />
          Alderwell<span>Creative</span>
        </Link>
        <nav className={styles.desktopNav} aria-label="Main navigation">
          {LINKS.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <a href="#start" className={`${styles.button} ${styles.headerAction}`}>Start a project</a>
        <button
          id="home-menu-button"
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="home-mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      <nav id="home-mobile-nav" aria-label="Mobile navigation" className={styles.mobileNav} hidden={!open}>
        {LINKS.map(({ href, label }) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
        <a href="#start" className={styles.button} onClick={() => setOpen(false)}>Start a project</a>
      </nav>
    </header>
  );
}
