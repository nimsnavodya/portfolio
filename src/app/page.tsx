import Image from "next/image";
import { DeviceShowcaseMotion } from "@/components/device-showcase-motion";
import { InteractivePhone } from "@/components/interactive-phone";

export default function HomePage() {
  return (
    <>
      <div className="device-scroll-track">
        <section className="device-hero" aria-label="Portfolio devices">
          <DeviceShowcaseMotion>
            <figure className="laptop-device" role="img" aria-label="Laptop displaying a portfolio website">
              <Image src="/images/laptop-device-front.png" alt="" width={1672} height={941} priority />
            </figure>

            <InteractivePhone />
          </DeviceShowcaseMotion>
        </section>
      </div>
    </>
  );
}
