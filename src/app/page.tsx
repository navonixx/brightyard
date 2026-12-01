import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Camera, Clapperboard, Globe, MonitorSmartphone, Plus } from "lucide-react";
import { SiteHeader } from "@/components/home/site-header";
import { WebsiteShowcase } from "@/components/home/website-showcase";
import { MotionSystem } from "@/components/home/motion-system";
import { PhotoStudio } from "@/components/home/photo-studio";
import { InquiryForm } from "@/components/inquiry-form";
import { LogoMark } from "@/components/logo";
import { BrowserRender } from "@/components/site-render";
import { BRAND } from "@/lib/brand";
import { DEMOS, getDemo, type Demo } from "@/lib/demos";
import { CAMPAIGNS, SHOWREEL } from "@/lib/portfolio";
import styles from "./home.module.css";

const featured = [
  getDemo("greenline-lawn")!,
  getDemo("oak-and-ember")!,
  getDemo("noir-hair-studio")!,
] as const;
const moreDemos = DEMOS.filter((demo) => !featured.some(({ slug }) => slug === demo.slug));

const services = [
  { icon: MonitorSmartphone, name: "Website design", description: "Mobile-first websites that make it easy to call, book, or ask for a quote.", href: "#websites", link: "Explore websites" },
  { icon: Camera, name: "Product photography", description: "Product, lifestyle and detail imagery art-directed as one campaign for your brand.", href: "#photography", link: "Explore photography" },
  { icon: Clapperboard, name: "Video & motion", description: "Short-form reels and widescreen ads designed to work together across your channels.", href: "#video", link: "Watch our work" },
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

function ProjectCard({ demo, index }: { demo: Demo; index: number }) {
  const photo = demo.images[0];

  return (
    <Link
      href={`/demo/${demo.slug}`}
      className={styles.projectCard}
      aria-label={`Open ${demo.businessName} demo`}
      data-reveal="card"
      data-tilt
      style={{ "--card-delay": `${index * 110}ms` } as CSSProperties}
    >
      <div className={styles.projectImage}>
        <Image
          src={photo.url}
          alt={photo.alt}
          fill
          sizes="(max-width: 40rem) 94vw, (max-width: 64rem) 46vw, 410px"
          className={styles.cover}
        />
        <span className={styles.projectTag}>{demo.industry}</span>
      </div>
      <div className={styles.projectInfo}>
        <div>
          <h3>{demo.businessName}</h3>
          <p>{demo.blurb}</p>
        </div>
        <span className={styles.projectLink} aria-hidden="true">View demo</span>
      </div>
    </Link>
  );
}

function showcaseProject(demo: Demo) {
  return {
    slug: demo.slug,
    name: demo.businessName,
    industry: demo.industry,
    preview: (
      <div className={styles.previewScene}>
        <div className={styles.previewBrowser}>
          <BrowserRender data={demo} url={`/demo/${demo.slug}`} initialZoom={0.37} shadow={false} />
        </div>
        <div className={styles.previewPhone} aria-hidden="true">
          <Image src={demo.images[0].url} alt="" fill sizes="150px" className={styles.cover} />
          <div>
            <span>{demo.businessName}</span>
            <strong>{demo.sample?.headline}</strong>
          </div>
        </div>
      </div>
    ),
  };
}

export default function Home() {
  return (
    <div className={styles.home}>
      <MotionSystem />
      <a href="#main-content" className={styles.skip}>Skip to content</a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <section className={styles.hero} aria-labelledby="home-title">
          <div className={styles.heroOrbOne} aria-hidden="true" />
          <div className={styles.heroOrbTwo} aria-hidden="true" />
          <div className={`${styles.wrap} ${styles.heroGrid}`}>
            <div className={styles.heroCopy} data-reveal="hero-copy">
              <p className={styles.kicker}>Websites, photography &amp; motion</p>
              <h1 id="home-title">
                <span className={styles.heroLine}><span>Look as good</span></span>
                <span className={styles.heroLine}><span>online as <em>you are.</em></span></span>
              </h1>
              <p className={styles.heroIntro}>
                Websites, photos and films for independent businesses. See your first project for free, then pay what you feel it’s worth.
              </p>
              <div className={styles.heroActions}>
                <a href="#start" className={`${styles.button} ${styles.primary}`}>Get my free preview</a>
                <a href="#websites" className={`${styles.button} ${styles.secondary}`}>Explore our work</a>
              </div>
            </div>
            <WebsiteShowcase projects={[
              showcaseProject(featured[0]),
              showcaseProject(featured[1]),
              showcaseProject(featured[2]),
            ]} />
          </div>
        </section>

        <div className={styles.motionStrip} aria-label="Creative services">
          <div>
            {[0, 1].map((copy) => (
              <span key={copy} aria-hidden={copy === 1 ? "true" : undefined}>
                Websites <i /> Films <i /> Photography <i /> Brand worlds <i /> Social motion <i />
              </span>
            ))}
          </div>
        </div>

        <section id="websites" className={`${styles.wrap} ${styles.section}`}>
          <div className={styles.sectionHeading} data-reveal="heading">
            <div>
              <p className={styles.kicker}>Selected website work</p>
              <h2>See what we build.</h2>
            </div>
            <p>Explore working concept sites for local businesses and see how each one looks on your phone.</p>
          </div>
          <div className={styles.projectGrid}>
            {featured.map((demo, index) => <ProjectCard key={demo.slug} demo={demo} index={index} />)}
          </div>
          <div className={styles.moreWork}>
            <span>More live demos</span>
            {moreDemos.map((demo) => (
              <Link key={demo.slug} href={`/demo/${demo.slug}`}>
                <Globe size={15} aria-hidden="true" /> {demo.businessName}
              </Link>
            ))}
          </div>
        </section>

        <div className={styles.dark}>
          <section id="video" className={`${styles.wrap} ${styles.reelSection}`}>
            <div className={styles.reelHeading} data-reveal="heading">
              <p className={styles.kicker}>Video &amp; motion</p>
              <h2>See the<br /> work move.</h2>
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
                <h2>Campaigns up close.</h2>
              </div>
              <p>Pick a brand to explore its hero imagery, ad creatives, lifestyle photos and details.</p>
            </div>
            <PhotoStudio campaigns={CAMPAIGNS} />
          </section>
        </div>

        <section id="services" className={`${styles.wrap} ${styles.section}`}>
          <div className={styles.sectionHeading} data-reveal="heading">
            <div>
              <p className={styles.kicker}>Services</p>
              <h2>What can we<br /> make for you?</h2>
            </div>
            <p>Bring us a single project or a campaign that spans your website, ads and social channels.</p>
          </div>
          <div className={styles.serviceGrid}>
            {services.map(({ icon: Icon, name, description, href, link }) => (
              <article key={name} className={styles.service} data-reveal="card">
                <Icon size={32} strokeWidth={1.6} aria-hidden="true" />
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
              <h2>See it first.<br /><em>Pay what feels fair.</em></h2>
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
            <p className={styles.kicker}>FAQ</p>
            <h2>Good questions.</h2>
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
              <p className={styles.kicker}>Start a project</p>
              <h2>Let’s make<br /> something <em>yours.</em></h2>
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
