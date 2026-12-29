"use client";

import {useEffect, useRef, useState} from "react";

type UseScrolledIntoViewOptions = {
  amount?: number;
  /** Shrink the bottom of the viewport so the block must rise into view. */
  bottomInset?: string;
};

export function useScrolledIntoView({
  amount = 0.08,
  bottomInset = "-10%",
}: UseScrolledIntoViewOptions = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (inView) {
      return;
    }

    const node = ref.current;
    if (!node) {
      return;
    }

    let observer: IntersectionObserver | null = null;
    let mutations: MutationObserver | null = null;

    const openingHost = () =>
      node.closest("[data-opening]") as HTMLElement | null;

    const start = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        ([entry]) => {
          if (openingHost()) {
            return;
          }
          const {height, width} = entry.boundingClientRect;
          if (height < 12 || width < 12) {
            return;
          }
          if (!entry.isIntersecting) {
            return;
          }
          setInView(true);
          observer?.disconnect();
        },
        {
          threshold: [0, amount, Math.min(1, amount + 0.25)],
          rootMargin: `0px 0px ${bottomInset} 0px`,
        },
      );
      observer.observe(node);
    };

    const host = openingHost();
    if (host) {
      mutations = new MutationObserver(() => {
        if (!openingHost()) {
          mutations?.disconnect();
          start();
        }
      });
      mutations.observe(host, {
        attributes: true,
        attributeFilter: ["data-opening"],
      });
    } else {
      start();
    }

    return () => {
      observer?.disconnect();
      mutations?.disconnect();
    };
  }, [amount, bottomInset, inView]);

  return {ref, inView};
}
