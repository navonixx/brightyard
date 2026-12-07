import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "The cookies and browser storage the Alderwell Creative website uses, and how to control them.",
  alternates: { canonical: "/cookies" },
};

const SECTIONS: LegalSection[] = [
  {
    id: "now",
    title: "What we use today",
    body: (
      <>
        <p>The site uses only essential browser storage. There are no advertising, analytics or cross-site tracking cookies.</p>
        <ul>
          <li>
            <strong>Intro flag</strong> (session storage): remembers that you have seen the opening animation, so it does not replay on every page. Cleared when you close the tab.
          </li>
          <li>
            <strong>Store cart</strong> (local storage): keeps the items you add to the cart on this device until you send or clear it. It never leaves your browser unless you send it with an enquiry.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "later",
    title: "What may be added",
    body: (
      <ul>
        <li>
          <strong>Sign-in cookies</strong> when accounts open: essential cookies that keep you logged in securely.
        </li>
        <li>
          <strong>Payment cookies</strong> set by our payment processor during checkout, for fraud prevention.
        </li>
        <li>
          <strong>Analytics</strong>, to understand which pages are useful: only with your consent, which you can withdraw at any time. We will ask before setting any.
        </li>
      </ul>
    ),
  },
  {
    id: "control",
    title: "How to control them",
    body: (
      <>
        <p>You can clear or block cookies and site storage in your browser&apos;s settings. Blocking essential storage will reset your cart and, once accounts open, sign you out.</p>
        <p>
          For how we handle personal information more broadly, see the <Link href="/privacy">Privacy Policy</Link>.
        </p>
      </>
    ),
  },
];

export default function CookiesPage() {
  return (
    <LegalPage
      id="cookies-title"
      path="/cookies"
      title="Cookie Policy"
      intro={<p>What this website stores in your browser, why, and how you can control it.</p>}
      sections={SECTIONS}
    />
  );
}
