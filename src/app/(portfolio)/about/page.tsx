import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BusinessCard } from "@/components/portfolio/BusinessCard";
import { PearlFooter } from "@/components/portfolio/PearlFooter";
import { RESUME } from "@/data/contact";

export const metadata: Metadata = {
  title: "About — Joel Lim",
};

const EXPERIENCE = [
  { org: "Nissan", role: "Design Intern", dates: "Sep 2026 - Present" },
  { org: "Figma", role: "Campus Leader", dates: "Aug 2026 - Present" },
  { org: "Universal Music Group", role: "UX Design Intern", dates: "Jun 2026 - Aug 2026" },
  { org: "U.S. Army", role: "Product Designer", dates: "Jan 2026 - May 2026" },
  { org: "Wearitt", role: "UX Design Intern", dates: "Dec 2025 - Apr 2026" },
  { org: "Where to Turn in Nashville", role: "UX Design Intern", dates: "Sep 2025 - Apr 2026" },
] as const;

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fafafa] font-host text-[14px] leading-[17px] font-normal text-black">
      <header className="sticky top-0 z-10 flex h-[30px] items-center justify-between bg-[#fafafa] pr-[5px] pl-[10px] text-[14px] leading-[16px] font-medium">
        <Link href="/" className="whitespace-nowrap uppercase">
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
          <Link href="/about" aria-current="page" className="p-[5px]">
            About
          </Link>
        </nav>
      </header>

      <main className="px-[10px]">
        <section aria-label="Introduction" className="pt-[80px]">
          <div className="grid grid-cols-1 items-start gap-y-[34px] md:grid-cols-12 md:gap-x-[10px]">
            <div className="flex flex-col gap-[10px] md:sticky md:top-[30px] md:col-span-3 md:self-start">
              <p className="text-[20px] leading-[27px] font-medium">Introduction</p>
              <p>
                I am a student at Vanderbilt University from Memphis, Tennessee. Growing up, I was
                constantly surrounded by design since my father was an interior designer. That early
                exposure sparked my own passion for creativity and problem-solving through design.
                Outside of design, you can usually find me keeping up with One Piece, cheering on Real
                Madrid, or hunting down new additions for my fragrance collection.
              </p>
            </div>
            <div className="relative aspect-[584/422] w-full md:col-span-8 md:col-start-5">
              <Image
                src="/assets/about/introduction-portrait-4x.png"
                alt="Joel Lim"
                fill
                quality={95}
                sizes="(min-width: 768px) 66vw, 100vw"
                className="object-cover object-bottom"
                priority
              />
            </div>
          </div>
        </section>

        <section aria-label="Work experience" className="mt-[85px]">
          <div className="grid grid-cols-1 items-start gap-y-[34px] md:grid-cols-12 md:gap-x-[10px]">
            <p className="text-[20px] leading-[27px] font-medium md:col-span-3">
              Work Experience
            </p>
            <ul className="md:col-span-8 md:col-start-5">
              {EXPERIENCE.map((job, index) => (
                <li
                  key={job.org}
                  className="group grid grid-cols-1 gap-y-[2px] py-[6px] md:grid-cols-8 md:gap-x-[10px] md:py-[6px]"
                >
                  <p className="flex items-start gap-[10px] md:col-span-3">
                    <span className="shrink-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-medium">{job.org}</span>
                  </p>
                  <p className="md:col-span-3">{job.role}</p>
                  <p className="md:col-span-2 text-black/50">{job.dates}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-label="Business card" className="mt-[165px] mb-[165px] flex justify-center">
          <BusinessCard />
        </section>
      </main>
      <PearlFooter />
    </div>
  );
}
