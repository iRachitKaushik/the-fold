"use client";

import { useLayoutEffect } from "react";

export default function usePortfolioScrollReset() {
  useLayoutEffect(() => {
    const previous = history.scrollRestoration;

    history.scrollRestoration = "manual";

    const url = new URL(window.location.href);

    url.searchParams.delete("return");
    url.hash = "";

    history.replaceState(
      history.state,
      "",
      url.pathname + url.search
    );

    function reset() {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
    }

    reset();

    let second = 0;

    const first = requestAnimationFrame(() => {
      reset();
      second = requestAnimationFrame(reset);
    });





    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);



      history.scrollRestoration = previous;
    };
  }, []);
}
