"use client";

import { useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { PauseButton, PlayWhenVisibleVideo } from "@/components/case-studies/CaseStudyVideo";
import { EndRoom } from "@/components/case-studies/EndRoom";
import { NextProject } from "@/components/case-studies/NextProject";
import { PearlFooter } from "@/components/portfolio/PearlFooter";
import { RESUME } from "@/data/contact";

const media = (file: string) => `/assets/case-studies/v6/soar/${file}`;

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
    <section aria-label="Overview" data-nav="" className="pt-[80px] md:h-[calc(100dvh-30px)]">
      <div className="grid grid-cols-1 items-start gap-y-[34px] md:h-full md:grid-cols-12 md:gap-x-[10px]">
        <div className="flex flex-col gap-[34px] md:sticky md:top-[30px] md:col-span-3 md:self-start">
          <div className="flex flex-col gap-[10px]">
            <p className="text-[20px] leading-[27px] font-medium">Overview</p>
            <p>
              Working with the U.S. Army’s 160th Special Operations Aviation Regiment (SOAR), I
              designed an application review dashboard that reduced candidate packet review times by
              60%.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-[10px]">
            <Meta label="Role" value="Design Lead" />
            <Meta label="Timeline" value="Jan 2026 - May 2026" />
            <Meta label="Team" value="Project Manager, UX Researcher" />
            <Meta label="Tools/Skills" value="User Research, Figma Make, Figma, Miro" />
          </div>
        </div>
        <div className="relative h-[calc(100dvh-30px)] overflow-hidden md:col-span-8 md:col-start-5 md:h-full">
          <Image
            src={media("overview-helicopter.png")}
            alt="A Chinook at sunset with a soldier standing on the fuselage"
            fill
            quality={95}
            priority
            sizes="(min-width: 768px) 66vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/40" />
          <Image
            src={media("overview-crest.png")}
            alt=""
            width={1024}
            height={1024}
            quality={95}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ width: "17.03%", height: "auto" }}
          />
        </div>
      </div>
    </section>
  );
}

function Problem() {
  return (
    <section
      aria-label="Problem"
      data-nav=""
      className="relative mt-[85px] -mx-[10px] text-white"
      style={{
        background:
          "radial-gradient(ellipse 74.039% 131.5% at center, #fffef7 0%, #d4d0c2 30.447%, #b5ae9b 40.737%, #968c75 51.027%, #776a4e 61.317%, #67583a 66.462%, #584727 71.607%)",
      }}
    >
      <div className="relative flex flex-col gap-6 px-[10px] py-10 md:h-[calc(100dvh-30px)] md:gap-0 md:p-0">
        <div
          className="relative mx-auto w-full max-w-[760px] overflow-hidden rounded-[8px] border-[6px] border-white/30 shadow-[4px_4px_10px_rgba(255,255,255,0.1)] md:absolute md:top-1/2 md:left-1/2 md:w-[63.333%] md:-translate-x-1/2 md:-translate-y-1/2"
          style={{ aspectRatio: "760 / 378" }}
        >
          <Image
            src={media("problem-sharepoint.png")}
            alt="A SharePoint list of candidate assessment packets"
            width={2068}
            height={1272}
            quality={95}
            sizes="(min-width: 768px) 64vw, 100vw"
            className="absolute max-w-none"
            style={{ width: "101.7%", height: "125.81%", left: "-0.57%", top: "-21.94%" }}
          />
        </div>
        <div className="flex flex-col gap-6 md:absolute md:inset-y-0 md:left-0 md:w-[605px] md:justify-between md:p-[10px]">
          <div className="flex flex-col gap-[10px]">
            <p className="text-[20px] leading-[27px] font-medium">Problem</p>
            <p className="text-[20px] leading-[27px]">Slow Candidate Application Reviews</p>
          </div>
          <p className="py-[10px] md:max-w-[585px]">
            Reviewers were manually sifting through 44-page packets inside SharePoint, dragging
            each review cycle out to 90 days.
          </p>
        </div>
      </div>
    </section>
  );
}

