"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type MouseEvent } from "react";
import { useProjectTransition } from "@/components/project-transition-context";

const AURACARE_HREF = "/work/auracare";
const AURACARE_IMAGE_SRC = "/images/auracare-hero-transparent.webp";
const AURACARE_IMAGE_ALT =
  "AuraCare healthcare mobile application home dashboard displaying Hello, Nimsara!, reminder status, quick actions, and Emergency SOS";
const AURACARE_IMAGE_WIDTH = 3344;
const AURACARE_IMAGE_HEIGHT = 1882;

export function HomeAuraCareShowcase() {
  const router = useRouter();
  const { transition, startTransition } = useProjectTransition();
  const isReturningTarget =
    transition?.direction === "backward" && transition.projectId === "auracare";
  const mediaRef = useRef<HTMLElement | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    router.prefetch(AURACARE_HREF);
  }, [router]);

  const handleProjectClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    window.dispatchEvent(new CustomEvent("portfolio:phone-popout-close", { detail: { immediate: true } }));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const targetEl = heroImgRef.current ?? mediaRef.current;
    const rect = targetEl?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) {
      return;
    }

    event.preventDefault();
    startTransition({
      projectId: "auracare",
      href: AURACARE_HREF,
      source: "home",
      fromRect: {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      },
      imageSrc: AURACARE_IMAGE_SRC,
      imageAlt: AURACARE_IMAGE_ALT,
      imageWidth: AURACARE_IMAGE_WIDTH,
      imageHeight: AURACARE_IMAGE_HEIGHT,
    });

    router.push(AURACARE_HREF, { scroll: false });
  };

  return (
    <section
      className="home-project-showcase"
      data-project-id="auracare"
      aria-labelledby="home-auracare-title"
    >
      <div className="home-project-inner">
        <div className="home-project-card">
          <Link
            href={AURACARE_HREF}
            prefetch
            className="home-project-media-link"
            aria-label="Open AuraCare project"
            onClick={handleProjectClick}
          >
            <figure ref={mediaRef} className="home-project-media">
              <Image
                ref={heroImgRef}
                src={AURACARE_IMAGE_SRC}
                alt={AURACARE_IMAGE_ALT}
                width={AURACARE_IMAGE_WIDTH}
                height={AURACARE_IMAGE_HEIGHT}
                quality={85}
                loading={isReturningTarget ? "eager" : undefined}
                decoding={isReturningTarget ? "sync" : undefined}
                sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1550px) 76vw, calc(118vw - 650px)"
                className="home-project-hero-img"
              />
            </figure>
          </Link>
          <Link
            href={AURACARE_HREF}
            prefetch
            className="home-project-copy"
            onClick={handleProjectClick}
          >
            <h2 className="home-project-title" id="home-auracare-title">
              AuraCare
            </h2>
            <p className="home-project-subtitle">Healthcare mobile application</p>
          </Link>
        </div>
      </div>
    </section>
  );
}
