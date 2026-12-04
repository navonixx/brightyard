import type { Metadata } from "next";
import { COMPANY } from "@/data/site/company";

export const metadata: Metadata = { title: "Terms", description: "Terms for using the Alderwell Creative website.", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <section className="aw-shell aw-page-top aw-section" aria-labelledby="terms-title">
      <header className="aw-intro">
        <p className="aw-slate">
          <b>Legal</b> Terms
        </p>
        <h1 id="terms-title" className="aw-h1">
          Terms of use
        </h1>
      </header>
      <div className="aw-prose">
        <p>By using this website you agree to these terms. They cover the website only; client projects are governed by their own written agreement.</p>
        <h2>Concept projects</h2>
        <p>
          The eight portfolio brands — VELMORA Skin, Ember &amp; Oak, NORTHVALE, AXENT Audio, Westhaven Estates, FORGE Athletics, AUREVANT and ClarityOS — are fictional concept
          projects created by Alderwell Creative. They are not clients. Their demo websites use sample content: products, prices, addresses and data are illustrative, and their
          forms and carts do not send or sell anything.
        </p>
        <h2>The shop</h2>
        <p>Shop listings are samples. No products are for sale yet and no payment is taken. When products become available, their price, licence and delivery terms will be shown before purchase.</p>
        <h2>Content and trademarks</h2>
        <p>The Alderwell Creative name, logo, imagery and site design belong to Alderwell Creative. Please do not reuse them without permission.</p>
        <h2>No warranty</h2>
        <p>We keep the site accurate and available, but it is provided as is, without warranties.</p>
        <h2>Contact</h2>
        <p>
          Questions about these terms: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
        </p>
      </div>
    </section>
  );
}
