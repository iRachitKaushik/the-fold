"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "lenis/dist/lenis.css";

let engine: Lenis | null = null;

export function scrollToSection(target: string | number) {
  const reduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (engine && !reduced) {
    engine.scrollTo(target, {
      duration: 1.4,
      easing: t => 1 - Math.pow(1 - t, 4),
    });

    return;
  }

  if (typeof target === "number") {
    window.scrollTo({
      top: target,
      behavior: reduced ? "instant" : "smooth",
    });

    return;
  }

  document.querySelector(target)?.scrollIntoView({
    behavior: reduced ? "instant" : "smooth",
    block: "start",
  });
}

export default function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();

    media.add(
      "(prefers-reduced-motion: no-preference) and (pointer: fine)",
      () => {
        const lenis = new Lenis({
          autoRaf: true,
          lerp: 0.085,
          smoothWheel: true,
          wheelMultiplier: 0.85,
          syncTouch: false,
          anchors: false,
          prevent: node =>
            Boolean(
              node.closest(
                "dialog, [data-lenis-prevent]"
              )
            ),
        });

        engine = lenis;

        lenis.on("scroll", ScrollTrigger.update);

        function settle() {
          lenis.scrollTo(window.scrollY, {
            immediate: true,
            force: true,
          });
        }

        window.addEventListener("blur", settle);

        return () => {
          window.removeEventListener("blur", settle);

          lenis.destroy();

          if (engine === lenis) {
            engine = null;
          }
        };
      }
    );

    return () => media.revert();
  }, []);

  return null;
}
