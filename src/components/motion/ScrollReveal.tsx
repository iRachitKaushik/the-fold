"use client";

import {
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./scroll-reveal.module.css";

export default function ScrollReveal({
  children,
}: {
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const scope = root.current;

    if (!scope) return;

    const media = gsap.matchMedia();

    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        // 01 - Cinematic typography

        scope
          .querySelectorAll<HTMLElement>(
            "[data-reveal-title]"
          )
          .forEach(title => {
            const lines = title.querySelectorAll(
              "[data-title-inner]"
            );

            gsap.fromTo(
              lines,
              {
                yPercent: 115,
                opacity: 0.15,
              },
              {
                yPercent: 0,
                opacity: 1,
                duration: 1.2,
                stagger: 0.24,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: title,
                  start: "clamp(top 96%)",
                  end: "clamp(top 42%)",
                  scrub: 0.6,
                  invalidateOnRefresh: true,
                },
              }
            );
          });

        // 02 - Expanding section boundaries

        scope
          .querySelectorAll<HTMLElement>(
            "[data-reveal-index]"
          )
          .forEach(index => {
            gsap.fromTo(
              index,
              {
                "--section-line": "0",
              },
              {
                "--section-line": "1",
                ease: "power2.inOut",
                scrollTrigger: {
                  trigger: index,
                  start: "clamp(top 98%)",
                  end: "clamp(top 60%)",
                  scrub: 0.5,
                },
              }
            );
          });

        // 03 - Supporting content

        scope
          .querySelectorAll<HTMLElement>(
            "[data-reveal]"
          )
          .forEach(element => {
            gsap.fromTo(
              element,
              {
                y: 65,
                opacity: 0.15,
              },
              {
                y: 0,
                opacity: 1,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: element,
                  start: "clamp(top 98%)",
                  end: "clamp(top 50%)",
                  scrub: 0.55,
                  invalidateOnRefresh: true,
                },
              }
            );
          });

        // 04 - Project image reveal

        scope
          .querySelectorAll<HTMLElement>(
            "[data-reveal-image]"
          )
          .forEach(element => {
            gsap.fromTo(
              element,
              {
                clipPath: "inset(0% 0% 25% 0%)",
              },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                ease: "power2.out",
                scrollTrigger: {
                  trigger: element,
                  start: "clamp(top 95%)",
                  end: "clamp(top 40%)",
                  scrub: 0.7,
                },
              }
            );
          });

        // 05 - Responsive layout synchronization

        let timer = 0;

        const observer = new ResizeObserver(() => {
          window.clearTimeout(timer);

          timer = window.setTimeout(() => {
            ScrollTrigger.refresh();
          }, 180);
        });

        observer.observe(scope);

        return () => {
          observer.disconnect();
          window.clearTimeout(timer);
        };
      },
      scope
    );

    return () => media.revert();
  }, []);

  return (
    <div ref={root} className={styles.root}>
      {children}
    </div>
  );
}
