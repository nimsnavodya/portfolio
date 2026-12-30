"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type MouseEvent } from "react";
import { useProjectTransition } from "@/components/project-transition-context";

const SHAREVEL_HREF = "/work/sharevel";
const SHAREVEL_IMAGE_SRC = "/images/sharevel-hero.webp";
const SHAREVEL_IMAGE_ALT =
  "Sharevel 3D illustration showing three friends splitting and offsetting coins around a shared table";
const SHAREVEL_IMAGE_WIDTH = 1672;
const SHAREVEL_IMAGE_HEIGHT = 941;

export function HomeSharevelShowcase() {
  const router = useRouter();
  const { transition, startTransition } = useProjectTransition();
  const isReturningTarget =
    transition?.direction === "backward" && transition.projectId === "sharevel";
  const mediaRef = useRef<HTMLElement | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    router.prefetch(SHAREVEL_HREF);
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
      projectId: "sharevel",
      href: SHAREVEL_HREF,
      source: "home",
      fromRect: {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      },
      imageSrc: SHAREVEL_IMAGE_SRC,
      imageAlt: SHAREVEL_IMAGE_ALT,
      imageWidth: SHAREVEL_IMAGE_WIDTH,
      imageHeight: SHAREVEL_IMAGE_HEIGHT,
      isArtwork: true,
    });

    router.push(SHAREVEL_HREF, { scroll: false });
  };

  return (
    <section
      className="home-project-showcase"
      data-project-id="sharevel"
      aria-labelledby="home-sharevel-title"
    >
      <div className="home-project-inner">
        <div className="home-project-card">
          <Link
            href={SHAREVEL_HREF}
            prefetch
            className="home-project-media-link"
            aria-label="Open Sharevel project"
            onClick={handleProjectClick}
          >
            <figure ref={mediaRef} className="home-project-media is-artwork">
              <Image
                ref={heroImgRef}
                src={SHAREVEL_IMAGE_SRC}
                alt={SHAREVEL_IMAGE_ALT}
                width={SHAREVEL_IMAGE_WIDTH}
                height={SHAREVEL_IMAGE_HEIGHT}
                quality={85}
                loading={isReturningTarget ? "eager" : undefined}
                decoding={isReturningTarget ? "sync" : undefined}
                sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1550px) 76vw, calc(118vw - 650px)"
                className="home-project-hero-img is-artwork"
              />
            </figure>
          </Link>
          <Link
            href={SHAREVEL_HREF}
            prefetch
            className="home-project-copy"
            onClick={handleProjectClick}
          >
            <h2 className="home-project-title" id="home-sharevel-title">
              Sharevel
            </h2>
            <p className="home-project-subtitle">Group expense and shared-debt management app</p>
          </Link>
        </div>
      </div>
    </section>
  );
}
