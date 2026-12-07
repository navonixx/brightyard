"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, LayoutDashboard, Settings, Sparkles } from "lucide-react";

const ITEMS = [
  { href: "/account", label: "Overview", icon: LayoutDashboard },
  { href: "/account/favorites", label: "Favourites", icon: Heart },
  { href: "/account/plan", label: "Plan", icon: Sparkles },
  { href: "/account/settings", label: "Settings", icon: Settings },
];

export function AccountNav() {
  const path = usePathname();
  return (
    <nav className="aw-acct-nav" aria-label="Account">
      {ITEMS.map((i) => (
        <Link key={i.href} href={i.href} aria-current={path === i.href ? "page" : undefined}>
          <i.icon size={18} aria-hidden="true" />
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
