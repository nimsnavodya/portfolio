import Image from "next/image";
import Link from "next/link";
import { AboutStatsGrid } from "@/components/about-stats-grid";
import { DeviceShowcaseMotion } from "@/components/device-showcase-motion";
import { InteractivePhone } from "@/components/interactive-phone";

export default function HomePage() {
  return (
    <>
      {/* Keep future home sections inside this wrapper so the device scene continues through them. */}
      <div className="device-scroll-track">
        <section className="device-hero" aria-label="Portfolio devices">
          <DeviceShowcaseMotion>
            <figure className="laptop-device" role="img" aria-label="Laptop displaying a portfolio website">
              <Image src="/images/laptop-device-mono.png" alt="" width={1672} height={941} priority />
            </figure>

            <InteractivePhone />
          </DeviceShowcaseMotion>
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

        <section className="home-project-showcase" aria-labelledby="home-auracare-title">
          <div className="home-project-inner">
            <div className="home-project-card">
              <Link
                href="/work/auracare"
                className="home-project-media-link"
                aria-label="Open AuraCare project"
              >
                <figure className="home-project-media">
                  <Image
                    src="/images/auracare-hero-transparent.png"
                    alt="AuraCare healthcare mobile application home dashboard displaying Hello, Nimsara!, reminder status, quick actions, and Emergency SOS"
                    width={3344}
                    height={1882}
                    quality={95}
                    preload
                    loading="eager"
                    fetchPriority="high"
                    sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1550px) 76vw, calc(118vw - 650px)"
                    className="home-project-hero-img"
                  />
                </figure>
              </Link>
              <Link href="/work/auracare" className="home-project-copy">
                <h2 className="home-project-title" id="home-auracare-title">AuraCare</h2>
                <p className="home-project-subtitle">Healthcare mobile application</p>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