/** Grey card from the first research row. Large is exactly twice the small card. */
const CARD_RATIO = "387 / 297";

type ResearchCrop = {
  /** Source rectangle, in the file's own pixels. */
  source: { x: number; y: number; width: number; height: number; fileWidth: number; fileHeight: number };
};

type ResearchFrame = {
  gradient: string;
  /** Media window, centered, as a percentage of the card. */
  box: { width: string; height: string };
};

type ResearchItem = {
  date: string;
  title: string;
  alt: string;
  src: string;
  poster?: string;
  crop?: ResearchCrop;
  frame: ResearchFrame;
};

const INTERVIEW_CROP: ResearchCrop = {
  source: { x: 505, y: 308, width: 1360, height: 792, fileWidth: 2126, fileHeight: 1452 },
};

function cropStyle(crop: ResearchCrop): CSSProperties {
  const { x, y, width, height, fileWidth, fileHeight } = crop.source;
  return {
    position: "absolute",
    width: `${(fileWidth / width) * 100}%`,
    height: `${(fileHeight / height) * 100}%`,
    left: `${(-x / width) * 100}%`,
    top: `${(-y / height) * 100}%`,
    maxWidth: "none",
  };
}

const RESEARCH: ResearchItem[] = [
  {
    date: "Jan 2026",
    title: "Conducting Interviews with SMEs",
    alt: "A Teams call with the team reviewing a candidate packet",
    src: media("research-interviews.mp4"),
    poster: media("research-interviews.png"),
    crop: INTERVIEW_CROP,
    frame: {
      gradient: "linear-gradient(200.24deg, #ececec 36.662%, #d3cfc6 71.67%, #c2bba6 98.899%)",
      box: { width: "78.811%", height: "59.933%" },
    },
  },
  {
    date: "Jan 2026",
    title: "Studying the Candidate Application (44 pages btw)",
    alt: "The first page of the 160th SOAR officer application",
    src: media("research-application.png"),
    frame: {
      gradient: "linear-gradient(179.02deg, #ececec 36.88%, #d3cfc6 98.197%, #c2bba6 145.89%)",
      box: { width: "44.961%", height: "75.758%" },
    },
  },
  {
    date: "Feb 2026",
    title: "More Interviews... Analyzing Current Review Systems",
    alt: "A SharePoint assessment form open during a review call",
    src: media("research-systems.mp4"),
    poster: media("research-systems.png"),
    frame: {
      gradient: "linear-gradient(200.24deg, #ececec 36.662%, #d3cfc6 71.67%, #c2bba6 98.899%)",
      box: { width: "78.811%", height: "70.034%" },
    },
  },
  {
    date: "Mar 2026",
    title: "Ideating Using a Importance v. Feasibility Chart",
    alt: "An importance and feasibility chart of rubric ideas, including a paper rubric",
    src: media("research-rubric.png"),
    frame: {
      gradient: "linear-gradient(171.55deg, #ececec 34.728%, #d3cfc6 80.327%, #c2bba6 115.79%)",
      box: { width: "62.532%", height: "68.687%" },
    },
  },
  {
    date: "Mar 2026",
    title: "Fully Mapped out Candidate Application Pipeline",
    alt: "A sticky-note map of the candidate packet review pipeline",
    src: media("research-pipeline.jpg"),
    frame: {
      gradient: "linear-gradient(179.92deg, #ececec 31.491%, #d3cfc6 85.292%, #c2bba6 127.14%)",
      box: { width: "79.845%", height: "62.290%" },
    },
  },
];

