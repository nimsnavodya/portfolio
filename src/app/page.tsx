import Image from "next/image";
import { DeviceShowcaseMotion } from "@/components/device-showcase-motion";

export default function HomePage() {
  return (
    <>
      <div className="device-scroll-track">
        <section className="device-hero" aria-label="Portfolio devices">
          <DeviceShowcaseMotion>
          <figure className="laptop-device" role="img" aria-label="Laptop displaying a portfolio website">
            <Image src="/images/laptop-device-front.png" alt="" width={1672} height={941} priority />
          </figure>

          <figure className="phone-device" aria-label="Scrollable mobile portfolio preview on a smartphone">
            <div className="phone-visual">
              <div className="phone-frame" aria-hidden="true">
                <span className="phone-side-button phone-side-button--left" />
                <span className="phone-side-button phone-side-button--right" />
              </div>
              <div className="phone-screen-window">
                <div className="phone-preview-scroll" role="region" aria-label="Scrollable mobile portfolio preview" tabIndex={0}>
                  <div className="phone-preview-page">
                    <header className="phone-preview-header">
                      <span className="phone-preview-mark" aria-label="Nimsara">N</span>
                      <span className="phone-preview-menu" aria-hidden="true"><i /><i /><i /></span>
                    </header>
                    <p className="phone-preview-kicker">Software · Data · Mobile</p>
                    <h2 className="phone-preview-title">Thoughtful software, <em>made with purpose.</em></h2>
                    <p className="phone-preview-intro">Ideas, projects, and things I’m learning.</p>
                    <div className="phone-preview-feature">
                      <span className="phone-preview-flower" aria-hidden="true">
                        <svg viewBox="0 0 64 64"><path d="M32 31C23 23 23 13 32 5c9 8 9 18 0 26Zm1 1c8-9 18-9 26 0-8 9-18 9-26 0Zm-1 1c9 8 9 18 0 26-9-8-9-18 0-26Zm-1-1c-8 9-18 9-26 0 8-9 18-9 26 0Z" /></svg>
                      </span>
                      <span className="phone-preview-feature-label">Selected work</span>
                      <strong>AuraCare</strong>
                      <small>Mobile · Flutter</small>
                    </div>
                    <div className="phone-preview-projects">
                      <div><span><b>AuraCare</b><small>Mobile · Healthcare</small></span><i>↗</i></div>
                      <div><span><b>Farm platform</b><small>Web · Data</small></span><i>↗</i></div>
                    </div>
                    <p className="phone-preview-footer">Learning by building things.</p>
                  </div>
                </div>
              </div>
            </div>
          </figure>
          </DeviceShowcaseMotion>
        </section>
      </div>
    </>
  );
}
