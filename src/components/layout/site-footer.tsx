import Link from "next/link";
import { BRANDS } from "@/data/site/brands";
import { COMPANY, NAV, SERVICE_LINES } from "@/data/site/company";
import { SiteLogo } from "./site-logo";

/** Footer year is fixed at build time by the caller so the page stays statically renderable. */
export function SiteFooter({ year }: { year: number }) {
  return (
    <footer className="aw-footer">
      <div className="aw-shell">
        <div className="aw-footer-grid">
          <div className="aw-footer-brand">
            <Link href="/" aria-label="Alderwell Creative — home">
              <SiteLogo />
            </Link>
            <p>A digital creative agency for American businesses and modern brands: websites, identity, photography and content.</p>
          </div>
          <nav aria-labelledby="ft-nav">
            <h2 id="ft-nav">Navigate</h2>
            <ul>
              <li>
                <Link href="/">Home</Link>
              </li>
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="ft-services">
            <h2 id="ft-services">Services</h2>
            <ul>
              {SERVICE_LINES.slice(0, 6).map((s) => (
                <li key={s}>
                  <Link href="/services">{s}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="ft-work">
            <h2 id="ft-work">Portfolio</h2>
            <ul>
              {BRANDS.map((b) => (
                <li key={b.slug}>
                  <Link href={`/work/${b.slug}`}>{b.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2>Contact</h2>
            <ul>
              <li>
                <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
              </li>
              <li>
                <Link href="/contact">Project enquiry form</Link>
              </li>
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
          <p>
            <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
