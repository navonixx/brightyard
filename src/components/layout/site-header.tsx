"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, ShoppingBag, UserRound, X } from "lucide-react";
import { NAV } from "@/data/site/company";
import { useMe } from "@/lib/accounts/me-client";
import { openCart, useCart } from "@/lib/site/cart";
import { SiteLogo } from "./site-logo";

export function SiteHeader() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const count = useCart().reduce((n, l) => n + l.qty, 0);
  const me = useMe(pathname);
  const user = me?.user ?? null;

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    const first = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const closeMenu = () => menu.current?.close();
  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);

  return (
    <header className={`aw-header${solid ? " is-solid" : ""}`}>
      <div className="aw-shell">
        <Link href="/" aria-label="Alderwell Creative — home">
          <SiteLogo />
        </Link>
        <nav className="aw-nav" aria-label="Main">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} aria-current={current(item.href)}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="aw-header-actions">
          {user && (
            <button type="button" className="aw-icon-btn" onClick={openCart} aria-label={count ? `Open cart, ${count} item${count === 1 ? "" : "s"}` : "Open cart, empty"}>
              <ShoppingBag size={20} strokeWidth={1.75} aria-hidden="true" />
              {count > 0 && <span className="aw-cart-count">{count}</span>}
            </button>
          )}
          {user ? (
            <Link href="/account" className="aw-acct-link" aria-label={`Your account (${user.name})`}>
              <span className="aw-acct-avatar" aria-hidden="true">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <span className="aw-acct-label">Account</span>
            </Link>
          ) : (
            <Link href="/login" className="aw-acct-link" aria-label="Log in">
              <UserRound size={20} strokeWidth={1.75} aria-hidden="true" />
              <span className="aw-acct-label">Log in</span>
            </Link>
          )}
          <Link href="/contact" className="aw-btn is-light is-small">
            Start a project <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <button type="button" className="aw-icon-btn aw-menu-btn" aria-label="Open menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
            <Menu size={22} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog ref={menu} className="aw-menu" aria-label="Menu">
        <div className="aw-menu-inner">
          <div className="aw-menu-top">
            <Link href="/" onClick={closeMenu} aria-label="Alderwell Creative — home">
              <SiteLogo />
            </Link>
            <button type="button" className="aw-icon-btn" aria-label="Close menu" onClick={closeMenu}>
              <X size={22} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile">
            {NAV.map((item, i) => (
              <Link key={item.href} href={item.href} onClick={closeMenu} aria-current={current(item.href)}>
                <small>{String(i + 1).padStart(2, "0")}</small>
                {item.label}
              </Link>
            ))}
          </nav>
          <Link href="/contact" className="aw-btn is-primary" onClick={closeMenu}>
            Start a project <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link href={user ? "/account" : "/login"} className="aw-btn is-ghost" onClick={closeMenu}>
            {user ? "Your account" : "Log in / Sign up"}
          </Link>
        </div>
      </dialog>
    </header>
  );
}
