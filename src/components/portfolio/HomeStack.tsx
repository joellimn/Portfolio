"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { usePathname } from "next/navigation";
import { PlayWhenVisibleVideo } from "@/components/case-studies/CaseStudyVideo";
import { NissanCover } from "@/components/portfolio/NissanCover";
import { PearlFooter } from "@/components/portfolio/PearlFooter";
import { RESUME } from "@/data/contact";

const BIO =
  "Joel Lim is a product designer who simplifies complex operational workflows. He was previously a UX Intern @ Universal Music Group and is Studying Human Behavior and Computer Science @ Vanderbilt University.";

type Project = {
  id: string;
  client: string;
  role: string;
  description: string;
  when: string;
  image?: { src: string; alt: string };
  /** Loops over `image`, which doubles as its poster. */
  video?: string;
};

const PROJECTS: Project[] = [
  {
    id: "umg",
    client: "Universal Music Group",
    role: "Internship",
    description: "Redesigned internal tools with AI",
    when: "Summer 2026",
    image: {
      src: "/assets/case-studies/v6/umg/design-refine-cover.png",
      alt: "Hardware Asset Management scan screen on a blue gradient",
    },
    video: "/assets/case-studies/v6/umg/design-refine-cover.mp4",
  },
  {
    id: "soar",
    client: "U.S. Army",
    role: "Class project",
    description: "Modernized a Manual Application Review",
    when: "Spring 2026",
    image: {
      src: "/assets/case-studies/v6/soar/design-hero.jpg",
      alt: "The finished SOAR review dashboard",
    },
    video: "/assets/case-studies/v6/soar/design-hero.mp4",
  },
  {
    id: "nissan",
    client: "Nissan",
    role: "Internship",
    description: "Redesigned Mobile Digital Key",
    when: "Fall 2026",
  },
];

/** Figma frame: 30px bar, 10px gutters, a 512 : 659 split and 512×361 covers.
 * `.home-stack` in globals.css sizes the tile so the first cover centres. */
const BAR_H = 30;
/** Covers per loop: the pearl, then each project. */
const LOOP_LENGTH = PROJECTS.length + 1;
/** Three identical loops; scrolling stays inside the middle one. */
const COPIES = 3;
const HOME = 1;
/** One cover, plus the 5px gap, takes this long to pass. */
const COVER_SECONDS = 16;
/** How long a manual scroll holds the autoscroll. Drift starts only after one. */
const PAUSE_MS = 4000;
/** Phones, including landscape, and any narrow window. No loop jump, no drift. */
const PLAIN_SCROLL = "(max-width: 767px), (pointer: coarse)";

function ProjectLines({ project }: { project: Project }) {
  return (
    <div className="flex flex-col gap-[5px]">
      <div className="flex items-baseline justify-between gap-8">
        <p className="font-medium">{project.client}</p>
        <p className="text-right">{project.description}</p>
      </div>
      <div className="flex items-baseline justify-between gap-8 opacity-60">
        <p>{project.role}</p>
        <p className="text-right">{project.when}</p>
      </div>
    </div>
  );
}

