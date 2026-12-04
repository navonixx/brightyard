import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BRANDS, FACE_VAR } from "@/data/site/brands";
import { pad2, scene } from "@/data/site/scenes";

/** Scene 28 — Live Website Demos: an index of the eight working concept sites. */
export function DemoIndex() {
  const s = scene(28);
  return (
    <div className="aw-shell aw-section aw-demos">
      <header>
        <p className="aw-slate" data-reveal="fade">
          <b>SC {pad2(s.id)}</b> {s.name}
        </p>
        <h3 className="aw-h2" data-reveal>
          {s.text.headline}
        </h3>
        <p className="aw-lead" data-reveal data-delay="0.1">
          {s.text.support}
        </p>
      </header>
      <ol className="aw-demo-list" data-stagger>
        {BRANDS.map((brand, i) => (
          <li key={brand.slug} style={{ "--d-bg": brand.theme.bg, "--d-ink": brand.theme.ink, "--d-accent": brand.theme.accent } as CSSProperties}>
            <Link href={`/demo/${brand.slug}`}>
              <small>{pad2(i + 1)}</small>
              <b style={{ fontFamily: FACE_VAR[brand.face] }}>{brand.name}</b>
              <span className="aw-demo-what">{brand.demo.title}</span>
              <span className="aw-demo-feat">{brand.demo.features.join(" · ")}</span>
              <ArrowUpRight size={22} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