function ResearchVideo({
  src,
  poster,
  label,
  style,
}: {
  src: string;
  poster: string;
  label: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const [hold, setHold] = useState<"auto" | "play" | "pause">("auto");
  const playing = hold === "play" || (hold === "auto" && reduced === false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    video.volume = 0;
    if (playing) void video.play().catch(() => {});
    else video.pause();
  }, [playing]);

  return (
    <>
      <video
        ref={ref}
        src={src}
        poster={poster}
        muted
        playsInline
        loop
        aria-label={label}
        className={style ? "max-w-none" : "absolute inset-0 h-full w-full object-contain"}
        style={style}
      />
      <PauseButton
        paused={!playing}
        label={label}
        onToggle={() => setHold(playing ? "pause" : "play")}
      />
    </>
  );
}

function ResearchStrip() {
  const [active, setActive] = useState(0);

  return (
    <div className="@container">
    <ul
      className="flex items-end gap-[10px] overflow-x-auto overflow-y-hidden"
      style={{
        height: "calc((100cqw - 40px) * 449.721 / 1139.9 + 14px)",
      }}
    >
      {RESEARCH.map((item, index) => {
        const selected = index === active;
        return (
          <li
            key={item.title}
            onMouseEnter={() => setActive(index)}
            className="flex h-full min-h-0 min-w-[72px] flex-col justify-end transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ flexGrow: selected ? 586 : 138.475, flexBasis: 0 }}
          >
            <div
              className="relative w-full overflow-hidden"
              style={{ aspectRatio: CARD_RATIO, backgroundImage: item.frame.gradient }}
            >
              <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden"
                style={item.frame.box}
              >
                {item.crop ? (
                  item.poster && selected ? (
                    <ResearchVideo
                      src={item.src}
                      poster={item.poster}
                      label={item.title}
                      style={cropStyle(item.crop)}
                    />
                  ) : (
                    // The crop is a positioned slice of the file, which next/image fill cannot do.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.poster ?? item.src} alt="" style={cropStyle(item.crop)} />
                  )
                ) : item.poster && selected ? (
                  <ResearchVideo src={item.src} poster={item.poster} label={item.title} />
                ) : (
                  <Image
                    src={item.poster ?? item.src}
                    alt=""
                    fill
                    quality={95}
                    sizes="40vw"
                    className="object-cover"
                  />
                )}
              </div>
              <button
                type="button"
                aria-pressed={selected}
                aria-label={item.title}
                onClick={() => setActive(index)}
                onFocus={() => setActive(index)}
                className={`absolute inset-0 z-10 ${item.poster && selected ? "pointer-events-none" : ""}`}
              />
            </div>
            <p aria-hidden className="mt-px h-[13px] truncate text-[10px] leading-[13px]">
              {selected ? item.title : item.date}
            </p>
          </li>
        );
      })}
    </ul>
    <div
      className="mt-2 h-px w-full bg-[#d9d7d7]"
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={RESEARCH.length}
      aria-valuenow={active + 1}
      aria-label="Research sequence"
    >
      <div
        className="h-full bg-black transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ width: `${((active + 1) / RESEARCH.length) * 100}%` }}
      />
    </div>
    </div>
  );
}

const PAIN_POINTS = [
  {
    number: "01",
    title: "Inconsistent Scoring",
    body: "“Our decisions and what we do... is like extremely schizophrenic and changes and is a lot of like intuition and gut feel.” - Assessment Officer",
  },
  {
    number: "02",
    title: "Manual Grading Fatigue",
    body: "Reviewers manually transferred candidate data and scored every requirement across 44-page applications.",
  },
  {
    number: "03",
    title: "Delayed Handoffs",
    body: "Completed packets were manually emailed from one voter to the next, creating untracked bottlenecks and stalling review cycles.",
  },
];

