import { Logo } from "@/components/logo";
import { ArrowUpRight } from "lucide-react";
import { ExplodedHero } from "@/components/home/exploded-hero";
import { Catalog } from "@/components/home/catalog";
import { demoCards } from "@/lib/studio-catalog";
import "./studio.css";

export const metadata = {
  title:
    "Alderwell Creative | Websites, branding & creative for small businesses",
  description:
    "Explore live website demos, brand identities and product campaigns for independent businesses. Bring your brief to Alderwell Creative.",
};

export default function Home() {
  return (
    <div className="ac-home" id="top">
      <a className="ac-skip" href="#work">
        Skip to live demos
      </a>
      <header className="ac-header">
        <div className="ac-shell">
          <a href="#top" aria-label="Alderwell Creative home">
            <Logo />
          </a>
          <nav aria-label="Main navigation">
            {[
              ["Live Demos", "work"],
              ["Industries", "industries"],
              ["Shop", "shop"],
              ["Services", "services"],
            ].map(([label, id]) => (
              <a key={id} href={"#" + id}>
                {label}
              </a>
            ))}
          </nav>
          <a className="ac-head-action" href="#start">
            Start a Project <ArrowUpRight size={16} />
          </a>
        </div>
      </header>
      <main>
        <ExplodedHero
          photos={[
            "/brand/orbit-pendant.webp",
            "/work/line-parish/04.webp",
            "/work/folio-relay/01.webp",
          ]}
        />
        <Catalog demos={demoCards} />
      </main>
      <footer className="ac-footer ac-shell">
        <a href="#top" aria-label="Alderwell Creative home">
          <Logo />
        </a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </div>
  );
}
