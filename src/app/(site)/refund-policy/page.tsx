import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "Refunds and cancellations for Alderwell Creative subscriptions, digital products and agency projects.",
  alternates: { canonical: "/refund-policy" },
};

const SECTIONS: LegalSection[] = [
  {
    id: "subscriptions",
    title: "Subscriptions (Pro and Business)",
    body: (
      <ul>
        <li>You can cancel at any time from your account. Your plan stays active until the end of the period you have paid for, and you will not be charged again.</li>
        <li>If you cancel within 14 days of your first payment and have not downloaded any Pro items, we will refund that payment in full.</li>
        <li>Renewal payments are not refunded once a new period has started, except where the law requires it.</li>
        <li>If you were charged by mistake — for example twice — tell us and we will refund the extra charge.</li>
      </ul>
    ),
  },
  {
    id: "digital",
    title: "Digital products",
    body: (
      <>
        <p>Because digital files cannot be returned, one-off digital products (such as template or prompt packs) are not refundable once downloaded.</p>
        <p>If a file is broken, missing or clearly not as described, contact us within 14 days of purchase. We will fix or replace it, or refund you if we cannot.</p>
      </>
    ),
  },
  {
    id: "projects",
    title: "Agency projects",
    body: (
      <ul>
        <li>Deposits and milestone payments are set out in each project&apos;s proposal.</li>
        <li>If a project is cancelled, work already completed and costs already committed (such as licences bought for you) are billable. Any amount paid beyond that is refunded.</li>
        <li>Deposits secure time in our schedule. Whether a deposit is refundable is stated in the proposal.</li>
      </ul>
    ),
  },
  {
    id: "how",
    title: "How to request a refund",
    body: (
      <>
        <p>Email us from the address on your account or order with the order details and the reason. Approved refunds go back to the original payment method; how long they take to appear depends on your bank or card provider.</p>
        <p>
          Payments are not live yet. This policy will apply from the day they open. See also our <Link href="/terms">Terms of Service</Link>.
        </p>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your legal rights",
    body: <p>Nothing in this policy limits rights you have under the consumer law of your country.</p>,
  },
];

export default function RefundPolicyPage() {
  return (
    <LegalPage
      id="refund-title"
      path="/refund-policy"
      title="Refund Policy"
      intro={<p>How cancellations and refunds work for Library plans, digital products and agency projects.</p>}
      sections={SECTIONS}
    />
  );
}
