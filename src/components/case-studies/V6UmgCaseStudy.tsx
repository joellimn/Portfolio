"use client";

import { useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PauseButton } from "@/components/case-studies/CaseStudyVideo";
import { EndRoom } from "@/components/case-studies/EndRoom";
import { NextProject } from "@/components/case-studies/NextProject";
import { PearlFooter } from "@/components/portfolio/PearlFooter";
import { RESUME } from "@/data/contact";

const media = (file: string) => `/assets/case-studies/v6/umg/${file}`;

function Nav() {
  return (
    <header
      aria-hidden
      className="invisible sticky top-0 z-20 flex items-center justify-between bg-white pr-[5px] pl-[10px]"
      style={{ height: 30 }}
    >
      <Link href="/" className="whitespace-nowrap">
        Joel Lim
      </Link>
      <nav aria-label="Pages" className="flex items-center">
        <Link href="/" className="p-[5px] transition-opacity hover:opacity-60">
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
        <Link href="/about" className="p-[5px] transition-opacity hover:opacity-60">
          About
        </Link>
      </nav>
    </header>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <p>
      <span className="text-black/50">{label}</span>
      <br />
      {value}
    </p>
  );
}

function Overview() {
  return (
    <section
      aria-label="Overview"
      data-nav=""
      className="pt-[80px] font-host leading-[17px] font-normal md:h-[calc(100dvh-30px)]"
    >
      <div className="grid grid-cols-1 items-start gap-y-[34px] md:h-full md:grid-cols-12 md:gap-x-[10px]">
        <div className="flex flex-col gap-[34px] md:sticky md:top-[30px] md:col-span-3 md:self-start">
          <div className="flex flex-col gap-[10px]">
            <p className="text-[20px] leading-[27px] font-medium">Overview</p>
            <p>
              At Universal Music Group, I designed an asset management application overseeing
              6,000+ assets, alongside several additional apps, during a company-wide migration
              that delivered more than $3 million in cost savings.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-[10px]">
            <Meta label="Role" value="Sole UX Design Intern" />
            <Meta label="Timeline" value="June 2026 - August 2026" />
            <Meta label="Team" value="UMG Internal Tools Team" />
            <Meta
              label="Tools/Skills"
              value="Figma MCP, Gemini Enterprise Agents, Codex, MS Power Platform"
            />
          </div>
        </div>
        <div className="relative h-[calc(100dvh-30px)] overflow-hidden md:col-span-8 md:col-start-5 md:h-full">
          <Image
            src={media("overview-universal.png")}
            alt="The Universal Music Group headquarters at dusk, with the Universal sign lit over the water"
            fill
            quality={95}
            priority
            sizes="(min-width: 768px) 66vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}

const PROCESS_VARIANTS = [
  {
    title: "Document",
    frame: media("process-vertex.mp4"),
    poster: media("process-vertex.png"),
    cover: media("process-cover-01.svg"),
    body: "I benchmarked three agent-building platforms (Gemini, Glean, and OpenAI) across a 30-app test batch, ultimately selecting Gemini for its superior output accuracy and long-term iteration capabilities.",
  },
  {
    title: "Build",
    frame: media("process-codex.mp4"),
    poster: media("process-codex.png"),
    cover: media("process-cover-02.svg"),
    body: "Using an agents.md configuration, I fed those specs straight into Codex to go directly from documentation to building in code. I chose Codex intentionally because it is openly accessible to all employees, allowing any team member to revise and maintain the tools moving forward.",
  },
  {
    title: "Refine",
    frame: media("process-figma.mp4"),
    poster: media("process-figma.png"),
    cover: media("process-cover-03.svg?v=2"),
    body: "My manager selected several high-priority apps for deep UX refinements, and I fed those design improvements directly back into our agents.md file to elevate the quality of future Codex builds.",
  },
] as const;

function ProcessIcon({ title }: { title: (typeof PROCESS_VARIANTS)[number]["title"] }) {
  if (title === "Build") return <CodeIcon />;
  if (title === "Refine") return <StarIcon />;
  return (
    <svg aria-hidden viewBox="0 0 16.85 20" className="size-4" fill="none">
      <path
        d="M10.52 14.29H5.07M8.46 10.5H5.07M10.99.75H.75v18.5h15.35V6.07L10.99.75ZM10.52 1.3v5.35h5.1"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

const EXPAND_MS = 700;
const COLLAPSE_MS = 350;

function ProcessFrame({ src, poster, play }: { src: string; poster: string; play: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.pause();
    video.currentTime = 0;
    if (play && reduced === false) void video.play().catch(() => {});
  }, [play, reduced]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
    />
  );
}

function Process() {
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [ready, setReady] = useState<number | null>(null);
  const expandedRef = useRef<number | null>(null);
  const expandTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (expandTimer.current) window.clearTimeout(expandTimer.current);
    };
  }, []);

  const openCard = (index: number) => {
    expandedRef.current = index;
    setActive(index);
    setExpanded(index);
    setReady(null);
    if (expandTimer.current) window.clearTimeout(expandTimer.current);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    expandTimer.current = window.setTimeout(() => {
      if (expandedRef.current === index) setReady(index);
    }, reduce ? 0 : EXPAND_MS);
  };

  const closeCards = () => {
    expandedRef.current = null;
    setExpanded(null);
    setReady(null);
    if (expandTimer.current) window.clearTimeout(expandTimer.current);
  };

  return (
    <section
      aria-label="Process"
      data-nav=""
      className="mt-[85px] flex flex-col gap-[10px] font-host leading-[17px] font-normal md:grid md:h-[calc(100dvh-30px)] md:grid-rows-[auto_minmax(0,1fr)_auto] md:overflow-hidden md:pb-[20px]"
    >
      <div className="flex shrink-0 flex-col gap-[10px]">
        <p className="text-[20px] leading-[27px] font-medium">Process</p>
        <p>I utilized a combination of 3 AI tools to combat these hurdles.</p>
      </div>
      <div className="flex w-full items-end md:h-full md:min-h-0 md:[container-type:size]">
      <div
        className="flex aspect-[1179/515] w-full min-h-0 overflow-hidden md:aspect-auto md:h-[min(100cqh,calc(100cqw*515/1179))]"
        onMouseLeave={closeCards}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) closeCards();
        }}
      >
        {PROCESS_VARIANTS.map((item, index) => {
          const selected = index === active;
          const open = expanded === index;
          const duration = `${expanded === null ? COLLAPSE_MS : EXPAND_MS}ms`;
          return (
            <button
              key={item.title}
              type="button"
              aria-pressed={selected}
              onMouseEnter={() => openCard(index)}
              onFocus={() => openCard(index)}
              className={`relative h-full min-w-0 flex-1 overflow-hidden transition-[flex-grow] ease-out motion-reduce:transition-none ${index > 0 ? "-ml-px" : ""} ${index === PROCESS_VARIANTS.length - 1 ? "-mr-px" : ""}`}
              style={{
                flexGrow: expanded === null ? 1 : open ? 664 : 168,
                transitionDuration: duration,
              }}
            >
              <ProcessFrame src={item.frame} poster={item.poster} play={ready === index} />
              <div
                className={`pointer-events-none absolute inset-0 bg-black/68 transition-opacity ease-out motion-reduce:transition-none ${open ? "opacity-0" : "opacity-100"}`}
                style={{
                  transitionDuration: duration,
                  maskImage: `url("${item.cover}"), linear-gradient(#fff, #fff)`,
                  WebkitMaskImage: `url("${item.cover}"), linear-gradient(#fff, #fff)`,
                  maskSize: "auto calc(100% + 2px), 100% 100%",
                  WebkitMaskSize: "auto calc(100% + 2px), 100% 100%",
                  maskPosition: "center, center",
                  WebkitMaskPosition: "center, center",
                  maskRepeat: "no-repeat, no-repeat",
                  WebkitMaskRepeat: "no-repeat, no-repeat",
                  maskComposite: "exclude",
                  WebkitMaskComposite: "xor",
                }}
              />
              <span className="sr-only">{item.title}</span>
            </button>
          );
        })}
      </div>
      </div>
      <div className="grid shrink-0 md:w-[calc(50%-5px)]">
        {PROCESS_VARIANTS.map((item, index) => {
          const selected = index === active;
          return (
            <div
              key={item.title}
              aria-hidden={selected ? undefined : true}
              aria-live={selected ? "polite" : undefined}
              className={`col-start-1 row-start-1 flex flex-col gap-[5px] ${selected ? "visible" : "invisible pointer-events-none"}`}
            >
              <p className="flex items-center gap-[6px] font-medium">
                <ProcessIcon title={item.title} />
                {item.title}
              </p>
              <p>{item.body}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Problem() {
  return (
    <section
      aria-label="Problem"
      data-nav=""
      className="relative mt-[85px] -mx-[10px] font-host leading-[17px] font-normal text-white"
      style={{
        background:
          "radial-gradient(ellipse 78% 100% at 50% 46%, #e8eef3 0%, #8d9aa3 38%, #3e4c54 100%)",
      }}
    >
      <div className="relative flex flex-col gap-6 px-[10px] py-10 md:h-[calc(100dvh-30px)] md:gap-0 md:p-0">
        <div className="relative mx-auto flex w-full max-w-[677px] flex-col items-end gap-[10px] md:absolute md:top-1/2 md:left-1/2 md:w-[56.417%] md:max-w-none md:-translate-x-1/2 md:-translate-y-1/2">
          <div
            className="relative w-full overflow-hidden rounded-[8px] border-[6px] border-white/30"
            style={{ aspectRatio: "677 / 356" }}
          >
            <Image
              src={media("problem-app.png")}
              alt="The Hardware Asset Management Power App used to scan equipment"
              fill
              quality={95}
              sizes="(min-width: 768px) 56vw, 100vw"
              className="object-cover"
            />
          </div>
          <p className="text-[10px] leading-[13px]">Example outdated app</p>
        </div>
        <div className="flex flex-col gap-6 md:absolute md:inset-y-0 md:left-0 md:w-[605px] md:justify-between md:p-[10px]">
          <div className="flex flex-col gap-[10px]">
            <p className="text-[20px] leading-[27px] font-medium">Problem</p>
            <p className="text-[20px] leading-[27px]">Over 800+ Outdated Internal Tools</p>
          </div>
          <p className="py-[10px] md:max-w-[585px]">
            Tasked with modernizing over 800 legacy Microsoft Power Apps tools through a scalable
            migration workflow and interface redesign, I quickly faced two core hurdles: massive
            application volume and undocumented functionality.
          </p>
        </div>
      </div>
    </section>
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

type Mark = { left: string; top: string; width: string; height: string };

function Marks({ marks, active }: { marks: Mark[]; active: number | null }) {
  return (
    <>
      {marks.map((mark, index) => (
        <div
          key={`${mark.top}-${mark.left}`}
          aria-hidden
          className={`pointer-events-none absolute transition-opacity duration-200 ease-out motion-reduce:transition-none ${active === index ? "opacity-100" : "opacity-0"}`}
          style={{ ...mark, backgroundColor: "rgb(255 89 89 / 0.54)" }}
        />
      ))}
    </>
  );
}

const RESEARCH_MARKS: Mark[] = [
  { left: "10.94%", top: "34.66%", width: "9.52%", height: "4.93%" },
  { left: "16.06%", top: "39.79%", width: "67.97%", height: "3.63%" },
  { left: "10.30%", top: "54.25%", width: "79.44%", height: "19.52%" },
];

const RESEARCH_POINTS = [
  "Hardware lookup was buried behind the scan flow.",
  "Inconsistent spacing and typography created visual clutter.",
  "Limited screen real estate caused constant scrolling.",
];

function PainList({
  items,
  onHover,
}: {
  items: string[];
  onHover: (index: number | null) => void;
}) {
  return (
    <ul className="flex flex-col gap-[10px]" onMouseLeave={() => onHover(null)}>
      {items.map((item, index) => {
        const number = String(index + 1).padStart(2, "0");
        return (
          <li
            key={item}
            onMouseEnter={() => onHover(index)}
            onFocus={() => onHover(index)}
            onBlur={() => onHover(null)}
            tabIndex={0}
            className="group flex cursor-default items-start gap-[6px] rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <span className="relative shrink-0">
              <span className="invisible" aria-hidden>
                {number}
              </span>
              <span className="absolute top-0 left-0 transition-opacity duration-200 group-hover:opacity-0 group-focus-visible:opacity-0 motion-reduce:transition-none [@media(hover:none)]:opacity-0">
                <LineMarker kind="x" />
              </span>
              <span className="absolute top-0 left-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100">
                {number}
              </span>
            </span>
            <span>{item}</span>
          </li>
        );
      })}
    </ul>
  );
}

const DESIGN_FACTS = [
  ["01", "Function", "Scan and track hardware inventory"],
  ["02", "Usage", "High daily usage, managing over 2,000 assets"],
  ["03", "Users", "Asset Operations Team"],
] as const;

function Design() {
  return (
    <section aria-label="Design" data-nav="" className="mt-[85px] font-host leading-[17px] font-normal">
      <div className="flex flex-col gap-[10px]">
        <p className="text-[20px] leading-[27px] font-medium">Design</p>
        <p className="max-w-[784px] text-black/50">
          Lets take a closer look at my design process through an example app.
        </p>
      </div>
      <div className="mt-[10px] flex max-w-[896px] flex-col gap-[5px]">
        <p className="font-medium">Hardware Asset Management App</p>
        <div className="grid grid-cols-1 gap-[10px] md:grid-cols-3">
          {DESIGN_FACTS.map(([number, label, value]) => (
            <div key={number} className="flex items-start gap-[10px]">
              <span className="text-black/50">{number}</span>
              <p>
                <span className="text-black/50">{label}</span>
                <br />
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function UserResearch() {
  const [active, setActive] = useState<number | null>(null);

  return (
    <section aria-label="User research" className="mt-[85px] font-host leading-[17px] font-normal">
      <div className="grid grid-cols-1 gap-y-[34px] md:grid-cols-12 md:gap-x-[10px]">
        <div className="md:col-span-3">
          <div className="flex flex-col gap-[5px] md:sticky md:top-[30px]">
          <div className="flex flex-col gap-[5px]">
            <p className="font-medium">User Research</p>
            <p>Interviewing a daily user left me with 3 key pain points.</p>
          </div>
          <PainList items={RESEARCH_POINTS} onHover={setActive} />
          </div>
        </div>
        <div className="md:col-span-8 md:col-start-5">
          <div className="relative w-full">
            <img
              src={media("design-power-framed.png")}
              alt="The original Hardware Asset Management Power App"
              width={4096}
              height={2920}
              decoding="async"
              className="block h-auto w-full"
            />
            <Marks marks={RESEARCH_MARKS} active={active} />
          </div>
          <p className="pt-[10px] text-right text-[10px] leading-[13px]">Original Power App</p>
        </div>
      </div>
    </section>
  );
}

const CODEX_POINTS = [
  "Clicking on Submit is still the only way to go from Scan hardware to Lookup results.",
  "“Lookup Results” offered no clear orientation, missing active button states to confirm the current view.",
  "Large, low-value KPI headers that wasted prime screen space.",
];

const CODEX_VIEWS = ["scan", "lookup", "lookup"] as const;

const SCAN_MARK: Mark = { left: "81.25%", top: "72.05%", width: "6.45%", height: "4.79%" };
const CODEX_LOOKUP_MARKS: Mark[] = [
  { left: "20.85%", top: "29.32%", width: "9.96%", height: "4.45%" },
  { left: "11.04%", top: "34.11%", width: "26.12%", height: "13.42%" },
];

function CodexRebuild() {
  const [active, setActive] = useState<number | null>(null);
  const [view, setView] = useState<(typeof CODEX_VIEWS)[number]>("scan");

  const hover = (index: number | null) => {
    setActive(index);
    if (index !== null) setView(CODEX_VIEWS[index]);
  };

  const scanMark = active === 0 ? 0 : null;
  const lookupMark = active === 1 ? 0 : active === 2 ? 1 : null;

  return (
    <section aria-label="Codex rebuild" className="mt-[85px] font-host leading-[17px] font-normal">
      <div className="grid grid-cols-1 gap-y-[34px] md:grid-cols-12 md:gap-x-[10px]">
        <div className="md:col-span-3">
          <div className="flex flex-col gap-[5px] md:sticky md:top-[30px]">
          <p className="font-medium">Building on Codex</p>
          <p>Those pain points along with generated documents were inputted to Codex.</p>
          <PainList items={CODEX_POINTS} onHover={hover} />
          </div>
        </div>
        <div className="md:col-span-8 md:col-start-5">
          <figure>
            <div className="relative w-full">
              <img
                src={media("design-codex-scan-framed.png")}
                alt="The Codex rebuild on the Scan Hardware screen"
                width={4096}
                height={2920}
                decoding="async"
                aria-hidden={view !== "scan"}
                className={`block h-auto w-full transition-opacity duration-500 ease-out motion-reduce:transition-none ${view === "scan" ? "opacity-100" : "opacity-0"}`}
              />
              <div
                aria-hidden={view !== "scan"}
                className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ease-out motion-reduce:transition-none ${view === "scan" ? "opacity-100" : "opacity-0"}`}
              >
                <Marks marks={[SCAN_MARK]} active={scanMark} />
              </div>
              <div
                aria-hidden={view !== "lookup"}
                className={`absolute inset-0 transition-opacity duration-500 ease-out motion-reduce:transition-none ${view === "lookup" ? "opacity-100" : "opacity-0"}`}
              >
                <img
                  src={media("design-codex-lookup-framed.png")}
                  alt="The Codex rebuild on the Lookup Results screen"
                  width={4096}
                  height={2920}
                  decoding="async"
                  className="h-full w-full object-contain"
                />
                <Marks marks={CODEX_LOOKUP_MARKS} active={lookupMark} />
              </div>
            </div>
            <div className="mt-[10px] flex justify-end gap-[5px] text-[10px] leading-[13px]">
              <button
                type="button"
                aria-pressed={view === "scan"}
                onClick={() => setView("scan")}
                className={view === "scan" ? "font-medium" : "text-black/40"}
              >
                Scan Hardware
              </button>
              <button
                type="button"
                aria-pressed={view === "lookup"}
                onClick={() => setView("lookup")}
                className={view === "lookup" ? "font-medium" : "text-black/40"}
              >
                Lookup Results
              </button>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}

function RefineCover() {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const [hold, setHold] = useState<"auto" | "play" | "pause">("auto");
  const playing = hold === "play" || (hold === "auto" && reduced === false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    if (playing) void video.play().catch(() => {});
    else video.pause();
  }, [playing]);

  return (
    <>
      <video
        ref={ref}
        src={media("design-refine-cover.mp4")}
        poster={media("design-refine-cover.png")}
        muted
        loop
        playsInline
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover object-top"
      />
      <PauseButton
        paused={!playing}
        label="Refining on Figma"
        onToggle={() => setHold(playing ? "pause" : "play")}
      />
    </>
  );
}

function RefineCopy({ className }: { className: string }) {
  return (
    <div className={className}>
      <p className="font-medium">Refining on Figma</p>
      <p>In Figma, I addressed the remaining pain points that Codex left unresolved.</p>
    </div>
  );
}

function RefineFigma() {
  return (
    <section aria-label="Refining on Figma" className="mt-[85px] font-host leading-[17px] font-normal">
      <RefineCopy className="mb-[10px] flex flex-col gap-[5px] md:hidden" />
      <div className="relative -mx-[10px] h-[min(calc(100vw*1460/2048),calc(100dvh-30px))] overflow-hidden md:h-[calc(100dvh-30px)]">
        <RefineCover />
        <RefineCopy className="absolute top-[20px] left-[10px] z-10 hidden max-w-[500px] flex-col gap-[5px] text-white md:flex" />
      </div>
    </section>
  );
}

const IMPACT_LINES = [
  ["01", "Helped execute a company-wide workspace migration that streamlined internal tooling and delivered over $3 million in cost savings."],
  ["02", "Documented 100+ apps with their core functions, edge cases, and rebuild specs, leaving the team with a clear workflow to handle future migrations."],
  ["03", "Redesigned 5 high-priority apps supporting 10+ daily users each, using these final builds to train an AI agent to generate better UI recommendations in future rebuild plans."],
] as const;

function Impact() {
  return (
    <section
      aria-label="Impact"
      data-nav=""
      className="relative -mx-[10px] mt-[85px] h-[calc(100dvh-30px)] overflow-clip font-host leading-[17px] font-normal text-white"
    >
      <div className="absolute inset-0">
        <Image
          src={media("impact-cover.png")}
          alt="The Universal Music Group Nashville lobby, with a chain chandelier over the lounge and the Universal wall mark"
          fill
          quality={95}
          sizes="100vw"
          className="object-cover object-bottom"
        />
      </div>
      <div className="relative z-10 flex h-full flex-col">
        <p className="px-[10px] pt-[20px] text-[20px] leading-[27px] font-medium">Impact</p>
        <div className="flex min-h-0 flex-1 flex-col pt-[5px]">
          <div className="sticky bottom-0 mt-auto flex gap-[10px] px-[10px] pb-[20px]">
            {IMPACT_LINES.map(([number, line]) => (
              <p key={number} className="min-w-0 flex-1">
                {number}
                <br />
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const TAKEAWAYS = [
  ["01", "When leveraging an AI workflow, I learned to prioritize long-term sustainability and iteration."],
  ["02", "Utilizing an AI workflow placed an even greater emphasis on collaboration, which I addressed through asynchronous handoffs and targeted interview meetings."],
] as const;

function Next() {
  return (
    <div className="grid grid-cols-1 items-start gap-y-4 font-host leading-[17px] font-normal md:grid-cols-12 md:gap-x-[10px]">
      <div className="flex flex-col gap-[5px] md:col-span-8 md:col-start-5">
        <NextProject
          href="/soar"
          title="U.S. Army: Modernized a Manual Application Review"
          image={{
            src: "/assets/case-studies/v6/soar/design-hero.jpg",
            alt: "The SOAR application review dashboard on an orange gradient",
          }}
        />
        <EndRoom />
      </div>
    </div>
  );
}

function Takeaways() {
  return (
    <section aria-label="Takeaways" data-nav="" className="mt-[85px] font-host leading-[17px] font-normal md:h-[calc(100dvh-30px)]">
      <div className="grid grid-cols-1 items-start gap-y-[34px] md:h-full md:grid-cols-12 md:gap-x-[10px]">
        <div className="flex flex-col gap-[10px] md:sticky md:top-[30px] md:col-span-3 md:self-start">
          <p className="text-[20px] leading-[27px] font-medium">Takeaways</p>
          <div className="flex flex-col gap-[10px]">
            {TAKEAWAYS.map(([number, line]) => (
              <p key={number} className="group flex items-start gap-[10px]">
                <span className="shrink-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                  {number}
                </span>
                <span>{line}</span>
              </p>
            ))}
          </div>
        </div>
        <div className="relative h-[calc(100dvh-30px)] overflow-hidden md:col-span-8 md:col-start-5 md:h-full">
          <Image
            src={media("takeaways-cover.png")}
            alt="Joel Lim in front of the Universal Music Group logo"
            fill
            quality={95}
            sizes="(min-width: 768px) 66vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}

export function V6UmgCaseStudy() {
  return (
    <article className="min-h-full bg-[#fafafa] font-host text-[14px] leading-[17px] font-normal text-black">
      <Nav />
      <div className="px-[10px]">
        <Overview />
        <Problem />
        <Process />
        <Design />
        <UserResearch />
        <CodexRebuild />
        <RefineFigma />
        <Impact />
        <Takeaways />
        <Next />
      </div>
      <PearlFooter />
    </article>
  );
}
