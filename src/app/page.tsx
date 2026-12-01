import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { SiteHeader } from "@/components/home/site-header";
import { CafeStory } from "@/components/home/cafe-story";
import { ProjectGallery } from "@/components/home/ribbon-studio";
import { MotionSystem } from "@/components/home/motion-system";
import { PhotoStudio } from "@/components/home/photo-studio";
import { InquiryForm } from "@/components/inquiry-form";
import { LogoMark } from "@/components/logo";
import { BRAND } from "@/lib/brand";
import { DEMOS, getDemo } from "@/lib/demos";
import { CAMPAIGNS, SHOWREEL } from "@/lib/portfolio";
import styles from "./home.module.css";

export const metadata = {
  title: "Alderwell Creative | Websites & creative for local businesses",
  description: "Explore working website concepts, photography and short films for independent US businesses. Request a free first preview for your business.",
};

const projects = ["oak-and-ember", "noir-hair-studio", "greenline-lawn", "maison-bakery", "forge-fitness"].map((slug) => {
  const demo = getDemo(slug)!;
  return { slug, name: demo.businessName, industry: demo.industry, headline: demo.sample!.headline, images: demo.images.slice(0, 3).map(({ url }) => url) };
});
const otherProjects = DEMOS.filter((demo) => !projects.some(({ slug }) => slug === demo.slug));

const services = [
  { image: "/showcase/yard.webp", name: "Website design", description: "Mobile-first websites that make it easy to call, book, or ask for a quote.", href: "#websites", link: "Explore websites" },
  { image: "/work/vellum-moss/01.webp", name: "Product photography", description: "Product, lifestyle and detail imagery art-directed as one campaign for your brand.", href: "#photography", link: "Explore photography" },
  { image: "/work/line-parish/01.webp", name: "Video & motion", description: "Short-form reels and widescreen ads designed to work together across your channels.", href: "#video", link: "Watch our work" },
];

const process = [
  { title: "Tell us about your business", description: "Share what you do, what you need, and what you want your customers to do next." },
  { title: "See your first project", description: "We get to work and send you something you can see or try. For websites, we aim to send your first preview within 48 hours." },
  { title: "Decide what it’s worth", description: "If you want to move forward, choose what feels fair. For websites, we’ll agree on the details and help put yours live." },
];

const faq = [
  { question: "Is the first project really free?", answer: "Yes. We create the first piece before you pay. That could be a working website preview, ad creatives, a marketing plan or the first screens of an app. If you want to move forward, pay what you feel it’s worth." },
  { question: "Can you redesign my current website?", answer: "Yes. Share your URL in the request form and tell us what you’d like to improve. You’ll get a separate preview to review before any changes to your live site." },
  { question: "Who owns my website and creative files?", answer: "You own your domain, website and finished creative files. If you’d like ongoing support, we can agree on that separately." },
  { question: "Can I use my own photos?", answer: "Absolutely. Send the images you want us to use. We can use suitable sample imagery in the first preview while you gather your photos." },
  { question: "How do photography, video and ads work?", answer: "Tell us about the product and where you’d like the campaign to run. We’ll propose a creative direction and make the first piece. If we manage an ad campaign, you pay the platforms directly for your ad spend." },
  { question: "Do I need a monthly plan?", answer: "You can work with us one project at a time. If you want ongoing edits, marketing or content, we’ll agree on the scope together." },
];

