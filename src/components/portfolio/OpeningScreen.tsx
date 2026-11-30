"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { PearlLogo } from "@/components/portfolio/OpeningBanner";
import { OPENING_SEEN_ATTR, OPENING_SEEN_KEY } from "@/lib/opening";

const LIGHT_MS = 2000;
const SHRINK_MS = 1100;
/** Drawer curve: a quick start that settles softly into the tile. */
const SHRINK_EASE = [0.32, 0.72, 0, 1] as const;
/** The screen scales unevenly while the logo must not, so the flight is
 * sampled and the logo counter-scaled at each step. */
const SAMPLES = 48;

/** Matches the `[data-reveal]` transition in globals.css. */
const REVEAL_MS = 700;
const PHASE_ATTR = "data-opening-phase";

const SKIP_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const axis = (s: number, a: number, b: number) =>
    3 * a * (1 - s) ** 2 * s + 3 * b * (1 - s) * s ** 2 + s ** 3;
  return (t: number) => {
    let lo = 0;
    let hi = 1;
    let s = t;
    for (let i = 0; i < 24; i += 1) {
      const x = axis(s, x1, x2);
      if (Math.abs(x - t) < 1e-5) break;
      if (x < t) lo = s;
      else hi = s;
      s = (lo + hi) / 2;
    }
    return axis(s, y1, y2);
  };
}

const ease = cubicBezier(...SHRINK_EASE);
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

function hasSeenOpening() {
  try {
    return sessionStorage.getItem(OPENING_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberOpening() {
  try {
    sessionStorage.setItem(OPENING_SEEN_KEY, "1");
  } catch {}
}

/** The dark screen holds the pearl logo, then shrinks into the home's first
 * cover, which already sits underneath with an identical logo. */
export function OpeningScreen({
  children,
  onLanded,
}: {
  children: ReactNode;
  onLanded?: () => void;
}) {
  const [instant, setInstant] = useState(false);
  const [landed, setLanded] = useState(false);
  const screenRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const revealTimer = useRef(0);
  const animations = useRef<Animation[]>([]);
  const instantRef = useRef<boolean | null>(null);
  const shrinkingRef = useRef(false);

  const finish = () => {
    const html = document.documentElement;
    if (html.getAttribute(PHASE_ATTR) === "flight") {
      html.setAttribute(PHASE_ATTR, "reveal");
      revealTimer.current = window.setTimeout(
        () => html.removeAttribute(PHASE_ATTR),
        REVEAL_MS,
      );
    }
    setLanded(true);
    onLanded?.();
  };

  const shrink = () => {
    if (shrinkingRef.current) return;
    shrinkingRef.current = true;
    window.clearTimeout(timer.current);

    const screen = screenRef.current;
    const mark = markRef.current;
    const slot = document.querySelector<HTMLElement>("[data-pearl-slot]");
    const slotLogo = slot?.querySelector<HTMLElement>(".opening-logo");
    const logo = mark?.querySelector<HTMLElement>(".opening-logo");
    if (!screen || !mark || !slot || !slotLogo || !logo) {
      finish();
      return;
    }

    document.documentElement.setAttribute(PHASE_ATTR, "flight");

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const to = slot.getBoundingClientRect();
    const logoScale =
      slotLogo.getBoundingClientRect().width / logo.getBoundingClientRect().width;

    const screenFrames: Keyframe[] = [];
    const markFrames: Keyframe[] = [];
    for (let i = 0; i <= SAMPLES; i += 1) {
      const e = ease(i / SAMPLES);
      const sx = lerp(1, to.width / vw, e);
      const sy = lerp(1, to.height / vh, e);
      const k = lerp(1, logoScale, e);
      screenFrames.push({
        transform: `translate3d(${lerp(0, to.left, e)}px, ${lerp(0, to.top, e)}px, 0) scale(${sx}, ${sy})`,
      });
      markFrames.push({ transform: `scale(${k / sx}, ${k / sy})` });
    }

    const timing = { duration: SHRINK_MS, easing: "linear", fill: "forwards" } as const;
    const flight = screen.animate(screenFrames, timing);
    animations.current = [flight, mark.animate(markFrames, timing)];

    const glow = mark.querySelector<HTMLElement>(".opening-logo-glow");
    if (glow) {
      animations.current.push(
        glow.animate(
          [{ opacity: getComputedStyle(glow).opacity }, { opacity: 0 }],
          { duration: 360, easing: "ease-out", fill: "forwards" },
        ),
      );
    }

    flight.onfinish = finish;
  };

  useLayoutEffect(() => {
    if (instantRef.current === null) {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      instantRef.current = reduced || hasSeenOpening();
    }
    if (instantRef.current) {
      setInstant(true);
      finish();
    }
    // runs once; finish only sets state
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    if (instant) document.documentElement.removeAttribute(OPENING_SEEN_ATTR);
  }, [instant]);

  useEffect(() => {
    if (instantRef.current) return;
    rememberOpening();

    // Decode the covers while the logo holds, not while the screen shrinks.
    document
      .querySelectorAll<HTMLImageElement>("[data-opening-body] img")
      .forEach((img) => {
        img.loading = "eager";
        img.decode().catch(() => {});
      });

    timer.current = window.setTimeout(shrink, LIGHT_MS);
    const skip = () => shrink();
    SKIP_EVENTS.forEach((type) =>
      window.addEventListener(type, skip, { passive: true, once: true }),
    );

    return () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(revealTimer.current);
      document.documentElement.removeAttribute(PHASE_ATTR);
      SKIP_EVENTS.forEach((type) => window.removeEventListener(type, skip));
      animations.current.forEach((animation) => animation.cancel());
      shrinkingRef.current = false;
    };
    // shrink only reads refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (landed || instant) return;
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = previous;
    };
  }, [landed, instant]);

  return (
    <>
      <div data-opening-body>{children}</div>
      {instant || landed ? null : (
        <div
          ref={screenRef}
          aria-hidden
          data-opening-flyer
          className="pointer-events-none fixed top-0 left-0 z-50 h-screen w-screen overflow-hidden bg-[#101010]"
          style={{ transformOrigin: "0 0", willChange: "transform" }}
        >
          <div
            ref={markRef}
            className="absolute inset-0 flex items-center justify-center"
            style={{ willChange: "transform" }}
          >
            <PearlLogo once />
          </div>
        </div>
      )}
    </>
  );
}
