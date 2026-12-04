import type { Metadata } from "next";
import { ChapterRail } from "@/components/cinematic/chapter-rail";
import { Motion } from "@/components/cinematic/motion";
import { Anatomy } from "@/components/chapters/anatomy";
import { Assembly } from "@/components/chapters/assembly";
import { Closing } from "@/components/chapters/closing";
import { Explore } from "@/components/chapters/explore";
import { Hero } from "@/components/chapters/hero";
import { Invitation } from "@/components/chapters/invitation";
import { Journey } from "@/components/chapters/journey";
import { Portfolio } from "@/components/chapters/portfolio";
import { BrandPromise } from "@/components/chapters/promise";
import { ServicesChapter } from "@/components/chapters/services";
import { ShopChapter } from "@/components/chapters/shop";
import "@/styles/site/home.css";

export const metadata: Metadata = {
  title: { absolute: "Alderwell Creative — Creativity, engineered to move brands forward" },
  description:
    "A digital creative agency for American businesses and modern brands. Websites, brand identity, product photography and content — explore eight concept projects and their working demo sites.",
  alternates: { canonical: "/" },
};

/** The cinematic homepage: nine chapters, thirty-seven scenes, in the order of the scene script. */
export default function Home() {
  return (
    <>
      <ChapterRail />
      <Hero />
      <Motion id="hero" className="aw-ch-hero" data-chapter="hero">
        <BrandPromise />
        <Explore />
        <Invitation />
      </Motion>
      <Journey />
      <Anatomy />
      <Portfolio />
      <Assembly />
      <ShopChapter />
      <ServicesChapter />
      <Closing />
    </>
  );
}
