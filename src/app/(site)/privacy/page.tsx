import type { Metadata } from "next";
import { COMPANY } from "@/data/site/company";

export const metadata: Metadata = { title: "Privacy", description: "How Alderwell Creative handles the information you send through this website.", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <section className="aw-shell aw-page-top aw-section" aria-labelledby="privacy-title">
      <header className="aw-intro">
        <p className="aw-slate">
          <b>Legal</b> Privacy
        </p>
        <h1 id="privacy-title" className="aw-h1">
          Privacy
        </h1>
      </header>
      <div className="aw-prose">
        <p>This note explains what happens to information you give us through this website. It is written in plain language and covers this site only.</p>
        <h2>What we collect</h2>
        <ul>
          <li>What you type into the project enquiry form: your name, email, business name, website, the service, budget, timeline and description.</li>
          <li>If you send a shop cart with an enquiry, the list of sample products in it.</li>
          <li>Standard technical logs kept by our hosting provider, such as IP address and browser type, used to keep the site running and secure.</li>
        </ul>
        <h2>What we do with it</h2>
        <p>We use enquiry details only to reply to you about your project. We do not sell them, and we do not add you to a mailing list.</p>
        <h2>Where it is kept</h2>
        <p>Enquiries are stored in our private project database and may be copied to the studio&apos;s email inbox. Your shop cart is stored only in your own browser until you send it.</p>
        <h2>Cookies</h2>
        <p>The site does not use advertising or tracking cookies. Your browser stores your shop cart and whether you have seen the opening animation; you can clear these at any time.</p>
        <h2>Your choices</h2>
        <p>
          To see, correct or delete what you sent us, email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> and we will do it.
        </p>
      </div>
    </section>
  );
}
