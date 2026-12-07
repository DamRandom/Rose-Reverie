"use client";

import { useRef, useState, useEffect, useCallback } from "react";

export function useSnapCarousel(itemCount: number) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || itemCount <= 0) return;

    const onScroll = () => {
      const itemWidth = el.scrollWidth / itemCount;
      if (itemWidth <= 0) return;
      const idx = Math.round(el.scrollLeft / itemWidth);
      setActiveIndex(Math.max(0, Math.min(idx, itemCount - 1)));
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [itemCount]);

  const scrollTo = useCallback(
    (idx: number) => {
      const el = scrollRef.current;
      if (!el || itemCount <= 0) return;
      const itemWidth = el.scrollWidth / itemCount;
      el.scrollTo({ left: itemWidth * idx, behavior: "smooth" });
    },
    [itemCount]
  );

  return { scrollRef, activeIndex, scrollTo };
}
