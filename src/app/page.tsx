import Image from "next/image";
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
              <Image src="/images/laptop-device-front.png" alt="" width={1672} height={941} priority />
            </figure>

            <InteractivePhone />
          </DeviceShowcaseMotion>
        </section>

        <section className="home-about-screen" aria-labelledby="home-about-title">
          <div className="home-about-inner">
            <div className="home-about-intro">
              <p className="eyebrow">A little about me · SUSL</p>
              <h1 className="home-about-title" id="home-about-title">Curious about how <em>useful software</em> comes together.</h1>
              <p className="home-about-copy">I’m Nimsara, a Computing and Information Systems undergraduate at Sabaragamuwa University of Sri Lanka. Through collaborative projects, I’ve explored mobile and web development while building my foundations in data management and analytics.</p>
            </div>

            <div className="home-about-grid">
              <article className="home-about-card">
                <span className="home-about-index">01 / MOBILE</span>
                <h2>Flutter &amp; Dart</h2>
                <p>AuraCare, a collaborative healthcare mobile application.</p>
              </article>
              <article className="home-about-card">
                <span className="home-about-index">02 / WEB</span>
                <h2>Web platforms</h2>
                <p>A collaborative farm management platform using Next.js and MongoDB.</p>
              </article>
              <article className="home-about-card">
                <span className="home-about-index">03 / DATA</span>
                <h2>Data systems</h2>
                <p>Developing my foundations in SQL, MongoDB, analytics, and data engineering.</p>
              </article>
            </div>
          </div>
        </section>
        <div className="home-scroll-spacer" aria-hidden="true" />
      </div>
    </>
  );
}
