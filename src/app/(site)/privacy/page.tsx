import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/legal-page";
import { COMPANY } from "@/data/site/company";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What information Alderwell Creative collects through this website, why, where it is kept, and your rights under US and EU/UK privacy law.",
  alternates: { canonical: "/privacy" },
};

const mail = <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>;

const SECTIONS: LegalSection[] = [
  {
    id: "collect",
    title: "What we collect",
    body: (
      <>
        <h3>Project enquiries</h3>
        <p>When you use the project form we receive what you type: your name, email, business name, website, the service you need, budget, timeline and description. If you send a store cart with an enquiry, we also receive the list of items in it.</p>
        <h3>Accounts (opening soon)</h3>
        <p>When accounts open, signing up will collect your name and email address. If you sign up with email, we store a securely hashed version of your password, never the password itself. If you sign in with Google, we receive your name, email and profile picture from Google and no password.</p>
        <h3>Library activity (opening soon)</h3>
        <p>With an account, we will record what you download and save as a favourite, so you can find it again and so we can apply your plan&apos;s limits and licence.</p>
        <h3>Payments (once live)</h3>
        <p>Payments will be handled by a third-party payment processor. We receive confirmation of the payment, the plan or item bought and a billing country. We never see or store your full card number.</p>
        <h3>AI assistant conversations (once live)</h3>
        <p>When the help assistant is live, the messages you send it are processed to produce answers and kept so we can review quality and follow up when you ask for a person.</p>
        <h3>Technical data</h3>
        <p>Our hosting provider keeps standard server logs, such as IP address, browser type and the pages requested, to run the site and keep it secure.</p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use it",
    body: (
      <ul>
        <li>To reply to your enquiry and prepare a proposal.</li>
        <li>To run your account, deliver downloads and apply your licence.</li>
        <li>To process payments and keep the records the law requires.</li>
        <li>To answer support requests, including through the help assistant.</li>
        <li>To keep the site secure and working.</li>
      </ul>
    ),
  },
  {
    id: "never",
    title: "What we never do",
    body: (
      <ul>
        <li>We do not sell or rent your personal information.</li>
        <li>We do not use advertising or cross-site tracking cookies.</li>
        <li>We do not add you to a marketing list without your clear consent, and every marketing email will have an unsubscribe link.</li>
        <li>We do not use your files, enquiries or conversations to train AI models without your permission.</li>
      </ul>
    ),
  },
  {
    id: "where",
    title: "Where it is kept and who helps us",
    body: (
      <>
        <p>Enquiries and account data are stored in our private database. Enquiries may also be copied to the studio&apos;s email inbox. Your store cart is stored only in your own browser until you send it.</p>
        <p>We use a small number of service providers to run the site: website hosting, the database, email, and — once live — a payment processor and an AI model provider for the help assistant. They process data only on our instructions. Some of them may store data outside your country, including in the United States.</p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and browser storage",
    body: (
      <p>
        The site uses only what it needs to work, such as remembering your cart. See the <Link href="/cookies">Cookie Policy</Link> for the full list.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <ul>
        <li>Enquiries that do not become projects: up to 24 months, then deleted.</li>
        <li>Client project records: for as long as the law requires for business and tax records.</li>
        <li>Accounts: until you delete your account; download history is removed with it.</li>
        <li>Server logs: kept for a short period by our hosting provider.</li>
      </ul>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>Wherever you live, you can ask us to show you, correct, export or delete the personal information we hold about you. Email {mail} and we will respond within the time the law allows.</p>
        <h3>United States (including California)</h3>
        <p>Under laws such as the California Consumer Privacy Act (CCPA/CPRA), you have the right to know what we collect, to delete it, to correct it, and to opt out of its sale or sharing. We do not sell or share personal information for cross-context advertising. We will not treat you differently for using these rights.</p>
        <h3>European Union and United Kingdom</h3>
        <p>Under the GDPR and UK GDPR, our legal bases are: taking steps at your request before a contract (enquiries), performing a contract (accounts, plans and projects), legal obligations (records), and our legitimate interest in keeping the site secure. You may also object to or restrict processing, withdraw consent at any time, and complain to your local data protection authority.</p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: <p>This site is for businesses and adults. It is not directed at children under 13, and accounts are not available to anyone under 16. If you believe a child has sent us information, email {mail} and we will delete it.</p>,
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: <p>If we change how we handle personal information, we will update this page and the date at the top. Significant changes will also be shown on the site or emailed to account holders.</p>,
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      id="privacy-title"
      path="/privacy"
      title="Privacy Policy"
      intro={<p>This policy explains what information Alderwell Creative collects through this website, why we collect it, and the choices you have. It is written in plain language.</p>}
      sections={SECTIONS}
    />
  );
}
