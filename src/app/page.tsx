import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { InsideStudio } from "@/components/home/inside-studio";
import { DEMOS } from "@/lib/demos";
import { CAMPAIGNS } from "@/lib/portfolio";
import styles from "@/components/home/inside-studio.module.css";

export const metadata = {
  title: "Alderwell Creative | Websites, product photography & short films",
  description: "An independent creative studio for US small businesses. Explore working website previews, product campaigns and short films, or request your first project.",
};

export default function Home() {
  const websites = DEMOS.map(d => ({ name:d.businessName, note:d.industry, image:`/brand/demo-${d.slug}.webp`, alt:`Homepage preview for ${d.businessName}`, url:`/demo/${d.slug}` }));
  return <div className={styles.home}>
    <a className={styles.skip} href="#work">Skip to portfolio</a>
    <header className={styles.header}>
      <Link href="/" className={styles.brand}><LogoMark/> Alderwell <span>Creative</span></Link>
      <nav aria-label="Studio navigation"><a href="#work">Portfolio</a><a href="#start">Inquiries</a></nav>
    </header>
    <InsideStudio websites={websites} campaigns={CAMPAIGNS}/>
    <footer className={styles.footer}>Alderwell Creative <span>Independent creative studio</span></footer>
  </div>;
}
