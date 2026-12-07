import Image from "next/image";
import { DeviceShowcaseMotion } from "@/components/device-showcase-motion";
import { LinkedInBottomNavigation, LinkedInProfileScreen } from "@/components/linkedin-profile-screen";

export default function HomePage() {
  return (
    <>
      <div className="device-scroll-track">
        <section className="device-hero" aria-label="Portfolio devices">
          <DeviceShowcaseMotion>
          <figure className="laptop-device" role="img" aria-label="Laptop displaying a portfolio website">
            <Image src="/images/laptop-device-front.png" alt="" width={1672} height={941} priority />
          </figure>

          <figure className="phone-device" aria-label="Scrollable LinkedIn profile preview on a smartphone">
            <Image className="phone-shell" src="/images/phone-device-v2.png" alt="" width={1024} height={1536} priority />
            <div className="phone-screen-window">
              <div className="linkedin-screen-scroll" role="region" aria-label="Scroll through Nimsara's LinkedIn profile" tabIndex={0}>
                <LinkedInProfileScreen showBottomNavigation={false} />
              </div>
              <LinkedInBottomNavigation className="is-fixed" />
            </div>
          </figure>
          </DeviceShowcaseMotion>
        </section>
      </div>
    </>
  );
}