function Goal({ height }: { height?: number }) {
  return (
    <section aria-label="Goal" data-nav="" className="mt-[85px]" style={height ? { minHeight: height } : undefined}>
      <div className="grid grid-cols-1 items-start gap-y-[34px] md:grid-cols-12 md:gap-x-[10px]">
      <div className="flex flex-col gap-[17px] md:col-span-5">
        <div className="flex flex-col gap-[10px]">
          <p className="text-[20px] leading-[27px] font-medium">Goal</p>
          <p>
            To cut candidate review times, I hypothesized that a centralized dashboard directly
            addressing these three pain points would accelerate the entire pipeline.
          </p>
        </div>
        <div className="relative w-full overflow-hidden" style={{ aspectRatio: "440 / 428" }}>
          <Image
            src={media("goal-podium.png")}
            alt="A soldier in a maroon beret speaking at a podium, with a helicopter and troops behind him"
            width={1999}
            height={1328}
            quality={95}
            sizes="(min-width: 768px) 60vw, 150vw"
            className="absolute max-w-none"
            style={{ width: "146.38%", height: "99.97%", left: "-46.15%", top: "-0.01%" }}
          />
        </div>
      </div>
      <div className="flex items-start gap-2 md:sticky md:top-[30px] md:col-span-4 md:col-start-8 md:self-start">
        <p className="shrink-0 font-medium">Pain Points</p>
        <ol className="flex min-w-0 flex-1 flex-col gap-[10px]">
          {PAIN_POINTS.map((point) => (
            <li key={point.number} className="group flex items-start gap-[10px]">
              <span className="shrink-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                {point.number}
              </span>
              <div className="flex min-w-0 flex-col gap-[5px]">
                <p className="font-medium">{point.title}</p>
                <p className="text-black/50">{point.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      </div>
    </section>
  );
}

function Design() {
  return (
    <section aria-label="Design" data-nav="" className="mt-[85px]">
      <div
        className="relative -mx-[10px] h-[min(calc(100vw*1460/2048),calc(100dvh-30px))] overflow-hidden"
      >
        <PlayWhenVisibleVideo
          src={media("design-hero.mp4")}
          poster={media("design-hero.jpg")}
          aria-label="The finished SOAR review dashboard"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <p className="pointer-events-none absolute inset-x-0 top-0 p-[10px] text-[20px] leading-[27px] font-medium text-black/55">
          Design
        </p>
        <p className="pointer-events-none absolute inset-x-0 bottom-0 px-[10px] py-[20px] text-white">
          Final Product
        </p>
      </div>
    </section>
  );
}

const DECISION_GROUPS = [
  {
    label: "Key Design Decisions",
    items: [
      {
        title: "Standardized Scoring",
        body: "Using candidate review data, I developed an evaluation rubric and embedded it directly into the dashboard for standardized 1–5 scoring.",
        assets: ["Digital Rubric", "Paper Rubric"],
      },
      {
        title: "AI Automated Scoring",
        body: "I designed AI automation features to accelerate candidate review times.",
        assets: ["Auto-Graded Scores", "Auto Flags", "Split Screen View"],
      },
      {
        title: "Seamless Handoff",
        body: "To eliminate voter handoff delays uncovered in our journey map diagram, I designed a real-time activity view tracking every review.",
        assets: ["Seamless Handoff"],
      },
    ],
  },
  {
    label: "Other User Focused Designs",
    items: [
      {
        title: "Non-Technical Users",
        body: "My users were military. I adapted my designs to account for that.",
        assets: ["Visual Onboarding", "Hover Tooltips"],
      },
      {
        title: "Accessibility",
        body: "I ensured that all elements of the dashboard were accessible and WCAG friendly.",
        assets: ["Accessibility"],
      },
    ],
  },
];

const DECISIONS = DECISION_GROUPS.flatMap((group) => group.items);

function GreyBox({ name, ratio, className = "" }: { name: string; ratio: string; className?: string }) {
  return (
    <div
      className={`flex w-full items-center justify-center bg-[#e7e9eb] p-2 text-center ${className}`}
      style={{ aspectRatio: ratio }}
    >
      <span>{name}</span>
    </div>
  );
}

function PaperRubricFrame({ alt = "" }: { alt?: string }) {
  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{
        backgroundImage:
          "linear-gradient(180.114deg, rgb(248, 226, 194) 0.159%, rgb(35, 16, 7) 99.841%)",
      }}
    >
      <div
        className="absolute overflow-hidden"
        style={{ left: "32.357%", top: "13.146%", width: "35.285%", height: "73.474%" }}
      >
        <Image
          src={media("paper-rubric.png")}
          alt={alt}
          width={1038}
          height={1354}
          quality={95}
          className="absolute max-w-none"
          style={{ width: "100.78%", height: "101.35%", left: "-0.78%", top: "-0.6%" }}
        />
      </div>
    </div>
  );
}

function Decisions() {
  const [active, setActive] = useState(0);
  const [asset, setAsset] = useState(0);
  const decision = DECISIONS[active];
  const assetIndex = Math.min(asset, decision.assets.length - 1);
  const several = decision.assets.length > 1;

  const chooseDecision = (index: number) => {
    setActive(index);
    setAsset(0);
  };

  const chosen = decision.assets[assetIndex];

  return (
    <section aria-label="Key Design Decisions" className="mt-[85px]">
      <div className="grid grid-cols-1 items-start gap-y-[34px] md:grid-cols-12 md:gap-x-[10px]">
        <div className="flex flex-col gap-[34px] md:col-span-3">
          {DECISION_GROUPS.map((group) => (
            <div key={group.label} className="flex flex-col gap-[5px]">
              <p className="font-medium">{group.label}</p>
              <div className="flex flex-col">
                {group.items.map((item) => {
                  const index = DECISIONS.findIndex((entry) => entry.title === item.title);
                  const selected = index === active;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      aria-pressed={selected}
                      onMouseEnter={() => chooseDecision(index)}
                      onFocus={() => chooseDecision(index)}
                      onClick={() => chooseDecision(index)}
                      className={`w-fit text-left text-[20px] leading-[27px] font-medium ${selected ? "text-black" : "text-black/50"}`}
                    >
                      {item.title}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-[10px] md:col-span-8 md:col-start-5 md:grid-cols-8">
          <div className={`flex flex-col gap-[5px] md:col-span-1 ${several ? "" : "hidden md:block"}`}>
            {several
              ? decision.assets.map((name, index) =>
                  index === assetIndex ? null : (
                    <button
                      key={name}
                      type="button"
                      aria-label={name}
                      onClick={() => setAsset(index)}
                      className="cursor-pointer transition-opacity hover:opacity-60"
                    >
                      {name === "Paper Rubric" ? (
                        <div className="w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                          <PaperRubricFrame />
                        </div>
                      ) : name === "Digital Rubric" ? (
                        <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                          <Image
                            src={media("digital-rubric.jpg")}
                            alt=""
                            fill
                            quality={95}
                            sizes="120px"
                            className="object-cover"
                          />
                        </div>
                      ) : name === "Visual Onboarding" ? (
                        <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                          <Image
                            src={media("onboarding.jpg")}
                            alt=""
                            fill
                            quality={95}
                            sizes="120px"
                            className="object-cover"
                          />
                        </div>
                      ) : name === "Hover Tooltips" ? (
                        <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                          <Image
                            src={media("tooltips.png")}
                            alt=""
                            fill
                            quality={95}
                            sizes="120px"
                            className="object-cover"
                          />
                        </div>
                      ) : name === "Auto Flags" ? (
                        <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                          <Image
                            src={media("auto-disqualify.png")}
                            alt=""
                            fill
                            quality={95}
                            sizes="120px"
                            className="object-cover"
                          />
                        </div>
                      ) : name === "Auto-Graded Scores" ? (
                        <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                          <Image
                            src={media("auto-grading.png")}
                            alt=""
                            fill
                            quality={95}
                            sizes="120px"
                            className="object-cover"
                          />
                        </div>
                      ) : name === "Split Screen View" ? (
                        <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                          <Image
                            src={media("split-screen.jpg")}
                            alt=""
                            fill
                            quality={95}
                            sizes="120px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <GreyBox name={name} ratio="89 / 71" className="text-[10px] leading-[12px]" />
                      )}
                    </button>
                  ),
                )
              : null}
          </div>
          <div className="flex flex-col gap-[17px] md:col-span-7">
            {chosen === "Digital Rubric" ? (
              <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                <PlayWhenVisibleVideo
                  src={media("digital-rubric.mp4")}
                  poster={media("digital-rubric.jpg")}
                  aria-label="The digital evaluation rubric inside the SOAR dashboard"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
            ) : chosen === "Paper Rubric" ? (
              <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                <PaperRubricFrame alt="The paper evaluation rubric for 160th SOAR candidate packets" />
              </div>
            ) : chosen === "Seamless Handoff" ? (
              <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                <PlayWhenVisibleVideo
                  src={media("handoff.mp4")}
                  poster={media("handoff.jpg")}
                  aria-label="The SOAR activity view tracking a review handoff"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
            ) : chosen === "Visual Onboarding" ? (
              <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                <PlayWhenVisibleVideo
                  src={media("onboarding.mp4")}
                  poster={media("onboarding.jpg")}
                  aria-label="The Getting Started onboarding checklist inside the SOAR dashboard"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
            ) : chosen === "Hover Tooltips" ? (
              <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                <Image
                  src={media("tooltips.png")}
                  alt="A Notifications tooltip beside a bell icon in the SOAR dashboard"
                  fill
                  quality={95}
                  sizes="(min-width: 768px) 60vw, 100vw"
                  className="object-cover"
                />
              </div>
            ) : chosen === "Auto Flags" ? (
              <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                <Image
                  src={media("auto-disqualify.png")}
                  alt="Disqualification flags for drug use history, alcohol treatment, and an arrest record"
                  fill
                  quality={95}
                  sizes="(min-width: 768px) 60vw, 100vw"
                  className="object-cover"
                />
              </div>
            ) : chosen === "Auto-Graded Scores" ? (
              <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                <Image
                  src={media("auto-grading.png")}
                  alt="An auto-graded ACFT score of 4"
                  fill
                  quality={95}
                  sizes="(min-width: 768px) 60vw, 100vw"
                  className="object-cover"
                />
              </div>
            ) : chosen === "Split Screen View" ? (
              <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                <PlayWhenVisibleVideo
                  src={media("split-screen.mp4")}
                  poster={media("split-screen.jpg")}
                  aria-label="The split screen packet review inside the SOAR dashboard"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
            ) : chosen === "Accessibility" ? (
              <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 10" }}>
                <Image
                  src={media("accessibility.png")}
                  alt="A contrast palette showing ratios from 5.0:1 to 18.2:1"
                  fill
                  quality={95}
                  sizes="(min-width: 768px) 60vw, 100vw"
                  className="object-cover"
                />
              </div>
            ) : (
              <GreyBox name={chosen} ratio="16 / 10" />
            )}
            <div className="grid max-w-[389px]">
              {DECISIONS.map((entry) => {
                const selectedDecision = entry === decision;
                return (
                  <div
                    key={entry.title}
                    aria-hidden={selectedDecision ? undefined : true}
                    className={`col-start-1 row-start-1 flex flex-col gap-[5px] ${selectedDecision ? "visible" : "invisible pointer-events-none"}`}
                  >
                    <div className="flex flex-wrap gap-x-[10px]">
                      {entry.assets.map((name, index) =>
                        entry.assets.length > 1 ? (
                          <button
                            key={name}
                            type="button"
                            aria-pressed={selectedDecision && name === chosen}
                            onClick={() => setAsset(index)}
                            className={`font-medium ${selectedDecision && name === chosen ? "text-black" : "text-black/50"}`}
                          >
                            {name}
                          </button>
                        ) : (
                          <p key={name} className="font-medium">
                            {name}
                          </p>
                        ),
                      )}
                    </div>
                    <p>{entry.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Research({ sectionRef }: { sectionRef: RefObject<HTMLElement | null> }) {
  return (
    <section ref={sectionRef} aria-label="Research" data-nav="" className="mt-[85px]">
      <div className="flex flex-col gap-[34px]">
      <div className="flex flex-col gap-[10px]">
        <p className="text-[20px] leading-[27px] font-medium">Research</p>
        <p className="md:max-w-[calc((100%-110px)/2+50px)]">
          Eight rounds of user interviews revealed three core pain points: inconsistent scoring,
          manual grading fatigue, and delayed handoffs.
        </p>
      </div>
      <ResearchStrip />
      </div>
    </section>
  );
}

const IMPACT_CREDITS = [
  ["01", "Reduced individual review times from 30 to 12 minutes (60% reduction)."],
  ["02", "Swapped “gut-feel” reviews for objective benchmarks across 4 core evaluation areas."],
  ["03", "Condensed 44-page packets into a single view, ending manual data entry and email threads."],
] as const;

function Impact() {
  return (
    <section
      aria-label="Impact"
      data-nav=""
      className="relative mt-[85px] -mx-[10px] h-[calc(100dvh-30px)] overflow-clip text-white"
    >
      <div className="absolute inset-0">
        <Image
          src={media("impact-night.png")}
          alt="A Chinook on a night ramp with its cargo ramp open"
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
            {IMPACT_CREDITS.map(([number, line]) => (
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
  [
    "01",
    "Through 8 rounds of interviewing real operators, I learned to ground design decisions in actual user pain points, not assumptions.",
  ],
  [
    "02",
    "By using Figma Make, I learned that AI is great for spinning up functional prototypes in days, but hands-on design craft is what makes the product actually intuitive.",
  ],
  [
    "03",
    "I learned to build for non-technical users by relying on familiar, frictionless interactions.",
  ],
] as const;

function Takeaways() {
  return (
    <section aria-label="Takeaways" data-nav="" className="mt-[85px] md:h-[calc(100dvh-30px)]">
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
            src={media("takeaways-team.jpg")}
            alt="The Enterprise Design Thinking team holding a 160th SOAR flag in front of a Chinook at Fort Campbell"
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

const ITERATIONS = [
  {
    number: "01",
    src: media("iterations-frame-1.png"),
    alt: "The first Figma Make prototype of the assessment tracker",
    width: 2628,
    height: 1664,
    title: "Figma Make Iteration",
    body: "Under tight timeline constraints, I took our concepts straight into Figma Make to rapidly build an interactive prototype for stakeholder testing.",
    gaps: [
      "Lack of Commenting Features",
      "Disjointed Information Architecture",
      "Poor Visual Design",
    ],
  },
  {
    number: "02",
    src: media("iterations-frame-2.png"),
    alt: "The yellow side-tab version of the review inbox",
    width: 2632,
    height: 1664,
    title: "First Redesign",
    body: "Following initial feedback rounds, I moved into Figma to build our first manual redesign.",
    gaps: ["Accessibility Below WCAG", "Dated Visuals"],
  },
] as const;

function Iterations() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();

  const viewSlide = (index: number) => {
    const scroller = scrollerRef.current;
    const slide = scroller?.querySelectorAll("article")[index] as HTMLElement | undefined;
    if (!scroller || !slide) return;
    const left = slide.offsetLeft + slide.offsetWidth / 2 - scroller.clientWidth / 2;
    scroller.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  };

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const update = () => {
      const mid = scroller.scrollLeft + scroller.clientWidth / 2;
      let next = 0;
      let best = Infinity;
      scroller.querySelectorAll("article").forEach((el, index) => {
        const node = el as HTMLElement;
        const distance = Math.abs(node.offsetLeft + node.offsetWidth / 2 - mid);
        if (distance < best) {
          best = distance;
          next = index;
        }
      });
      setActive((current) => (current === next ? current : next));
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      scroller.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section aria-label="Iterations" data-nav="" className="mt-[85px] flex flex-col gap-[34px]">
      <div className="flex flex-col gap-[10px]">
        <p className="text-[20px] leading-[27px] font-medium">Iterations</p>
        <p className="font-medium">I had two main iterations before my final design.</p>
      </div>
      <div
        ref={scrollerRef}
        className="-mx-[10px] flex snap-x snap-mandatory items-start gap-[10px] overflow-x-auto overflow-y-hidden overscroll-x-contain px-[24px] [scrollbar-width:none] md:px-[calc((100vw-(7*(100vw-130px)/12+60px))/2)] [&::-webkit-scrollbar]:hidden"
      >
        {ITERATIONS.map((slide, index) => {
          const selected = index === active;
          return (
            <article
              key={slide.number}
              aria-current={selected ? "true" : undefined}
              tabIndex={0}
              onClick={() => viewSlide(index)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                viewSlide(index);
              }}
              className="flex w-[calc(100vw-48px)] shrink-0 cursor-pointer snap-center items-start gap-[10px] md:w-[calc(7*(100vw-130px)/12+60px)]"
            >
              <p
                className={`shrink-0 transition-colors duration-300 motion-reduce:transition-none ${selected ? "text-black" : "text-black/50"}`}
              >
                {slide.number}
              </p>
              <div className="flex min-w-0 flex-1 flex-col gap-[10px]">
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  width={slide.width}
                  height={slide.height}
                  quality={95}
                  sizes="(min-width: 768px) 720px, 92vw"
                  className={`h-auto w-full transition-opacity duration-300 motion-reduce:transition-none ${selected ? "opacity-100" : "opacity-40"}`}
                />
                <div
                  className={`grid grid-cols-1 gap-x-[8px] gap-y-[10px] transition-colors duration-300 motion-reduce:transition-none md:grid-cols-2 ${selected ? "text-black" : "text-black/50"}`}
                >
                  <div className="flex flex-col gap-[5px]">
                    <p className="font-medium">{slide.title}</p>
                    <p>{slide.body}</p>
                  </div>
                  <div className="flex flex-col gap-[5px]">
                    <p className="font-medium">Gaps</p>
                    <div>
                      {slide.gaps.map((line) => (
                        <p key={line} className="flex items-start gap-[6px]">
                          <svg
                            aria-hidden
                            viewBox="0 0 12 12"
                            width="12"
                            height="12"
                            className="mt-[3px] shrink-0"
                            fill="none"
                          >
                            <path
                              d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5"
                              stroke="#e11d1d"
                              strokeWidth="1.5"
                              strokeLinecap="square"
                            />
                          </svg>
                          <span>{line}</span>
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Next() {
  return (
    <div className="grid grid-cols-1 items-start gap-y-4 md:grid-cols-12 md:gap-x-[10px]">
      <div className="flex flex-col gap-[5px] md:col-span-8 md:col-start-5">
        <NextProject
          href="/umg"
          title="Universal Music Group: Redesigned low-code tools with AI"
          image={{
            src: "/assets/case-studies/v6/umg/design-refine-cover.png",
            alt: "Hardware Asset Management scan screen on a blue gradient",
          }}
        />
        <EndRoom />
      </div>
    </div>
  );
}

export function V6SoarCaseStudy() {
  const researchRef = useRef<HTMLElement>(null);
  const [goalHeight, setGoalHeight] = useState<number>();

  useEffect(() => {
    const node = researchRef.current;
    if (!node) return;
    const query = window.matchMedia("(min-width: 768px)");
    const apply = () => {
      setGoalHeight(query.matches ? node.getBoundingClientRect().height : undefined);
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(node);
    query.addEventListener("change", apply);
    return () => {
      observer.disconnect();
      query.removeEventListener("change", apply);
    };
  }, []);

  return (
    <article className="min-h-full bg-[#fafafa] font-host text-[14px] leading-[17px] font-normal text-black">
      <Nav />
      <div className="px-[10px]">
        <Overview />
        <Problem />
        <Research sectionRef={researchRef} />
        <Goal height={goalHeight} />
        <Design />
        <Decisions />
        <Iterations />
        <Impact />
        <Takeaways />
        <Next />
      </div>
      <PearlFooter />
    </article>
  );
}