function Loop({ copy }: { copy: number }) {
  const home = copy === HOME;
  return (
    <div
      data-loop={copy}
      aria-hidden={home ? undefined : true}
      className="flex flex-col gap-[5px]"
    >
      <div
        data-cover
        data-pearl-slot={home ? "" : undefined}
        data-reveal={home ? undefined : ""}
        className="relative grid aspect-[512/361] w-full place-items-center overflow-hidden bg-[#101010]"
      >
        <Link
          href="/about"
          aria-label="About"
          tabIndex={home ? undefined : -1}
          className="absolute inset-0 z-10"
        />
        <picture className="absolute inset-0 block h-full w-full">
          <source
            srcSet="/assets/opening/logo-light-still.png"
            media="(prefers-reduced-motion: reduce)"
          />
          <img
            src="/assets/opening/logo-light.gif"
            alt=""
            className="h-full w-full object-cover"
          />
        </picture>
      </div>
      <p data-reveal className="py-4 md:hidden">
        {BIO}
      </p>

      {PROJECTS.map((project) => {
        const href =
          project.id === "umg" || project.id === "soar" || project.id === "nissan"
            ? `/${project.id}`
            : null;
        const cover = (
          <div
            data-cover
            className="relative aspect-[512/361] w-full overflow-hidden bg-[#ececec]"
          >
            {project.video && project.image ? (
              <PlayWhenVisibleVideo
                src={project.video}
                poster={project.image.src}
                aria-label={project.image.alt}
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : project.image ? (
              <Image
                src={project.image.src}
                alt={project.image.alt}
                fill
                sizes="(min-width: 768px) 43vw, 100vw"
                quality={90}
                className="object-cover"
              />
            ) : (
              <NissanCover />
            )}
          </div>
        );
        return (
        <div key={project.id} data-reveal>
          {href ? (
            <div className="relative">
              <Link
                href={href}
                aria-label={
                  project.id === "umg"
                    ? "Universal Music Group case study"
                    : project.id === "nissan"
                      ? "Nissan case study"
                      : "U.S. Army case study"
                }
                tabIndex={home ? undefined : -1}
                className="absolute inset-0 z-10"
              />
              {cover}
            </div>
          ) : (
            cover
          )}
          <div className="py-4 md:hidden">
            <ProjectLines project={project} />
          </div>
        </div>
        );
      })}
    </div>
  );
}

/** Distance between the starts of two loops, or 0 while the home is hidden. */
function loopHeight() {
  const [first, second] = document.querySelectorAll<HTMLElement>("[data-loop]");
  if (!first || !second) return 0;
  return second.getBoundingClientRect().top - first.getBoundingClientRect().top;
}

/** Keeps the page inside the middle loop. Jumping by exactly one loop lands on
 * identical content, so the wrap can't be seen. */
function useInfiniteScroll(programmatic: RefObject<boolean>, touching: RefObject<boolean>) {
  const pathname = usePathname();
  const onHome = pathname === "/";

  useEffect(() => {
    if (!onHome) return;
    const root = document.documentElement;
    root.classList.add("has-scroll-thumb");
    document.body.classList.add("has-scroll-thumb");
    return () => {
      root.classList.remove("has-scroll-thumb");
      document.body.classList.remove("has-scroll-thumb");
    };
  }, [onHome]);

  useLayoutEffect(() => {
    if (!onHome) return;
    history.scrollRestoration = "manual";
    const mobile = window.matchMedia(PLAIN_SCROLL);
    let previous = loopHeight();
    if (!mobile.matches && previous > 0) window.scrollTo({ top: previous, behavior: "instant" });

    // Covers scale with the viewport, so a resize must rescale the scroll
    // position too or the pearl drifts off its slot.
    const rescale = (height: number) => {
      if (mobile.matches || touching.current) return;
      if (height > 0 && previous > 0 && height !== previous) {
        programmatic.current = true;
        window.scrollTo({
          top: (window.scrollY * height) / previous,
          behavior: "instant",
        });
        programmatic.current = false;
      }
      previous = height;
    };
    const observer = new ResizeObserver(() => {
      rescale(loopHeight());
    });
    const loop = document.querySelector("[data-loop]");
    if (loop) observer.observe(loop);
    let waiting = 0;
    const onUp = () => {
      cancelAnimationFrame(waiting);
      const run = () => {
        waiting = 0;
        if (touching.current) {
          waiting = requestAnimationFrame(run);
          return;
        }
        rescale(loopHeight());
      };
      waiting = requestAnimationFrame(run);
    };
    const onMode = () => {
      if (mobile.matches) return;
      previous = loopHeight();
      if (previous > 0) window.scrollTo({ top: previous, behavior: "instant" });
    };
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    mobile.addEventListener("change", onMode);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(waiting);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      mobile.removeEventListener("change", onMode);
    };
  }, [onHome, programmatic, touching]);

  useEffect(() => {
    if (!onHome) return;
    const mobile = window.matchMedia(PLAIN_SCROLL);
    const wrap = () => {
      if (mobile.matches || touching.current) return;
      const height = loopHeight();
      if (height <= 0) return;
      const y = window.scrollY;
      const next = y < height * 0.5 ? y + height : y > height * 1.5 ? y - height : y;
      if (next === y) return;
      programmatic.current = true;
      window.scrollTo({ top: next, behavior: "instant" });
      programmatic.current = false;
    };
    // A touch scroll fires pointercancel as soon as the browser takes the
    // gesture, and the flick continues after touchend. Hold programmatic
    // jumps until that flick goes quiet, or scrollTo cancels the finger.
    let finger = false;
    let settle = 0;
    const release = () => {
      settle = 0;
      if (finger) return;
      touching.current = false;
      wrap();
    };
    const holdForMomentum = () => {
      touching.current = true;
      window.clearTimeout(settle);
      settle = window.setTimeout(release, 180);
    };
    const onTouchStart = () => {
      finger = true;
      window.clearTimeout(settle);
      settle = 0;
      touching.current = true;
    };
    const onTouchEnd = () => {
      finger = false;
      holdForMomentum();
    };
    const onScroll = () => {
      if (finger) return;
      if (settle) {
        holdForMomentum();
        return;
      }
      wrap();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [onHome, programmatic, touching]);
}

function useAutoScroll(programmatic: RefObject<boolean>, touching: RefObject<boolean>) {
  const pathname = usePathname();
  const onHome = pathname === "/";

  useEffect(() => {
    if (!onHome) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mobile = window.matchMedia(PLAIN_SCROLL);
    let frame = 0;
    let last = performance.now();
    let pausedUntil = 0;
    let started = false;
    // Fractional position. Reading scrollY each frame drops subpixel steps,
    // so a slow drift never moves.
    let y = window.scrollY;

    const tick = (now: number) => {
      if (mobile.matches) return;
      const dt = Math.min(32, now - last);
      last = now;
      const tile = document.querySelector<HTMLElement>("[data-cover]");
      if (touching.current || now < pausedUntil || document.hidden) {
        y = window.scrollY;
      } else if (tile) {
        if (Math.abs(window.scrollY - y) > 1) y = window.scrollY;
        y += ((tile.offsetHeight + 5) / COVER_SECONDS) * (dt / 1000);
        programmatic.current = true;
        window.scrollTo({ top: y, behavior: "instant" });
        // The loop wrap jumps by a full loop; follow that instead of scrolling back.
        if (Math.abs(window.scrollY - y) > 1) y = window.scrollY;
        programmatic.current = false;
      }
      frame = requestAnimationFrame(tick);
    };

    const begin = () => {
      if (mobile.matches || started) return;
      started = true;
      pausedUntil = performance.now() + PAUSE_MS;
      y = window.scrollY;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    let pointerDown = false;
    const onPointerDown = () => {
      pointerDown = true;
    };
    const onPointerUp = () => {
      pointerDown = false;
    };
    // Image loads and the loop wrap also scroll. Only a person should start the drift.
    const onScroll = () => {
      if (programmatic.current || !pointerDown) return;
      begin();
    };
    const onKey = (event: KeyboardEvent) => {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "PageDown" ||
        event.key === "PageUp" ||
        event.key === "Home" ||
        event.key === "End" ||
        event.key === " "
      ) {
        begin();
      }
      if (!started) return;
      pausedUntil = performance.now() + PAUSE_MS;
      y = window.scrollY;
    };

    const pause = () => {
      begin();
      pausedUntil = performance.now() + PAUSE_MS;
      y = window.scrollY;
    };

    const onMode = () => {
      if (mobile.matches) {
        cancelAnimationFrame(frame);
        y = window.scrollY;
        return;
      }
      if (!started) return;
      last = performance.now();
      y = window.scrollY;
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener("wheel", pause, { passive: true });
    window.addEventListener("touchmove", pause, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    mobile.addEventListener("change", onMode);
    return () => {
      cancelAnimationFrame(frame);
      mobile.removeEventListener("change", onMode);
      window.removeEventListener("wheel", pause);
      window.removeEventListener("touchmove", pause);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, [onHome, programmatic, touching]);
}

function useActiveCover() {
  const panelRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const panel = panelRef.current?.getBoundingClientRect();
      if (!panel || panel.height === 0) return;
      const center = panel.top + panel.height / 2;
      let best = 0;
      let bestDistance = Infinity;
      document
        .querySelectorAll<HTMLElement>("[data-cover]")
        .forEach((cover, index) => {
          const rect = cover.getBoundingClientRect();
          const distance = Math.abs(rect.top + rect.height / 2 - center);
          if (distance < bestDistance) {
            bestDistance = distance;
            best = index;
          }
        });
      setActive(best % LOOP_LENGTH);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return { panelRef, active };
}

export function HomeStack() {
  const { panelRef, active } = useActiveCover();
  const programmatic = useRef(false);
  const touching = useRef(false);
  useInfiniteScroll(programmatic, touching);
  useAutoScroll(programmatic, touching);

  return (
    <div className="home-stack min-h-screen bg-[#fafafa] font-host text-[14px] leading-[17px] font-normal text-black">
      <header
        data-reveal
        aria-hidden
        className="invisible sticky top-0 z-10 flex items-center justify-between bg-white pr-[5px] pl-[10px] font-medium"
        style={{ height: BAR_H }}
      >
        <Link href="/" className="whitespace-nowrap">
          Joel Lim
        </Link>
        <nav aria-label="Pages" className="flex items-center">
          <Link href="/" aria-current="page" className="p-[5px]">
            Work
          </Link>
          <a
            href={RESUME}
            target="_blank"
            rel="noreferrer"
            data-cursor="external"
            className="p-[5px] transition-opacity hover:opacity-60"
          >
            Resume
          </a>
          <Link
            href="/about"
            className="p-[5px] transition-opacity hover:opacity-60"
          >
            About
          </Link>
        </nav>
      </header>

      <div
        className="grid grid-cols-1 gap-[10px] px-[10px] md:grid-cols-[512fr_659fr]"
        style={{ paddingTop: "var(--stack-pad)" }}
      >
        <div className="flex flex-col gap-[5px]">
          {Array.from({ length: COPIES }, (_, copy) => (
            <Loop key={copy} copy={copy} />
          ))}
        </div>

        <div data-reveal className="hidden md:block">
          <div
            ref={panelRef}
            className="sticky grid items-center"
            style={{ top: `calc(${BAR_H}px + var(--stack-pad))`, height: "var(--tile-h)" }}
          >
            <p
              aria-hidden={active !== 0}
              className={`col-start-1 row-start-1 transition-opacity duration-200 ease-out motion-reduce:transition-none ${
                active === 0 ? "opacity-100" : "opacity-0"
              }`}
            >
              {BIO}
            </p>
            {PROJECTS.map((project, index) => (
              <div
                key={project.id}
                aria-hidden={active !== index + 1}
                className={`col-start-1 row-start-1 transition-opacity duration-200 ease-out motion-reduce:transition-none ${
                  active === index + 1 ? "opacity-100" : "opacity-0"
                }`}
              >
                <ProjectLines project={project} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="home-footer">
        <PearlFooter />
      </div>
    </div>
  );
}
