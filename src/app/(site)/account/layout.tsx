import type { Metadata } from "next";
import { AccountNav } from "@/components/account/account-nav";
import "@/styles/site/account.css";

export const metadata: Metadata = { title: { default: "Your account", template: "%s | Your account | Alderwell Creative" }, robots: { index: false, follow: false } };

/** The visitor dashboard: side navigation plus the page. Every page checks the session itself. */
export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <div className="aw-shell aw-page-top aw-acct">
      <AccountNav />
      <div className="aw-acct-main">{children}</div>
    </div>
  );
}
