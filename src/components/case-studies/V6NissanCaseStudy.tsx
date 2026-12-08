"use client";

import Image from "next/image";
import Link from "next/link";
import { EndRoom } from "@/components/case-studies/EndRoom";
import { NextProject } from "@/components/case-studies/NextProject";
import { PearlFooter } from "@/components/portfolio/PearlFooter";
import { RESUME } from "@/data/contact";

const media = (file: string) => `/assets/case-studies/v6/nissan/${file}`;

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
    <section aria-label="Overview" data-nav="" className="pt-[80px] font-host leading-[17px] font-normal">
      <div className="grid grid-cols-1 items-start gap-y-[34px] md:grid-cols-12 md:items-stretch md:gap-x-[10px]">
        <div className="md:sticky md:top-[30px] md:col-span-3 md:self-start">
          <div className="flex flex-col gap-[10px]">
            <p className="text-[20px] leading-[27px] font-medium">Overview</p>
            <p>
              At Nissan, I redesigned the mobile digital key interface to cut unlock steps by 33%,
              alongside building a fully functional front-end prototype in Cursor with 30+ reusable
              UI components for engineering handoff.
            </p>
          </div>
          <div className="mt-[100px] grid grid-cols-2 gap-x-[10px] gap-y-[10px]">
            <Meta label="Role" value="UX Design Intern" />
            <Meta label="Timeline" value="Sep 2026 - Present" />
            <Meta label="Team" value="Nissan UX Team" />
            <Meta label="Tools/Skills" value="Figma, Cursor (Grok Build), User Research" />
          </div>
          <p className="mt-[100px]">Full case study coming soon!</p>
        </div>
        <div className="relative md:col-span-8 md:col-start-5">
          <div className="relative aspect-[1438/1248] overflow-hidden">
            <Image
              src={media("overview.png?v=2")}
              alt="A hand holding a phone showing the Nissan Frontier digital key, with unlock, lock, and remote start"
              fill
              unoptimized
              priority
              className="object-cover"
            />
          </div>
        </div>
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
          title="Universal Music Group: Redesigned internal tools with AI"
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

export function V6NissanCaseStudy() {
  return (
    <article className="min-h-full bg-[#fafafa] font-host text-[14px] leading-[17px] font-normal text-black">
      <Nav />
      <div className="px-[10px]">
        <Overview />
        <Next />
      </div>
      <PearlFooter />
    </article>
  );
}
