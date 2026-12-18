
"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import gsap from "gsap";

interface OpeningAnimationProps {
  children: ReactNode;
}

export default function OpeningAnimation({
  children,
}: OpeningAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const [showSkip, setShowSkip] = useState(true);

  useLayoutEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const ctx = gsap.context(() => {

      const elements = [
        ".opening-header",
        ".hero-eyebrow",
        ".hero-content h1",
        ".hero-description",
        ".burger-scene",
        ".enter-menu-button",
        ".opening-bottom",
      ];

      gsap.set(elements, {
        autoAlpha: 0,
      });

      gsap.set(".opening-header", {
        y: -20,
      });

      gsap.set(
        [
          ".hero-eyebrow",
          ".hero-content h1",
          ".hero-description",
          ".enter-menu-button",
        ],
        {
          y: 25,
        }
      );

      const timeline = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },

        onComplete: () => {
          setShowSkip(false);
        },
      });

      timelineRef.current = timeline;

      timeline
        .to(".opening-header", {
          autoAlpha: 1,
          y: 0,
          duration: 0.7,
        })

        .to(".hero-eyebrow", {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
        }, "-=0.3")

        .to(".hero-content h1", {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
        }, "-=0.2")

        .to(".hero-description", {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
        }, "-=0.35")

        .to(".burger-scene", {
          autoAlpha: 1,
          duration: 1,
        }, "-=0.6")

        .to(".enter-menu-button", {
          autoAlpha: 1,
          y: 0,
          duration: 0.7,
        }, "-=0.3")

        .to(".opening-bottom", {
          autoAlpha: 1,
          duration: 0.6,
        }, "-=0.2");

    }, container);

    return () => {
      timelineRef.current = null;
      ctx.revert();
    };

  }, []);

  function handleSkip() {
    timelineRef.current?.progress(1);
    setShowSkip(false);
  }

  return (
    <div
      ref={containerRef}
      className="opening-animation"
    >
      {showSkip && (
        <button
          type="button"
          className="skip-intro-button"
          onClick={handleSkip}
          aria-label="Skip opening animation"
        >
          SKIP INTRO
          <span>→</span>
        </button>
      )}

      {children}
    </div>
  );
}
