import Link from "next/link";
import { COMPANY, FOOTER_COMPANY, FOOTER_LIBRARY, FOOTER_SUPPORT, LEGAL } from "@/data/site/company";
import { SERVICES } from "@/data/site/services";
import { SiteLogo } from "./site-logo";

/** Footer year is fixed at build time by the caller so the page stays statically renderable. */
export function SiteFooter({ year }: { year: number }) {
  const columns = [
    { id: "ft-services", title: "Services", links: SERVICES.map((s) => ({ href: `/services/${s.slug}`, label: s.short })) },
    { id: "ft-library", title: "Library", links: FOOTER_LIBRARY },
    { id: "ft-company", title: "Company", links: FOOTER_COMPANY },
  ];
  return (
    <footer className="aw-footer">
      <div className="aw-shell">
        <div className="aw-footer-grid">
          <div className="aw-footer-brand">
            <Link href="/" aria-label="Alderwell Creative — home">
              <SiteLogo />
            </Link>
            <p>Websites, apps, brands, ad creatives and AI tools for growing businesses — plus a library you can use on your own.</p>
            <a className="aw-footer-mail" href={`mailto:${COMPANY.email}`}>
              {COMPANY.email}
            </a>
            <Link href="/contact" className="aw-btn is-light is-small aw-footer-cta">
              Start a project
            </Link>
          </div>
          {columns.map((c) => (
            <nav key={c.id} aria-labelledby={c.id}>
              <h2 id={c.id}>{c.title}</h2>
              <ul>
                {c.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div>
            <h2 id="ft-support">Support</h2>
            <ul aria-labelledby="ft-support">
              {FOOTER_SUPPORT.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
              {COMPANY.socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} rel="noopener noreferrer" target="_blank">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="aw-footer-base">
          <p>
            © {year} {COMPANY.name}. Portfolio brands are fictional concept projects.
          </p>
          <nav aria-label="Legal">
            <ul className="aw-footer-legal">
              {LEGAL.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
