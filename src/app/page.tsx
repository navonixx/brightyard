import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { InsideStudio } from "@/components/home/inside-studio";
import { DEMOS } from "@/lib/demos";
import { CAMPAIGNS } from "@/lib/portfolio";
import styles from "@/components/home/orbit.module.css";

export const metadata = {
  title: "Alderwell Creative | Websites, branding & ad creative",
  description: "An independent creative studio for US small businesses. Explore working website previews, product campaigns and short films, or request your first project.",
};

export default function Home() {
  const websites = DEMOS.map(d => ({ name:d.businessName, note:d.industry, image:`/brand/demo-${d.slug}.webp`, alt:`Homepage preview for ${d.businessName}`, url:`/demo/${d.slug}` }));
  return <div className={styles.home}>
    <a className={styles.skip} href="#work">Skip to portfolio</a>
    <header className={styles.header}>
      <Link href="/" className={styles.brand}><LogoMark/> Alderwell <span>Creative</span></Link>
      <nav aria-label="Studio navigation"><a href="#work">Selected Work</a><a href="#services">Services</a><a href="#start">Inquiries</a></nav>
    </header>
    <InsideStudio websites={websites} campaigns={[{
      slug:"midnight-pendant",brand:"Alderwell Creative",title:"Midnight Pendant",industry:"Lighting",
      story:"A studio concept for a pendant launch, from a rim-lit product photograph to paid placements and a vertical film.",
      accent:"#9b94ff",reel:"/brand/orbit-pendant-film.webm",reelPoster:"/brand/orbit-pendant-film.webp",
      shots:[{src:"/brand/orbit-campaign.webp",alt:"Midnight pendant and its campaign on illuminated frames",format:"16:9",kind:"Campaign hero"},{src:"/brand/orbit-identity.webp",alt:"The orbiting A on the identity grid and print card",format:"16:9",kind:"Brand identity"},{src:"/brand/orbit-advert.webp",alt:"Midnight pendant in paid-ad placements",format:"16:9",kind:"Paid-ad creative"}]
    }, ...CAMPAIGNS]}/>
    <footer className={styles.footer}>Alderwell Creative <span>Independent creative studio</span></footer>
  </div>;
}
