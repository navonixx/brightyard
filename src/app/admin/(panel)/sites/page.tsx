import { redirect } from "next/navigation";

// "Before & After" became Hot Leads: each hot lead's page shows their site next to the one we built.
export default function SitesPage() {
  redirect("/admin/hot-leads");
}
