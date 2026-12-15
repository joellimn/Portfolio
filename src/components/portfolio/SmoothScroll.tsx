"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/** Same query as the homepage: phones, landscape phones, and coarse pointers stay native. */
const PLAIN_SCROLL = "(max-width: 767px), (pointer: coarse)";

const byWrapper = new WeakMap<Element | Window, Lenis>();

/**
 * Move a scroller through Lenis when it is the active smooth instance.
 * Returns false when this scroller is native, so the caller keeps its own scroll.
 */
export function scrollWithLenis(node: HTMLElement, top: number, immediate: boolean) {
  const lenis =
    byWrapper.get(node) ??
    (node === document.scrollingElement ? byWrapper.get(window) : undefined);
  if (!lenis) return false;
  lenis.scrollTo(top, { immediate });
  return true;
}

type RunningLenis = {
  animatedScroll: number;
  targetScroll: number;
  isScrolling: false | "native" | "smooth";
  animate: { isRunning: boolean; from: number; to: number; value: number };
  setScroll: (scroll: number) => void;
  preventNextNativeScrollEvent: () => void;
  scrollTo: (target: number, options: { immediate: boolean }) => void;
};

/**
 * Put the window on `top` without throwing away a glide already in progress.
 * A loop wrap shifts the in-flight animation by the same distance.
 */
export function placeWindowScroll(top: number) {
  const lenis = byWrapper.get(window) as RunningLenis | undefined;
  if (!lenis) {
    window.scrollTo({ top, behavior: "instant" });
    return;
  }
  const delta = top - lenis.animatedScroll;
  if (lenis.isScrolling === "smooth" && lenis.animate.isRunning) {
    lenis.animate.from += delta;
    lenis.animate.to += delta;
    lenis.animate.value += delta;
    lenis.animatedScroll += delta;
    lenis.targetScroll += delta;
    lenis.setScroll(lenis.animatedScroll);
    lenis.preventNextNativeScrollEvent();
    return;
  }
  lenis.scrollTo(top, { immediate: true });
}

/**
 * The National Design Studio glide: a wheel tick sets a target, and the page
 * eases there over 1.2s. Touch and reduced motion stay native.
 */
export function useSmoothScroll(target: HTMLElement | "window" | null) {
  useEffect(() => {
    if (!target) return;
    const plain = window.matchMedia(PLAIN_SCROLL);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wrapper = target === "window" ? window : target;
    const content = target === "window" ? document.documentElement : target.firstElementChild;
    if (!(content instanceof HTMLElement)) return;

    let lenis: Lenis | null = null;
    const keys: (Element | Window)[] = [];

    const stop = () => {
      lenis?.destroy();
      lenis = null;
      for (const key of keys) byWrapper.delete(key);
      keys.length = 0;
    };

    const start = () => {
      stop();
      if (plain.matches || reduced.matches) return;
      lenis = new Lenis({
        wrapper,
        content,
        autoRaf: true,
        lerp: 0.1,
        duration: 1.2,
        smoothWheel: true,
        allowNestedScroll: true,
      });
      byWrapper.set(wrapper, lenis);
      keys.push(wrapper);
      if (wrapper === window && document.scrollingElement) {
        byWrapper.set(document.scrollingElement, lenis);
        keys.push(document.scrollingElement);
      }
    };

    start();
    plain.addEventListener("change", start);
    reduced.addEventListener("change", start);
    return () => {
      plain.removeEventListener("change", start);
      reduced.removeEventListener("change", start);
      stop();
    };
  }, [target]);
}
