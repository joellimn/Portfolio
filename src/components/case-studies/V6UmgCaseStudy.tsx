"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ActiveStepProvider, StepGif, StepVideo } from "@/components/case-studies/CaseStudyVideo";
import { EndRoom } from "@/components/case-studies/EndRoom";
import { NextProject } from "@/components/case-studies/NextProject";
import { scrollToStudySection, SectionRail } from "@/components/case-studies/SectionRail";
import { PearlFooter } from "@/components/portfolio/PearlFooter";
import { RESUME } from "@/data/contact";

const media = (file: string) => `/assets/case-studies/v6/umg/${file}`;
const HERO_VIDEO = "/assets/work/v6/umg-textured.mp4";
const HERO_POSTER = "/assets/work/v6/umg-textured.png";

/** 409 : 734 columns and a 37px gap, taken from the 1200-wide frame. */
const ROW =
  "grid grid-cols-1 items-start gap-y-4 md:grid-cols-[409fr_734fr] md:gap-x-[3.083vw]";

function scrollParent(node: HTMLElement) {
  let el = node.parentElement;
  while (el) {
    if (/(auto|scroll)/.test(getComputedStyle(el).overflowY)) return el;
    el = el.parentElement;
  }
  return null;
}

function Nav() {
  return (
    <header
      className="sticky top-0 z-20 flex items-center justify-between bg-white pr-[5px] pl-[10px]"
      style={{ height: 26 }}
    >
      <Link href="/" className="whitespace-nowrap">
        JOEL C. LIM
      </Link>
      <nav aria-label="Pages" className="flex items-center">
        <Link href="/" className="p-[5px] transition-opacity hover:opacity-50">
          Work
        </Link>
        <a
          href={RESUME}
          target="_blank"
          rel="noreferrer"
          data-cursor="external"
          className="p-[5px] transition-opacity hover:opacity-50"
        >
          Resume
        </a>
        <Link href="/about" className="p-[5px] transition-opacity hover:opacity-50">
          About
        </Link>
      </nav>
    </header>
  );
}

function LineMarker({ kind }: { kind: "x" | "check" }) {
  const stroke = kind === "x" ? "#e11d1d" : "#1a9f4b";

  return (
    <svg
      aria-hidden
      viewBox="0 0 12 12"
      width="12"
      height="12"
      className="mt-[2px] shrink-0"
      fill="none"
    >
      {kind === "x" ? (
        <path
          d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="square"
        />
      ) : (
        <path
          d="M2 6.2L4.8 9L10 3"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      )}
    </svg>
  );
}

