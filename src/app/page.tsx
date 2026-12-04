import { DeviceShowcaseMotion } from "@/components/device-showcase-motion";

export default function HomePage() {
  return (
    <>
      <div className="device-scroll-track">
        <section className="device-hero" aria-label="Portfolio devices">
          <DeviceShowcaseMotion>
          <figure className="laptop-device" role="img" aria-label="Laptop displaying a portfolio website">
            <div className="laptop-bezel">
              <div className="laptop-camera" />
              <div className="laptop-display">
                <div className="laptop-browser-bar" aria-hidden="true">
                  <span /><span /><span />
                  <div>nimsara.dev</div>
                </div>
                <div className="laptop-page" aria-hidden="true">
                  <div className="mock-site-header"><b>NW</b><span>Nimsara Weerasinghe</span><small>WORK&nbsp;&nbsp;&nbsp; ABOUT&nbsp;&nbsp;&nbsp; CONTACT</small></div>
                  <div className="laptop-copy">
                    <p className="mock-eyebrow">SOFTWARE · DATA · MOBILE</p>
                    <h1>Thoughtful<br />software, <em>made</em><br /><em>with purpose.</em></h1>
                    <div className="mock-projects"><span>AuraCare <i>Flutter</i></span><span>Farm platform <i>Web · Data</i></span></div>
                  </div>
                  <div className="laptop-orbit"><span /></div>
                </div>
              </div>
            </div>
            <div className="laptop-base"><span /></div>
          </figure>

          <figure className="phone-device" role="img" aria-label="Smartphone displaying a mobile portfolio screen">
            <div className="phone-screen">
              <div className="phone-status"><span>9:41</span><i>•••　▰</i></div>
              <div className="phone-notch" />
              <div className="phone-page" aria-hidden="true">
                <div className="phone-header"><b>NW</b><span>＋</span></div>
                <p className="mock-eyebrow">A LITTLE ABOUT ME</p>
                <h2>Ideas into<br /><em>useful things.</em></h2>
                <div className="phone-feature"><span>01 / MOBILE</span><strong>AuraCare</strong><i>Flutter · Dart</i><div className="phone-feature-mark">✳</div></div>
                <div className="phone-list"><span>Selected work</span><b>→</b></div>
                <div className="phone-list"><span>About Nimsara</span><b>→</b></div>
              </div>
              <div className="phone-home-indicator" />
            </div>
          </figure>
          </DeviceShowcaseMotion>
        </section>
      </div>
    </>
  );
}
