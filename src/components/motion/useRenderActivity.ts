"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

export default function useRenderActivity() {
  const ref = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState(true);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    let visible = true;

    function update() {
      setActive(
        visible && !document.hidden
      );
    }

    const observer = new IntersectionObserver(
      entries => {
        visible =
          entries[0]?.isIntersecting ?? false;

        update();
      },
      {
        threshold: 0,
      }
    );

    observer.observe(element);

    document.addEventListener(
      "visibilitychange",
      update
    );

    update();

    return () => {
      observer.disconnect();

      document.removeEventListener(
        "visibilitychange",
        update
      );
    };
  }, []);

  return { ref, active };
}
