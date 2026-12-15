"use client";

import Image from "next/image";

export function InteractivePhone() {
  return (
    <figure className="phone-device" aria-label="Scrollable mobile profile preview on a smartphone">
      <div className="phone-chassis">
        <span className="phone-btn-silent" aria-hidden="true" />
        <span className="phone-btn-vol-up" aria-hidden="true" />
        <span className="phone-btn-vol-down" aria-hidden="true" />
        <span className="phone-btn-power" aria-hidden="true" />

        <div className="phone-screen">
          <div className="phone-notch" aria-hidden="true">
            <span className="phone-camera-lens" />
          </div>

          <div
            className="phone-scroll-area is-profile"
            tabIndex={0}
            aria-label="Scrollable mobile profile content"
          >
            <div className="phone-profile">
              <header className="phone-profile-hero">
                <div className="phone-profile-avatar">
                  <Image
                    src="/images/linkedin-profile/profile-photo-mobile.jpg"
                    alt="Nimsara Weerasinghe"
                    width={160}
                    height={160}
                    className="phone-profile-avatar-img"
                    priority
                  />
                </div>
                <h2 className="phone-profile-name">Nimsara Weerasinghe</h2>
                <p className="phone-profile-subtitle">
                  Computing &amp; Information Systems Undergraduate · SUSL
                </p>
              </header>

              <section className="phone-profile-section" aria-labelledby="phone-about-heading">
                <h3 className="phone-profile-heading" id="phone-about-heading">
                  About me
                </h3>
                <p className="phone-profile-copy">
                  I’m an undergraduate at Sabaragamuwa University of Sri Lanka, interested in data
                  analytics, mobile development, and full-stack applications.
                </p>
              </section>

              <section className="phone-profile-section" aria-labelledby="phone-education-heading">
                <h3 className="phone-profile-heading" id="phone-education-heading">
                  Education
                </h3>
                <p className="phone-profile-degree">
                  BSc (Hons) Computing &amp; Information Systems
                </p>
                <p className="phone-profile-meta">
                  Sabaragamuwa University of Sri Lanka · 2024–Present
                </p>
              </section>

              <section className="phone-profile-section" aria-labelledby="phone-focus-heading">
                <h3 className="phone-profile-heading" id="phone-focus-heading">
                  Focus
                </h3>
                <p className="phone-profile-focus">Data · Mobile · Fullstack</p>
              </section>
            </div>
          </div>

          <div className="phone-home-indicator" aria-hidden="true" />
        </div>
      </div>
    </figure>
  );
}
