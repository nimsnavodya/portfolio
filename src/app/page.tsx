import Image from "next/image";
import { AboutStatsGrid } from "@/components/about-stats-grid";
import { DeviceShowcaseMotion } from "@/components/device-showcase-motion";
import { HeroScrollHint } from "@/components/hero-scroll-hint";
import { HomeAboutSection } from "@/components/home-about-section";
import { HomeAuraCareShowcase } from "@/components/home-auracare-showcase";
import { HomeCampusPothaShowcase } from "@/components/home-campuspotha-showcase";
import { HomeContactSection } from "@/components/home-contact-section";
import { HomeReverseTransitionController } from "@/components/home-reverse-transition";
import { HomeSharevelShowcase } from "@/components/home-sharevel-showcase";
import { InteractivePhone } from "@/components/interactive-phone";
import { LaptopSquareToWheel } from "@/components/laptop-square-to-wheel";

export default function HomePage() {
  return (
    <>
      {/* Keep future home sections inside this wrapper so the device scene continues through them. */}
      <div className="device-scroll-track">
        <section className="device-hero" aria-label="Portfolio devices">
          <DeviceShowcaseMotion>
            <figure className="laptop-device" role="group" aria-label="Orange laptop showing Square-to-Wheel animation">
              <Image
                src="/images/laptop-device-orange.webp"
                alt=""
                width={1384}
                height={904}
                quality={85}
                sizes="(max-width: 1120px) 84vw, 900px"
                preload
              />
              <LaptopSquareToWheel />
            </figure>

            <InteractivePhone />
          </DeviceShowcaseMotion>
          <HeroScrollHint />
        </section>

        <section className="home-about-screen" aria-labelledby="home-about-title">
          <div className="home-about-inner">
            <div className="home-about-intro">
              <h1 className="home-about-title" id="home-about-title">About me</h1>
            </div>

            <AboutStatsGrid />
          </div>
        </section>

        <div className="home-scroll-spacer" aria-hidden="true" />

        <div className="home-projects-about-band">
          <div className="home-bio-backdrop" aria-hidden="true" />
          <div className="home-contact-backdrop" aria-hidden="true" />
          <HomeAuraCareShowcase />

          <HomeSharevelShowcase />

          <HomeCampusPothaShowcase />

          <HomeAboutSection />

          <HomeContactSection />
        </div>
        <HomeReverseTransitionController />
      </div>
    </>
  );
}
