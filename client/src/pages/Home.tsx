/**
 * WALILIENS — single-page cinematic journey.
 * Meknès → digital systems → AI → futuristic architecture → space.
 * Style: Cinematic Dark Luxury (see ideas.md). Scroll architecture in lib/scrollManager.
 */
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { onOpenContact } from "@/lib/contactEvent";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Preloader from "@/components/layout/Preloader";
import ScrollProgress from "@/components/layout/ScrollProgress";
import CustomCursor from "@/components/ui/CustomCursor";
import Hero from "@/components/sections/Hero";
import Services from "@/components/sections/Services";
import Work from "@/components/sections/Work";
import TrustSignals from "@/components/sections/TrustSignals";
import { initSmoothScroll, destroySmoothScroll } from "@/lib/scrollManager";

const Vision = lazy(() => import("@/components/sections/Vision"));
const DigitalWorlds = lazy(() => import("@/components/sections/DigitalWorlds"));
const Process = lazy(() => import("@/components/sections/Process"));
const Team = lazy(() => import("@/components/sections/Team"));
const SpaceCTA = lazy(() => import("@/components/sections/SpaceCTA"));
const ContactModal = lazy(() => import("@/components/ui/ContactModal"));

const INTRO_SESSION_KEY = "waliliens:intro-seen";

function SectionFallback() {
  return <div className="min-h-[40vh] bg-[#02060A]" aria-hidden="true" />;
}

export default function Home() {
  const [contactOpen, setContactOpen] = useState(false);
  const [contactService, setContactService] = useState<string>();
  const [loaded, setLoaded] = useState(() => {
    if (typeof window === "undefined") return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    try {
      return window.sessionStorage.getItem(INTRO_SESSION_KEY) === "1";
    } catch {
      return false;
    }
  });

  const finishIntro = useCallback(() => {
    setLoaded(true);
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Storage can be unavailable in hardened/private browser modes.
    }
  }, []);

  useEffect(() => {
    initSmoothScroll();
    return () => destroySmoothScroll();
  }, []);

  useEffect(
    () =>
      onOpenContact(service => {
        setContactService(service);
        setContactOpen(true);
      }),
    []
  );

  return (
    <div className="relative min-h-screen bg-[#02060A] text-foreground">
      {!loaded && <Preloader onDone={finishIntro} />}
      <div className="w-motion">
        <div className="w-grain" aria-hidden />
        <CustomCursor />
        <Navbar />
        <ScrollProgress />
        <main>
          <Hero />
          <TrustSignals />
          <Suspense fallback={<SectionFallback />}>
            <Vision />
          </Suspense>
          <Services />
          <Work />
          <Suspense fallback={<SectionFallback />}>
            <DigitalWorlds />
          </Suspense>
          <Suspense fallback={<SectionFallback />}>
            <Process />
          </Suspense>
          <Suspense fallback={<SectionFallback />}>
            <Team />
          </Suspense>
          <Suspense fallback={<SectionFallback />}>
            <SpaceCTA />
          </Suspense>
        </main>
        <Footer />
        {contactOpen && (
          <Suspense
            fallback={
              <div
                className="fixed inset-0 z-[80] grid place-items-center bg-[#02060A]/80 font-display text-[10px] tracking-[0.3em] text-cyan-200 backdrop-blur-sm"
                role="status">
                PREPARING CONTACT…
              </div>
            }>
            <ContactModal
              open
              onOpenChange={setContactOpen}
              initialService={contactService}
            />
          </Suspense>
        )}
      </div>
    </div>
  );
}
