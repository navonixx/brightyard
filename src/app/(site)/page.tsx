import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { Capabilities, ChatbotSection, FaqSection, FinalCta, LibrarySection, ProcessSection, ServicesSection, WorkSection } from "@/components/home/sections";
import "@/styles/site/home.css";

export const metadata: Metadata = {
  title: { absolute: "Alderwell Creative — websites, apps, branding and AI for growing businesses" },
  description:
    "Alderwell Creative designs and builds websites and apps, creates logos and brand identities, ad creatives, AI photos and videos, and AI chatbots — plus a library of images, templates and prompts.",
  alternates: { canonical: "/" },
};

/**
 * Homepage, one job per section: hero (live build) → what we make → services → selected work →
 * library → AI chatbots → process → FAQ → final call to action. Every section links to its full
 * page. No pricing here: services are priced one by one, and the plans belong to the Library.
 */
export default function Home() {
  return (
    <>
      <Hero />
      <Capabilities />
      <ServicesSection />
      <WorkSection />
      <LibrarySection />
      <ChatbotSection />
      <ProcessSection />
      <FaqSection />
      <FinalCta />
    </>
  );
}
