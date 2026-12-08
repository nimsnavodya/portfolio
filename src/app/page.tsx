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

          <figure className="phone-device" aria-label="Mobile portfolio preview on a smartphone">
            <Image className="phone-shell" src="/images/phone-device-v2.png" alt="Phone displaying a mobile portfolio preview" width={1024} height={1536} priority />
          </figure>
          </DeviceShowcaseMotion>
        </section>
      </div>
    </>
  );
}