export default function Home() {
  return (
    <div className={styles.home}>
      <MotionSystem />
      <a href="#main-content" className={styles.skip}>Skip to content</a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <CafeStory />
        <ProjectGallery projects={projects} />
        {otherProjects.length > 0 && <nav aria-label="More website demos" className={styles.moreProjects}>
          {otherProjects.map((project) => <Link key={project.slug} href={`/demo/${project.slug}`}>Also explore {project.businessName}</Link>)}
        </nav>}

        <div className={styles.dark}>
          <section id="video" className={`${styles.wrap} ${styles.reelSection}`}>
            <div className={styles.reelHeading} data-reveal="heading">
              <p className={styles.kicker}>Video &amp; motion</p>
              <h2>One campaign, two cuts.</h2>
              <p>Campaign films for your website, plus vertical cuts for Instagram, TikTok and YouTube Shorts.</p>
              <a href="#photography" className={`${styles.button} ${styles.darkButton}`}>Explore campaign photography</a>
            </div>
            <figure className={styles.reelPlayer} data-reveal="media" data-tilt>
              <video src={SHOWREEL.src} poster={SHOWREEL.poster} aria-label="Alderwell Creative showreel" controls playsInline preload="none" />
              <figcaption>Studio showreel · Concept campaigns</figcaption>
            </figure>
            <details className={styles.reels}>
              <summary>Browse vertical reels <Plus size={19} aria-hidden="true" /></summary>
              <div className={styles.reelGrid}>
                {CAMPAIGNS.map((campaign) => (
                  <figure key={campaign.slug}>
                    <video src={campaign.reel} poster={campaign.reelPoster} aria-label={`${campaign.brand} vertical reel`} controls playsInline preload="none" />
                    <figcaption>{campaign.brand}</figcaption>
                  </figure>
                ))}
              </div>
            </details>
          </section>

          <section id="photography" className={styles.photoSection}>
            <div className={`${styles.wrap} ${styles.sectionHeading}`} data-reveal="heading">
              <div>
                <p className={styles.kicker}>Product photography</p>
                <h2>Inside a product shoot</h2>
              </div>
              <p>Pick a brand to explore its hero imagery, ad creatives, lifestyle photos and details.</p>
            </div>
            <PhotoStudio campaigns={CAMPAIGNS} />
          </section>
        </div>

        <section id="services" className={`${styles.wrap} ${styles.section}`}>
          <div className={styles.sectionHeading} data-reveal="heading">
            <div>
              <h2>What we can make for you</h2>
            </div>
            <p>Start with what your customers need: a place to book, a clear look at your product, or a film that shows your work.</p>
          </div>
          <div className={styles.serviceGrid}>
            {services.map(({ image, name, description, href, link }) => (
              <article key={name} className={styles.service} data-reveal="card">
                <div className={styles.servicePhoto}><Image src={image} alt="" fill sizes="(max-width: 640px) 92vw, 28vw" /></div>
                <h3>{name}</h3>
                <p>{description}</p>
                <a href={href}>{link}</a>
              </article>
            ))}
          </div>
          <div className={styles.serviceExtras}>
            <p><strong>Also available</strong> · Ad campaigns, copywriting, local SEO, social media, mobile apps, branding and email marketing.</p>
            <a href="#start">Tell us what you need</a>
          </div>
        </section>

        <section id="process" className={styles.processSection}>
          <div className={`${styles.wrap} ${styles.processGrid}`}>
            <div id="pay" data-reveal="heading">
              <p className={styles.kicker}>How it works</p>
              <h2>From your brief to your first preview</h2>
              <a href="#start" className={`${styles.button} ${styles.darkButton}`}>Start a project</a>
            </div>
            <ol className={styles.processList} data-reveal="list">
              {process.map(({ title, description }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="faq" className={`${styles.wrap} ${styles.section} ${styles.faq}`}>
          <div data-reveal="heading">
            <h2>Before you start</h2>
          </div>
          <div className={styles.questions} data-reveal="list">
            {faq.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question} <Plus size={20} aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="start" className={styles.startSection}>
          <div className={`${styles.wrap} ${styles.startGrid}`}>
            <div data-reveal="heading">
              <h2>Get your free preview</h2>
              <p>Tell us about your business and what you’d like to make. We’ll be in touch within a day.</p>
              <a href={`mailto:${BRAND.contactEmail}`}>{BRAND.contactEmail}</a>
            </div>
            <div data-reveal="form"><InquiryForm /></div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.wrap}>
          <div className={styles.footerTop}>
            <Link href="/" className={styles.wordmark}><LogoMark className="size-8" /> Alderwell<span>Creative</span></Link>
            <nav aria-label="Footer navigation">
              <a href="#websites">Websites</a>
              <a href="#video">Motion</a>
              <a href="#photography">Photography</a>
              <a href="#start">Contact</a>
            </nav>
          </div>
          <p>Website demos and campaigns are concept work for fictional businesses. Campaign imagery and video were produced with AI-assisted imaging.</p>
        </div>
      </footer>
    </div>
  );
}
