import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms for Alderwell Creative's website, agency services, library plans and accounts.",
  alternates: { canonical: "/terms" },
};

const SECTIONS: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <p>
        These terms apply when you use this website, create an account, use the Library or hire Alderwell Creative (&quot;we&quot;, &quot;us&quot;) for a project. By using the site you agree to them. Each client project also has its own written proposal; if the proposal and these terms
        disagree, the proposal wins for that project.
      </p>
    ),
  },
  {
    id: "services",
    title: "Agency services",
    body: (
      <>
        <h3>Quotes and proposals</h3>
        <p>We quote each project individually. A proposal sets out the scope, deliverables, timeline, price and payment schedule. Quotes are valid for 30 days unless the proposal says otherwise.</p>
        <h3>Payments</h3>
        <p>Projects usually start with a deposit, followed by payments at agreed milestones, as set out in each proposal. Work begins once the deposit is received. Late payments may pause the work.</p>
        <h3>Approvals and changes</h3>
        <p>We share work for your review at agreed points. Your written approval (email is fine) moves the project to the next stage. Requests outside the agreed scope are quoted separately before we do them.</p>
        <h3>Ownership</h3>
        <p>When the project is paid in full, you own the final deliverables made for you, such as your logo, website design and code. Until then, we keep ownership. We keep the right to show the work in our portfolio unless we agree otherwise in writing. Third-party items, such as fonts, stock images or software licences, stay under their own licences.</p>
      </>
    ),
  },
  {
    id: "library",
    title: "Library and plans",
    body: (
      <>
        <p>
          The Library (images, video, templates, demo sites and prompts) is in preview: accounts, downloads and payments are not live yet. When they open, Free items will be available with a free account, and Pro items with a paid plan. What you may do with each item is set
          out in the <Link href="/license">License</Link>.
        </p>
        <ul>
          <li>Paid plans are subscriptions that renew automatically each billing period until cancelled.</li>
          <li>You can cancel at any time from your account. You keep access until the end of the period you have paid for.</li>
          <li>Prices are shown before you pay and may change for future periods with advance notice.</li>
          <li>
            Refunds follow our <Link href="/refund-policy">Refund Policy</Link>.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "accounts",
    title: "Accounts",
    body: (
      <ul>
        <li>You must be at least 16 and give accurate information.</li>
        <li>Keep your login details private. You are responsible for activity on your account.</li>
        <li>One account is for one person; team seats are available on the Business plan.</li>
        <li>We may suspend accounts that break these terms, for example by sharing downloads publicly.</li>
      </ul>
    ),
  },
  {
    id: "use",
    title: "Acceptable use",
    body: (
      <>
        <p>Do not use the site, the Library or our AI assistant to:</p>
        <ul>
          <li>break the law or infringe anyone&apos;s rights;</li>
          <li>create misleading, hateful, harassing or sexually explicit content;</li>
          <li>attack, overload, scrape or try to break into the site;</li>
          <li>resell or redistribute Library items in ways the License does not allow.</li>
        </ul>
      </>
    ),
  },
  {
    id: "concepts",
    title: "Concept projects",
    body: (
      <p>
        The eight portfolio brands — VELMORA Skin, Ember &amp; Oak, NORTHVALE, AXENT Audio, Westhaven Estates, FORGE Athletics, AUREVANT and ClarityOS — are fictional concept projects created by Alderwell Creative. They are not clients. Their demo websites use sample content:
        products, prices, addresses and data are illustrative, and their forms and carts do not send or sell anything.
      </p>
    ),
  },
  {
    id: "ai",
    title: "AI-generated content",
    body: (
      <p>
        Some images, scenes and drafts on this site and in the Library are made with the help of AI tools and reviewed by people. AI output can contain mistakes, and similar output may exist elsewhere. Review anything you use before publishing it. See our{" "}
        <Link href="/ai-policy">AI Use Policy</Link>.
      </p>
    ),
  },
  {
    id: "ip",
    title: "Our content and trademarks",
    body: <p>The Alderwell Creative name, logo, imagery and site design belong to Alderwell Creative. Apart from Library items used under the License, please do not reuse them without permission.</p>,
  },
  {
    id: "liability",
    title: "Warranties and liability",
    body: (
      <>
        <p>We work with care, but the website and the Library are provided &quot;as is&quot;, without warranties of any kind, to the extent the law allows.</p>
        <p>To the extent the law allows, we are not liable for indirect or consequential losses, such as lost profits or data. Our total liability for any claim is limited to the amount you paid us in the 12 months before the claim. Nothing here limits rights you have under consumer law that cannot be excluded.</p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: <p>We may update these terms. We will change the date at the top and, for significant changes, tell account holders before they take effect. Continuing to use the site after that means you accept the new terms.</p>,
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of <span className="aw-legal-flag">[to be confirmed]</span>. Before going to court, we will both try to resolve any dispute by talking to each other in good faith.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      id="terms-title"
      path="/terms"
      title="Terms of Service"
      intro={<p>The rules for using this website, working with us on a project, and using the Library and its plans.</p>}
      sections={SECTIONS}
    />
  );
}