function Lines({
  items,
  marker = "disc",
}: {
  items: string[];
  marker?: "disc" | "x" | "check";
}) {
  if (marker === "x" || marker === "check") {
    return (
      <ul className="flex flex-col gap-[10px]">
        {items.map((item) => (
          <li key={item} className="flex gap-[6px]">
            <LineMarker kind={marker} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="flex list-disc flex-col gap-[10px] ps-[19.5px]">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

const PROCESS_CARDS = [
  { src: media("process-card-document.png"), alt: "Document", left: 0, width: 243 },
  { src: media("process-card-build.png"), alt: "Build", left: 246, width: 242 },
  { src: media("process-card-refine.png"), alt: "Refine", left: 491, width: 243 },
] as const;

const PROCESS_FRAME_WIDTH = 734;

function cardOffset(left: number, width: number) {
  return ((PROCESS_FRAME_WIDTH - left) / width) * 100;
}

function useScrollPin(stepCount: number, onProgress: (progress: number) => void) {
  const frameRef = useRef<HTMLDivElement>(null);
  const onProgressRef = useRef(onProgress);

  useEffect(() => {
    onProgressRef.current = onProgress;
  });

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const scroller = scrollParent(frame) ?? (document.scrollingElement as HTMLElement | null);
    if (!scroller) return;

    const steps = stepCount;
    let raw = 0;
    let locked = false;
    let armed = false;
    let correcting = false;
    let fromWheel = false;
    let anchor = 0;
    let visual = 0;
    let target = 0;
    let raf = 0;

    const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const distance = () => Math.max(frame.offsetHeight * 3.2, 1);
    const navLine = () =>
      frame.closest("article")?.querySelector("header")?.getBoundingClientRect().bottom ?? 26;

    // A short settle before the first beat, between beats, and before the page is released.
    const shownProgress = (value: number) => {
      const lead = 0.22;
      const hold = 0.34;
      if (value <= lead) return 0;
      if (value >= steps) return steps;
      const scaled = ((value - lead) / (steps - lead)) * steps;
      const index = Math.min(steps - 1, Math.floor(scaled));
      const frac = scaled - index;
      const move = 1 - hold;
      if (frac < move) return index + frac / move;
      return Math.min(steps, index + 1);
    };

    const tick = () => {
      raf = 0;
      const next = visual + (target - visual) * 0.22;
      visual = Math.abs(target - next) < 0.004 ? target : next;
      onProgressRef.current(visual);
      if (visual !== target) raf = requestAnimationFrame(tick);
    };

    const publish = () => {
      target = reduced() ? (raw <= 0 ? 0 : steps) : shownProgress(raw);
      if (reduced()) {
        visual = target;
        onProgressRef.current(visual);
        return;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const setTop = (value: number) => {
      if (Math.abs(scroller.scrollTop - value) < 0.5) return;
      correcting = true;
      scroller.scrollTo({ top: value, behavior: "instant" });
      requestAnimationFrame(() => {
        correcting = false;
      });
    };

    const freezeAtNav = () => {
      const top = frame.getBoundingClientRect().top;
      anchor = scroller.scrollTop + (top - navLine());
      locked = true;
      scroller.style.scrollBehavior = "auto";
      setTop(anchor);
    };

    const release = () => {
      locked = false;
      scroller.style.scrollBehavior = "";
    };

    const consume = (delta: number) => {
      if (delta === 0) return;
      raw = Math.min(steps, Math.max(0, raw + (delta / distance()) * steps));
      publish();
      if (raw <= 0 || raw >= steps) release();
    };

    const onScroll = () => {
      if (scroller.dataset.sectionJump) {
        locked = false;
        return;
      }
      if (correcting || reduced()) return;
      const line = navLine();
      const top = frame.getBoundingClientRect().top;

      if (!locked) {
        if (raw >= steps && top < line - 80) armed = true;
        const frameBottom = top + frame.offsetHeight;
        if (frameBottom < line && raw < steps) {
          raw = steps;
          publish();
          armed = true;
          return;
        }
        const enterDown = raw < steps && top <= line && frameBottom > line;
        const enterUp = armed && raw >= steps && top >= line - 8;
        if (!enterDown && !enterUp) return;
        freezeAtNav();
        return;
      }

      const travel = scroller.scrollTop - anchor;
      if (Math.abs(travel) < 0.5) return;
      // A section jump is one large scroll, not a wheel tick. Let it through.
      if (!fromWheel && Math.abs(travel) > 48) {
        release();
        return;
      }
      if (Math.abs(travel) > window.innerHeight * 0.85) {
        release();
        armed = travel > 0;
        raw = travel > 0 ? steps : 0;
        publish();
        return;
      }
      setTop(anchor);
      if (!fromWheel) consume(travel);
      fromWheel = false;
    };

    const wheelDelta = (event: WheelEvent) =>
      event.deltaMode === 1
        ? event.deltaY * 16
        : event.deltaMode === 2
          ? event.deltaY * window.innerHeight
          : event.deltaY;

    const onWheel = (event: WheelEvent) => {
      if (reduced()) return;
      const dy = wheelDelta(event);
      const down = dy > 0;
      const line = navLine();
      const top = frame.getBoundingClientRect().top;

      if (!locked) {
        const frameBottom = top + frame.offsetHeight;
        const enteringDown = down && raw < steps && top <= line + 14 && frameBottom > line;
        const enteringUp = !down && armed && raw >= steps && top >= line - 20 && top <= line + 48;
        if (!enteringDown && !enteringUp) return;
        freezeAtNav();
      }

      if ((down && raw >= steps) || (!down && raw <= 0)) {
        release();
        return;
      }

      event.preventDefault();
      fromWheel = true;
      consume(dy);
    };

    let touchY = 0;
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY ?? touchY;
      const dy = touchY - y;
      touchY = y;
      if (reduced()) return;
      const down = dy > 0;
      const line = navLine();
      const top = frame.getBoundingClientRect().top;
      if (!locked) {
        const frameBottom = top + frame.offsetHeight;
        const enteringDown = down && raw < steps && top <= line + 14 && frameBottom > line;
        const enteringUp = !down && armed && raw >= steps && top >= line - 20;
        if (!enteringDown && !enteringUp) return;
        freezeAtNav();
      }
      if ((down && raw >= steps) || (!down && raw <= 0)) {
        release();
        return;
      }
      event.preventDefault();
      consume(dy);
    };

    publish();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    scroller.addEventListener("wheel", onWheel, { passive: false, capture: true });
    scroller.addEventListener("touchstart", onTouchStart, { passive: true });
    scroller.addEventListener("touchmove", onTouchMove, { passive: false, capture: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      scroller.style.scrollBehavior = "";
      scroller.removeEventListener("scroll", onScroll);
      scroller.removeEventListener("wheel", onWheel, true);
      scroller.removeEventListener("touchstart", onTouchStart);
      scroller.removeEventListener("touchmove", onTouchMove, true);
    };
  }, [stepCount]);

  return frameRef;
}

function ProcessCards() {
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const frameRef = useScrollPin(PROCESS_CARDS.length, (progress) => {
    PROCESS_CARDS.forEach((card, index) => {
      const el = cardRefs.current[index];
      if (!el) return;
      const local = Math.min(1, Math.max(0, progress - index));
      el.style.transform = `translate3d(${(1 - local) * cardOffset(card.left, card.width)}%, 0, 0)`;
    });
  });

  return (
    <div
      ref={frameRef}
      data-process-cards
      className="relative w-full overflow-hidden"
      style={{ aspectRatio: `${PROCESS_FRAME_WIDTH} / 367` }}
      aria-label="Document with a Gemini agent, build in Codex, and refine with Figma MCP"
    >
      {PROCESS_CARDS.map((card, index) => (
        <div
          key={card.alt}
          ref={(node) => {
            cardRefs.current[index] = node;
          }}
          className="absolute top-0 h-full"
          style={{
            left: `${(card.left / PROCESS_FRAME_WIDTH) * 100}%`,
            width: `${(card.width / PROCESS_FRAME_WIDTH) * 100}%`,
            transform: `translate3d(${cardOffset(card.left, card.width)}%, 0, 0)`,
          }}
        >
          <Image
            src={card.src}
            alt={card.alt}
            fill
            quality={95}
            sizes="(min-width: 768px) 22vw, 40vw"
            className="object-cover"
          />
        </div>
      ))}
    </div>
  );
}

const SCREEN = { w: 734, h: 392 };

const POWER_MARKS = [
  { x: 68, y: 127.574, w: 73, h: 23 },
  { x: 104, y: 151.574, w: 524, h: 26 },
  { x: 63, y: 205.574, w: 607, h: 136 },
];

const SUBMIT_MARK = { x: 605, y: 314.574, w: 54, h: 28 };

const LOOKUP_MARKS = [
  { x: 144, y: 82.574, w: 75, h: 25 },
  { x: 70, y: 110.574, w: 198, h: 69 },
];

function markBox(mark: { x: number; y: number; w: number; h: number }) {
  return {
    left: `${(mark.x / SCREEN.w) * 100}%`,
    top: `${(mark.y / SCREEN.h) * 100}%`,
    width: `${(mark.w / SCREEN.w) * 100}%`,
    height: `${(mark.h / SCREEN.h) * 100}%`,
  };
}

function PowerAppsMarks() {
  const markRefs = useRef<Array<HTMLDivElement | null>>([]);
    const frameRef = useScrollPin(POWER_MARKS.length + 1, (progress) => {
    const frame = frameRef.current;
    const host = frame?.closest<HTMLElement>("[data-step]");
    const refineIndex = Number(host?.dataset.step ?? 0);
    if (frame) {
      const line = frame.closest("article")?.querySelector("header")?.getBoundingClientRect().bottom ?? 26;
      const top = frame.getBoundingClientRect().top;
      if (progress >= 1 && top <= line + 8) frame.dataset.holdStep = String(refineIndex + 1);
      else delete frame.dataset.holdStep;
      frame.dispatchEvent(new Event("pin-step", { bubbles: true }));
    }
    POWER_MARKS.forEach((_, index) => {
      const el = markRefs.current[index];
      if (!el) return;
      el.style.opacity = String(Math.min(1, Math.max(0, progress - 1 - index)));
    });
  });

  return (
    <div
      ref={frameRef}
      data-power-marks
      className="relative w-full overflow-hidden"
      style={{ aspectRatio: `${SCREEN.w} / ${SCREEN.h}` }}
    >
      <Image
        src={media("research-ecedee.png")}
        alt="The original Hardware Asset Management app in Power Apps"
        fill
        quality={95}
        sizes="(min-width: 768px) 62vw, 100vw"
        className="object-cover"
      />
      {POWER_MARKS.map((mark, index) => (
        <div
          key={index}
          ref={(node) => {
            markRefs.current[index] = node;
          }}
          aria-hidden
          className="pointer-events-none absolute bg-[rgb(255_0_0/0.35)]"
          style={{ ...markBox(mark), opacity: 0 }}
        />
      ))}
    </div>
  );
}

function CodexMorph() {
  const scanRef = useRef<HTMLDivElement>(null);
  const lookupRef = useRef<HTMLDivElement>(null);
  const submitRef = useRef<HTMLDivElement>(null);
  const lookupMarkRefs = useRef<Array<HTMLDivElement | null>>([]);
  const frameRef = useScrollPin(4, (progress) => {
    const scan = progress <= 1 ? 1 : progress >= 2 ? 0 : 2 - progress;
    const lookup = progress <= 1 ? 0 : progress >= 2 ? 1 : progress - 1;
    const submit = progress <= 1 ? progress : progress >= 2 ? 0 : 2 - progress;
    if (scanRef.current) scanRef.current.style.opacity = String(scan);
    if (lookupRef.current) lookupRef.current.style.opacity = String(lookup);
    if (submitRef.current) submitRef.current.style.opacity = String(Math.min(1, Math.max(0, submit)));
    LOOKUP_MARKS.forEach((_, index) => {
      const el = lookupMarkRefs.current[index];
      if (!el) return;
      el.style.opacity = String(Math.min(1, Math.max(0, progress - 2 - index)));
    });
  });

  return (
    <div
      ref={frameRef}
      data-codex-morph
      className="relative w-full overflow-hidden"
      style={{ aspectRatio: `${SCREEN.w} / ${SCREEN.h}` }}
    >
      <div ref={scanRef} className="absolute inset-0">
        <Image
          src={media("codex-a-ecedee.png")}
          alt="The Codex rebuild of Hardware Asset Management, still on the scan screen"
          fill
          quality={95}
          sizes="(min-width: 768px) 62vw, 100vw"
          className="object-cover"
        />
        <div
          ref={submitRef}
          aria-hidden
          className="pointer-events-none absolute bg-[rgb(255_0_0/0.35)]"
          style={{ ...markBox(SUBMIT_MARK), opacity: 0 }}
        />
      </div>
      <div ref={lookupRef} className="absolute inset-0" style={{ opacity: 0 }}>
        <Image
          src={media("codex-b-ecedee.png")}
          alt="The Codex rebuild with lookup results and large KPI headers"
          fill
          quality={95}
          sizes="(min-width: 768px) 62vw, 100vw"
          className="object-cover"
        />
        {LOOKUP_MARKS.map((mark, index) => (
          <div
            key={index}
            ref={(node) => {
              lookupMarkRefs.current[index] = node;
            }}
            aria-hidden
            className="pointer-events-none absolute bg-[rgb(255_0_0/0.35)]"
            style={{ ...markBox(mark), opacity: 0 }}
          />
        ))}
      </div>
    </div>
  );
}

function Still({
  src,
  alt,
  ratio,
  unoptimized = false,
}: {
  src: string;
  alt: string;
  ratio: string;
  unoptimized?: boolean;
}) {
  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: ratio }}>
      <Image
        src={src}
        alt={alt}
        fill
        quality={95}
        unoptimized={unoptimized}
        sizes="(min-width: 768px) 62vw, 100vw"
        className="object-cover"
      />
    </div>
  );
}

function Recording({
  src,
  poster,
  label,
  ratio,
  className = "",
}: {
  src: string;
  poster: string;
  label: string;
  ratio: string;
  className?: string;
}) {
  return (
    <div className={`relative w-full overflow-hidden ${className}`} style={{ aspectRatio: ratio }}>
      <StepVideo
        src={src}
        poster={poster}
        aria-label={label}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  );
}

function MetaPair({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p>{label}</p>
      <p className="opacity-50">{value}</p>
    </div>
  );
}

function CodeIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none">
      <path d="M6 4.5 2.5 8 6 11.5M10 4.5 13.5 8 10 11.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none">
      <path d="M8 1.83v12.34M14.17 8H1.83M12.36 3.64 3.64 12.36M12.36 12.36 3.64 3.64" stroke="currentColor" strokeWidth="0.8" strokeLinecap="square" />
    </svg>
  );
}

type Step = {
  label: string;
  body: ReactNode;
  visuals: ReactNode[];
};

const STEPS: Step[] = [
  {
    label: "Project Info",
    body: (
      <div className="flex flex-col gap-8">
        <p>
          At Universal Music Group, I designed an asset management application overseeing 6,000+
          assets, alongside several additional apps, during a company-wide migration that delivered
          more than $3 million in cost savings.
        </p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-4">
          <MetaPair label="Role" value="Sole UX Design Intern" />
          <MetaPair label="Team" value="UMG Internal Tools Team" />
          <MetaPair label="Timeline" value="June 2026 – August 2026" />
          <MetaPair
            label="Tools/Skills"
            value="Figma MCP, Gemini Enterprise Agents, Codex, MS Power Platform"
          />
        </div>
      </div>
    ),
    visuals: [
      <Recording
        key="hero"
        src={HERO_VIDEO}
        poster={HERO_POSTER}
        label="Hardware Asset Management on a textured concert background"
        ratio="734 / 465"
      />,
    ],
  },
  {
    label: "Problem",
    body: (
      <>
        <p>
          There were over 800 internal tooling apps in the Microsoft Power Apps platform that
          required migration and modernization. I was tasked with building a scalable migration
          workflow and redesigning the core interfaces.
        </p>
        <p>
          I quickly ran into two core hurdles: the sheer volume of applications requiring
          migration, and the difficulty of deciphering the undocumented functionality behind each
          one.
        </p>
      </>
    ),
    visuals: [
      <StepGif
        key="power"
        src="/assets/case-studies/umg/DevResources.gif"
        poster="/assets/case-studies/umg/DevResources-poster.png"
        alt="The Power Apps home screen"
        ratio="1513 / 888"
      />,
    ],
  },
  {
    label: "Process",
    body: (
      <>
        <p>I utilized a combination of 3 AI tools to combat these hurdles.</p>
        <Lines
          items={[
            "A Custom Gemini Agent to Document functionality",
            "Codex to Build in code",
            "Figma MCP for UI refinements",
          ]}
        />
      </>
    ),
    visuals: [
      <ProcessCards key="cards" />,
    ],
  },
  {
    label: "Process",
    body: (
      <>
        <p className="flex items-center gap-[3px]">
          <svg aria-hidden viewBox="0 0 16.85 20" className="size-4" fill="none">
            <path
              d="M10.52 14.29H5.07M8.46 10.5H5.07M10.99.75H.75v18.5h15.35V6.07L10.99.75ZM10.52 1.3v5.35h5.1"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
          Document
        </p>
        <p>
          I benchmarked three agent-building platforms (Gemini, Glean, and OpenAI) across a 30-app
          test batch, ultimately selecting Gemini for its superior output accuracy and long-term
          iteration capabilities.
        </p>
      </>
    ),
    visuals: [
      <Recording
        key="vertex"
        src={media("vertex.mp4")}
        poster={media("vertex-poster.png")}
        label="Building the Gemini agent that documents a Power App"
        ratio="734 / 459"
        className="border border-black/[0.03]"
      />,
    ],
  },
  {
    label: "Process",
    body: (
      <>
        <p className="flex items-center gap-[3px]">
          <CodeIcon />
          Build
        </p>
        <p>I took those documents straight to Codex to rebuild the apps in code.</p>
      </>
    ),
    visuals: [
      <Recording
        key="codex"
        src={media("codex.mp4")}
        poster={media("codex-poster.png")}
        label="Rebuilding an app in Codex"
        ratio="734 / 459"
      />,
    ],
  },
  {
    label: "Process",
    body: (
      <>
        <p className="flex items-center gap-[3px]">
          <StarIcon />
          Refine
        </p>
        <p>
          My manager selected several high-priority apps for deep UX refinements: the first pick
          was the Hardware Asset Management app, chosen for its straightforward functionality and
          high daily usage.
        </p>
        <div className="mt-5">
          <p>Hardware Asset Management App</p>
          <div className="mt-[6px]">
            <MetaPair label="Function" value="Scan and track hardware inventory" />
            <MetaPair label="Usage" value="High daily usage, managing over 2,000 assets" />
            <MetaPair label="Users" value="Asset Operations Team" />
          </div>
        </div>
      </>
    ),
    visuals: [<PowerAppsMarks key="power-apps" />],
  },
  {
    label: "Design",
    body: (
      <>
        <p>User Research</p>
        <p>Interviewing a daily user left me with 3 key pain points.</p>
        <Lines
          marker="x"
          items={[
            "Hardware lookup was buried behind the scan flow.",
            "Inconsistent spacing and typography created visual clutter.",
            "Limited screen real estate caused constant scrolling.",
          ]}
        />
      </>
    ),
    visuals: [<span key="hold" aria-hidden className="-mt-[4px] block h-0" />],
  },
  {
    label: "Design",
    body: (
      <>
        <p>Building on Codex</p>
        <p>Those pain points along with generated documents were inputted to Codex, but there were still some issues.</p>
        <Lines
          marker="x"
          items={[
            "Clicking on Submit is still the only way to go from Scan hardware to Lookup results.",
            "“Lookup Results” offered no clear orientation, missing active button states to confirm the current view.",
            "Large, low-value KPI headers that wasted prime screen space.",
          ]}
        />
      </>
    ),
    visuals: [<CodexMorph key="codex" />],
  },
  {
    label: "Design",
    body: (
      <>
        <p>Refining on Figma</p>
        <p>In Figma, I addressed the remaining pain points that Codex left unresolved.</p>
        <Lines
          items={[
            "Introduced a traditional tab layout to enable direct switching",
            "Standardized spacing, typography, and UI styling for a modern interface.",
            "Slimmed down the top navigation bar to create maximum screen real estate.",
          ]}
          marker="check"
        />
      </>
    ),
    visuals: [
      <Recording
        key="hardware"
        src={media("hardware.mp4")}
        poster={media("hardware-poster.png")}
        label="The refined Hardware Asset Management interface"
        ratio="734 / 509"
      />,
    ],
  },
  {
    label: "Impact",
    body: (
      <Lines
        items={[
          "Helped execute a company-wide workspace migration that streamlined internal tooling and delivered over $3 million in cost savings.",
          "Documented 100+ apps with their core functions, edge cases, and rebuild specs, leaving the team with a clear workflow to handle future migrations.",
          "Redesigned 5 high-priority apps supporting 10+ daily users each, using these final builds to train an AI agent to generate better UI recommendations in future rebuild plans.",
        ]}
      />
    ),
    visuals: [
      <Still
        key="impact"
        src={media("impact-ecedee.png")}
        alt="The Universal Music Group Nashville logo set into the lobby floor"
        ratio="734 / 415"
      />,
    ],
  },
  {
    label: "Takeaways",
    body: (
      <Lines
        items={[
          "When leveraging an AI workflow, I learned to prioritize long-term sustainability and iteration.",
          "Utilizing an AI workflow placed an even greater emphasis on collaboration, which I addressed through asynchronous handoffs and targeted interview meetings.",
        ]}
      />
    ),
    visuals: [
      <Still
        key="takeaways"
        src={media("takeaways-ecedee.png")}
        alt="Joel Lim in the Universal Music Group Nashville office"
        ratio="734 / 415"
      />,
    ],
  },
];

const LABELS = [...new Set(STEPS.map((step) => step.label))];

function useActiveStep(rootRef: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const scroller = scrollParent(root);
    let frame = 0;

    const update = () => {
      frame = 0;
      const anchor = root.querySelector<HTMLElement>("[data-text-anchor]");
      const visuals = [...root.querySelectorAll<HTMLElement>("[data-step]")];
      const copies = [...root.querySelectorAll<HTMLElement>("[data-copy]")];
      if (!anchor || visuals.length === 0 || copies.length === 0) return;

      const textBottom = (index: number) => {
        const copy = copies[index];
        const lowest = copy?.lastElementChild ?? copy;
        return lowest?.getBoundingClientRect().bottom ?? 0;
      };
      const nextImageTop = (index: number) => {
        const frames = visuals.filter((visual) => Number(visual.dataset.step) === index + 1);
        if (frames.length === 0) return Infinity;
        return Math.min(...frames.map((visual) => visual.getBoundingClientRect().top));
      };

      let step = 0;
      const last = copies.length - 1;
      while (step < last && nextImageTop(step) <= textBottom(step)) step += 1;
      const hold = root.querySelector<HTMLElement>("[data-hold-step]");
      const held = Number(hold?.dataset.holdStep);
      const line = root.closest("article")?.querySelector("header")?.getBoundingClientRect().bottom ?? 26;
      if (hold && !Number.isNaN(held) && hold.getBoundingClientRect().top <= line + 8) {
        step = Math.max(step, held);
      }
      setActive(step);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    const target = scroller ?? window;
    target.addEventListener("scroll", schedule, { passive: true });
    root.addEventListener("pin-step", schedule);
    window.addEventListener("resize", schedule);
    return () => {
      target.removeEventListener("scroll", schedule);
      root.removeEventListener("pin-step", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [rootRef]);

  return active;
}

function Study() {
  const rootRef = useRef<HTMLDivElement>(null);
  const active = useActiveStep(rootRef);
  const label = STEPS[active]?.label;

  return (
    <ActiveStepProvider step={active}>
    <div ref={rootRef} data-study className="mt-[240px] pt-[30px]">
    <div className={ROW}>
      <div className="sticky top-[56px] z-10 hidden self-start md:block" data-text-anchor>
        <SectionRail
          labels={LABELS}
          active={label ?? LABELS[0]}
          onSelect={(next) => {
            const root = rootRef.current;
            if (!root) return;
            const index = STEPS.findIndex((step) => step.label === next);
            if (index >= 0) scrollToStudySection(root, index);
          }}
        />
        <div className="relative mt-[30px]">
          {STEPS.map((step, index) => (
            <div
              key={step.label + index}
              data-copy={index}
              aria-hidden={index !== active}
              className={`flex flex-col gap-[10px] transition-opacity duration-200 ease-out ${
                index === active
                  ? "relative opacity-100"
                  : "pointer-events-none absolute inset-x-0 top-0 opacity-0"
              }`}
            >
              {step.body}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-[4px]">
        {STEPS.map((step, index) =>
          step.visuals.map((visual, visualIndex) => (
            <div key={`${step.label}-${visualIndex}`} data-step={index}>
              <div className="mb-4 flex flex-col gap-[10px] md:hidden">
                <p>{step.label}</p>
                <div className="mt-[30px] flex flex-col gap-[10px]">{step.body}</div>
              </div>
              {visual}
            </div>
          )),
        )}
      </div>
    </div>
    <div className={ROW}>
      <div className="hidden md:block" aria-hidden />
      <div className="flex flex-col gap-[4px]">
        <NextProject
          href="/soar"
          title="U.S. Army: Modernized a manual application review."
          image={{
            src: "/assets/case-studies/v6/soar/soar-hero-thumb-2-poster.png",
            alt: "The SOAR application review dashboard",
          }}
        />
        <EndRoom />
      </div>
    </div>
    </div>
    </ActiveStepProvider>
  );
}

export function V6UmgCaseStudy() {
  return (
    <article className="min-h-full bg-[#fafafa] font-montserrat text-[13px] leading-[16px] text-black">
      <Nav />
      <div className="px-[10px]">
        <Study />
      </div>
      <PearlFooter />
    </article>
  );
}
