"use client";

import { useEffect, useRef } from "react";

function scrollParent(node: HTMLElement) {
  let el = node.parentElement;
  while (el) {
    if (/(auto|scroll)/.test(getComputedStyle(el).overflowY)) return el;
    el = el.parentElement;
  }
  return null;
}

/**
 * Extra room under the last frame. On a tall screen the sticky copy sits
 * high, and the page can end before the next frame reaches it — so the
 * text never advances. This grows just enough for every handoff, including
 * a pinned frame that has to meet the nav.
 */
export function EndRoom() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const end = ref.current;
    if (!end) return;
    const study = end.closest<HTMLElement>("[data-study]");
    const scroller = study ? scrollParent(study) : null;
    if (!study || !scroller) return;

    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      const anchor = study.querySelector<HTMLElement>("[data-text-anchor]");
      if (!anchor || getComputedStyle(anchor).display === "none") {
        end.style.height = "";
        return;
      }
      const copies = [...study.querySelectorAll<HTMLElement>("[data-copy]")];
      const frames = [...study.querySelectorAll<HTMLElement>("[data-step]")];
      // The sheet slides up with a transform. Viewport coordinates include that
      // shift; positions relative to the sheet do not, so the first open matches
      // a refresh.
      const origin = scroller.getBoundingClientRect().top;
      const header = study.closest("article")?.querySelector("header");
      const nav = (header?.getBoundingClientRect().bottom ?? origin) - origin;
      const room = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
      const current = end.offsetHeight;
      const stickyTop = Number.parseFloat(getComputedStyle(anchor).top) || 0;
      const anchorTop = anchor.getBoundingClientRect().top;
      let height = 0;

      for (let index = 0; index < copies.length - 1; index += 1) {
        const copy = copies[index];
        const lowest = copy.lastElementChild ?? copy;
        // Where this copy sits once the column is stuck, not where it sits in flow.
        const textBottom = stickyTop + (lowest.getBoundingClientRect().bottom - anchorTop);
        const upcoming = frames.find((frame) => Number(frame.dataset.step) === index + 1);
        if (!upcoming) continue;
        const pinned = upcoming.offsetHeight < 2;
        const frame = pinned
          ? (frames.filter((item) => Number(item.dataset.step) === index).at(-1) ?? upcoming)
          : upcoming;
        const target = pinned ? nav : textBottom;
        const topAtEnd = frame.getBoundingClientRect().top - origin - room;
        height = Math.max(height, current + topAtEnd - target + 12);
      }

      // The column lets go once the last frame's bottom reaches the stuck text.
      // Tall screens need enough room to scroll that far.
      const lastFrame = frames.at(-1);
      const lastCopy = copies.at(-1);
      if (lastFrame && lastCopy) {
        const lowest = lastCopy.lastElementChild ?? lastCopy;
        const textBottom = stickyTop + (lowest.getBoundingClientRect().bottom - anchorTop);
        const bottomAtEnd = lastFrame.getBoundingClientRect().bottom - origin - room;
        height = Math.max(height, current + bottomAtEnd - textBottom + 12);
      }

      const next = Math.max(0, Math.ceil(height));
      if (Math.abs(next - current) > 1) end.style.height = next ? `${next}px` : "";
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    observer.observe(study);
    const anchor = study.querySelector("[data-text-anchor]");
    if (anchor) observer.observe(anchor);
    window.addEventListener("resize", measure);
    void document.fonts?.ready.then(measure);
    return () => {
      cancelled = true;
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return <div ref={ref} aria-hidden />;
}
