"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ActiveStepProvider, StepVideo } from "@/components/case-studies/CaseStudyVideo";
import { EndRoom } from "@/components/case-studies/EndRoom";
import { NextProject } from "@/components/case-studies/NextProject";
import { scrollToStudySection, SectionRail } from "@/components/case-studies/SectionRail";
import { PearlFooter } from "@/components/portfolio/PearlFooter";
import { RESUME } from "@/data/contact";

const media = (file: string) => `/assets/case-studies/v6/soar/${file}`;

/** Same column ratio and gap as the UMG case study. */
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
      style={{ height: 30 }}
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

function Lines({ items }: { items: string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-[10px] ps-[19.5px]">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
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

function Still({ src, alt, ratio }: { src: string; alt: string; ratio: string }) {
  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: ratio }}>
      <Image
        src={src}
        alt={alt}
        fill
        quality={95}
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
}: {
  src: string;
  poster: string;
  label: string;
  ratio: string;
}) {
  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: ratio }}>
      <StepVideo
        src={src}
        poster={poster}
        aria-label={label}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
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
          Working with the U.S. Army’s 160th Special Operations Aviation Regiment (SOAR), I
          designed an application review dashboard that reduced candidate packet review times by
          60%.
        </p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-4">
          <MetaPair label="Role" value="Design Lead" />
          <MetaPair label="Team" value="Project Manager, UX Researcher" />
          <MetaPair label="Timeline" value="Jan 2026 – May 2026" />
          <MetaPair
            label="Tools/Skills"
            value="User Research, Figma Make, Figma, Miro, Google Antigravity"
          />
        </div>
      </div>
    ),
    visuals: [
      <Recording
        key="hero"
        src={media("soar-hero-cover.mp4")}
        poster={media("soar-hero-cover-poster.png")}
        label="The SOAR application review dashboard"
        ratio="734 / 459"
      />,
    ],
  },
  {
    label: "Problem",
    body: (
      <>
        <p>
          The U.S. Army&apos;s 160th Special Operations Aviation Regiment approached my Enterprise
          Design Thinking class at Vanderbilt to solve their candidate bottleneck challenge.
        </p>
        <p>
          A manual, 90-day review cycle across 44-page candidate packets in SharePoint created
          severe bottlenecks and subjective evaluations.
        </p>
      </>
    ),
    visuals: [
      <Still
        key="problem"
        src={media("problem.png")}
        alt="A SharePoint folder of 44-page candidate packets"
        ratio="734 / 413"
      />,
    ],
  },
  {
    label: "Process",
    body: (
      <>
        <p>
          I followed IBM’s “Design Loop” framework, conducting 8 rounds of user interviews and
          eventually forming a SME as-is diagram.
        </p>
        <p>
          Our findings revealed critical gaps in review consistency and efficiency. To solve this,
          I ideated solutions across two fronts: a standardized paper rubric and a centralized
          digital dashboard.
        </p>
      </>
    ),
    visuals: [
      <Still
        key="interviews"
        src={media("process.png")}
        alt="Notes from the SOAR user interviews"
        ratio="734 / 416"
      />,
      <Still
        key="sme"
        src={media("sme.png")}
        alt="The SME as-is scenario map"
        ratio="734 / 439"
      />,
    ],
  },
  {
    label: "Process",
    body: (
      <>
        <p className="flex items-center gap-[3px]">
          Prototyping on Figma Make
          <Image src={media("make-icon.png")} alt="" width={12} height={13} />
        </p>
        <p>I took our ideas straight into Figma Make to design an interactive prototype.</p>
        <p>Why?</p>
        <Lines
          items={["Time Constraints", "Realistic Synthetic Data", "Interactive User Feedback"]}
        />
        <p>While functional, the prototype lacked craft and intentionality.</p>
      </>
    ),
    visuals: [
      <Still
        key="make"
        src={media("make.png")}
        alt="The first Figma Make prototype of the review dashboard"
        ratio="2936 / 2229"
      />,
    ],
  },
  {
    label: "Iterations",
    body: (
      <p>
        I refined the interface by restructuring the information architecture around side-tab
        navigation and building a custom design system inspired by the U.S. Army’s signature
        yellow accents.
      </p>
    ),
    visuals: [
      <Still
        key="inbox"
        src={media("inbox.png")}
        alt="The yellow side-tab version of the review inbox"
        ratio="2936 / 2084"
      />,
    ],
  },
  {
    label: "Iterations",
    body: (
      <p>
        Later, I polished the interface for a more modern feel by dialing back the yellow into a
        restrained accent color and adding a visual-first overview page. While largely aesthetic,
        these refinements improved scannability and helped reviewers parse key applicant metrics
        at a glance.
      </p>
    ),
    visuals: [
      <Recording
        key="overview"
        src={media("soar-hero.mp4")}
        poster={media("soar-hero-poster.png")}
        label="The refined overview page of the review dashboard"
        ratio="1600 / 1000"
      />,
    ],
  },
  {
    label: "Design",
    body: (
      <>
        <p>Standardizing the Scoring</p>
        <p>
          “Our decisions and what we do... is like extremely schizophrenic and changes and is a
          lot of like intuition and gut feel.” — Assessment Officer
        </p>
        <p>
          A rubric that started as a static document was integrated directly into the dashboard,
          creating an interactive experience that converts subjective reviews into standardized 1–5
          benchmarked scores across core performance categories.
        </p>
      </>
    ),
    visuals: [
      <Still
        key="paper"
        src={media("paper.png")}
        alt="The paper scoring rubric"
        ratio="734 / 516"
      />,
      <Recording
        key="rubric"
        src={media("soar-rubric.mp4")}
        poster={media("soar-rubric-poster.png")}
        label="Scoring a candidate against the rubric inside the dashboard"
        ratio="1600 / 1000"
      />,
    ],
  },
  {
    label: "Design",
    body: (
      <>
        <p>Designing for Non Technical Users</p>
        <p>My users were military. I adapted my designs to account for that.</p>
        <Lines
          items={[
            "Hover Tooltips over Icon Guidance",
            "Onboarding to Guide Users Through Their Next Steps",
          ]}
        />
      </>
    ),
    visuals: [
      <Recording
        key="guidance"
        src={media("soar-guidance.mp4")}
        poster={media("soar-guidance-poster.png")}
        label="Tooltips and onboarding for non-technical reviewers"
        ratio="1600 / 1000"
      />,
    ],
  },
  {
    label: "Design",
    body: (
      <>
        <p>Designing to Cut Review Time</p>
        <Lines
          items={["Split Screen View", "Auto Disqualification Flags", "Auto-Graded Scores"]}
        />
      </>
    ),
    visuals: [
      <Recording
        key="time"
        src={media("soar-time.mp4")}
        poster={media("soar-time-poster.png")}
        label="Split screen review with disqualification flags and auto-graded scores"
        ratio="1600 / 1000"
      />,
    ],
  },
  {
    label: "Design",
    body: (
      <>
        <p>Designing for a Seamless Handoff</p>
        <p>
          Our SME diagram revealed that significant time was lost during handoffs between voters.
          To mitigate this, I designed a live activity view that tracks who reviewed what and when
          in real time, preventing packet delays.
        </p>
      </>
    ),
    visuals: [
      <Recording
        key="activity"
        src={media("soar-activity.mp4")}
        poster={media("soar-activity-poster.png")}
        label="The live activity view of who reviewed a packet and when"
        ratio="1600 / 1000"
      />,
    ],
  },
  {
    label: "Impact",
    body: (
      <Lines
        items={[
          "Reduced individual review times from 30 to 12 minutes (60% reduction).",
          "Swapped “gut-feel” reviews for objective benchmarks across 4 core evaluation areas.",
          "Condensed 44-page packets into a single view, ending manual data entry and email threads.",
        ]}
      />
    ),
    visuals: [
      <Still
        key="impact"
        src={media("impact.png")}
        alt="The Enterprise Design Thinking team at Fort Campbell"
        ratio="734 / 546"
      />,
    ],
  },
  {
    label: "Takeaways",
    body: (
      <Lines
        items={[
          "Through 8 rounds of interviewing real operators, I learned to ground design decisions in actual user pain points, not assumptions.",
          "By using Figma Make, I learned that AI is great for spinning up functional prototypes in days, but hands-on design craft is what makes the product actually intuitive.",
          "I learned to build for non-technical users by relying on familiar, frictionless interactions.",
        ]}
      />
    ),
    visuals: [
      <Still
        key="takeaways"
        src={media("takeaways.png")}
        alt="Joel Lim seated in a helicopter cockpit at Fort Campbell"
        ratio="734 / 467"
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
      const line = root.closest("article")?.querySelector("header")?.getBoundingClientRect().bottom ?? 30;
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
      <div className="sticky top-[60px] z-10 hidden self-start md:block" data-text-anchor>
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
                {visualIndex === 0 ? (
                  <>
                    <p>{step.label}</p>
                    <div className="mt-[30px] flex flex-col gap-[10px]">{step.body}</div>
                  </>
                ) : null}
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
          href="/umg"
          title="Universal Music Group: Redesigned low-code tools with AI"
          image={{
            src: "/assets/work/v6/umg-textured.png",
            alt: "Hardware Asset Management scan screen on a textured background",
          }}
        />
        <EndRoom />
      </div>
    </div>
    </div>
    </ActiveStepProvider>
  );
}

export function V6SoarCaseStudy() {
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
