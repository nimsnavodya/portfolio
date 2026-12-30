"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type MouseEvent } from "react";
import { useProjectTransition } from "@/components/project-transition-context";

const CAMPUSPOTHA_HREF = "/work/campuspotha";
const CAMPUSPOTHA_IMAGE_SRC = "/images/campuspotha-hero.webp";
const CAMPUSPOTHA_IMAGE_ALT =
  "CampusPotha hero showing the printed UGC Sri Lanka university admissions handbook digitized into the live Course Finder web interface";
const CAMPUSPOTHA_IMAGE_WIDTH = 3344;
const CAMPUSPOTHA_IMAGE_HEIGHT = 1882;

export function HomeCampusPothaShowcase() {
  const router = useRouter();
  const { transition, startTransition } = useProjectTransition();
  const isReturningTarget =
    transition?.direction === "backward" && transition.projectId === "campuspotha";
  const mediaRef = useRef<HTMLElement | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    router.prefetch(CAMPUSPOTHA_HREF);
  }, [router]);

  const handleProjectClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    window.dispatchEvent(new CustomEvent("portfolio:phone-popout-close", { detail: { immediate: true } }));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const targetEl = mediaRef.current ?? heroImgRef.current;
    const rect = targetEl?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) {
      return;
    }

    event.preventDefault();
    startTransition({
      projectId: "campuspotha",
      href: CAMPUSPOTHA_HREF,
      source: "home",
      fromRect: {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      },
      imageSrc: CAMPUSPOTHA_IMAGE_SRC,
      imageAlt: CAMPUSPOTHA_IMAGE_ALT,
      imageWidth: CAMPUSPOTHA_IMAGE_WIDTH,
      imageHeight: CAMPUSPOTHA_IMAGE_HEIGHT,
      imageQuality: 95,
      isArtwork: true,
    });

    router.push(CAMPUSPOTHA_HREF, { scroll: false });
  };

  return (
    <section
      className="home-project-showcase"
      data-project-id="campuspotha"
      aria-labelledby="home-campuspotha-title"
    >
      <div className="home-project-inner">
        <div className="home-project-card">
          <Link
            href={CAMPUSPOTHA_HREF}
            prefetch
            className="home-project-media-link"
            aria-label="Open CampusPotha project"
            onClick={handleProjectClick}
          >
            <figure ref={mediaRef} className="home-project-media is-artwork">
              <Image
                ref={heroImgRef}
                src={CAMPUSPOTHA_IMAGE_SRC}
                alt={CAMPUSPOTHA_IMAGE_ALT}
                width={CAMPUSPOTHA_IMAGE_WIDTH}
                height={CAMPUSPOTHA_IMAGE_HEIGHT}
                quality={95}
                loading={isReturningTarget ? "eager" : undefined}
                decoding={isReturningTarget ? "sync" : undefined}
                sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1550px) 76vw, calc(118vw - 650px)"
                className="home-project-hero-img is-artwork"
              />
            </figure>
          </Link>
          <Link
            href={CAMPUSPOTHA_HREF}
            prefetch
            className="home-project-copy"
            onClick={handleProjectClick}
          >
            <h2 className="home-project-title" id="home-campuspotha-title">
              CampusPotha
            </h2>
            <p className="home-project-subtitle">Sri Lanka state university course finder</p>
          </Link>
        </div>
      </div>
    </section>
  );
}
