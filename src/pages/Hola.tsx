import { lazy, Suspense, useEffect } from "react";
import { getCountryCode } from "@/lib/geoLocation";
import { trackPageVisit } from "@/lib/visitTracking";
import Navbar from "@/components/funnel/Navbar";
import HeroHola from "@/components/funnel/HeroHola";
import StickyMobileCTA from "@/components/funnel/StickyMobileCTA";
import { StickyCtaProvider } from "@/components/funnel/StickyCtaContext";

const ExitIntentPopup = lazy(() => import("@/components/funnel/ExitIntentPopup"));
const SocialProofToasts = lazy(() => import("@/components/funnel/SocialProofToasts"));
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

const Consequence = lazy(() => import("@/components/funnel/Consequence"));
const Problem = lazy(() => import("@/components/funnel/Problem"));
const About = lazy(() => import("@/components/funnel/About"));
const OfferIncludes = lazy(() => import("@/components/funnel/OfferIncludes"));
const Modules = lazy(() => import("@/components/funnel/Modules"));
const Instructor = lazy(() => import("@/components/funnel/Instructor"));
const Testimonials = lazy(() => import("@/components/funnel/Testimonials"));
const Bonuses = lazy(() => import("@/components/funnel/Bonuses"));
const Pricing = lazy(() => import("@/components/funnel/Pricing"));
const FAQ = lazy(() => import("@/components/funnel/FAQ"));
const WhatsAppGroup = lazy(() => import("@/components/funnel/WhatsAppGroup"));
const FinalCTA = lazy(() => import("@/components/funnel/FinalCTA"));
const Footer = lazy(() => import("@/components/funnel/Footer"));

const SectionFallback = () => <div className="min-h-[200px]" />;

const LazySection = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<SectionFallback />}>{children}</Suspense>
);

const Hola = () => {
  useScrollReveal();

  useEffect(() => {
    void getCountryCode();
    void trackPageVisit();
  }, []);

  return (
    <StickyCtaProvider>
      <main className="min-h-screen bg-background">
        <Navbar />
        <HeroHola />
        <LazySection><Consequence /></LazySection>
        <LazySection><Problem /></LazySection>
        <LazySection><About /></LazySection>
        <LazySection><OfferIncludes /></LazySection>
        <LazySection><Modules /></LazySection>
        <LazySection><Instructor /></LazySection>
        <LazySection><Testimonials /></LazySection>
        <LazySection><Bonuses /></LazySection>
        <LazySection><Pricing /></LazySection>
        <LazySection><FAQ /></LazySection>
        <LazySection><WhatsAppGroup /></LazySection>
        <LazySection><FinalCTA /></LazySection>
        <Suspense fallback={null}><Footer /></Suspense>
        <StickyMobileCTA />
        <Suspense fallback={null}><ExitIntentPopup /></Suspense>
        <Suspense fallback={null}><SocialProofToasts /></Suspense>
      </main>
    </StickyCtaProvider>
  );
};

export default Hola;
