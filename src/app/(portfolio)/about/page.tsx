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
  { org: "Nissan", role: "Design Fellow", dates: "Sep 2026 - Present" },
  { org: "Figma", role: "Campus Leader", dates: "Aug 2026 - Present" },
  { org: "Universal Music Group", role: "UX Design Intern", dates: "Jun 2026 - Aug 2026" },
  { org: "U.S. Army", role: "Product Designer", dates: "Jan 2026 - May 2026" },
  { org: "Wearitt", role: "UX Design Intern", dates: "Dec 2025 - Apr 2026" },
  { org: "Where to Turn in Nashville", role: "UX Design Intern", dates: "Sep 2025 - Apr 2026" },
] as const;

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white font-montserrat text-[13px] leading-[16px] text-black">
      <header className="sticky top-0 z-10 flex h-[26px] items-center justify-between bg-white pr-[5px] pl-[10px]">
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
          <Link href="/about" aria-current="page" className="p-[5px]">
            About
          </Link>
        </nav>
      </header>

      <main className="flex flex-col gap-[165px] px-[10px] pt-[270px] pb-[165px]">
        <section className="flex flex-col gap-[10px]">
          <h1 className="py-[8px] font-normal">Introduction</h1>
          <p className="py-[8px] indent-[20px]">
            I am a student at Vanderbilt University from Memphis, Tennessee. Growing up, I was
            constantly surrounded by design since my father was an interior designer. That early
            exposure sparked my own passion for creativity and problem-solving through design.
            Outside of design, you can usually find me keeping up with One Piece, cheering on Real
            Madrid, or hunting down new additions for my fragrance collection.
          </p>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="relative aspect-[584/422] w-full md:w-[min(584px,49.49%)]">
              <Image
                src="/assets/about/introduction-portrait-4x.png"
                alt="Joel Lim"
                fill
                quality={95}
                sizes="(min-width: 768px) 1168px, 100vw"
                className="object-cover object-bottom"
                priority
              />
            </div>
            <figure className="flex w-full flex-col gap-[10px] md:w-[min(286px,24.24%)]">
              <div className="relative aspect-[286/318] w-full overflow-hidden">
                <Image
                  src="/assets/about/buan-sat.png"
                  alt="A wooden overlook facing the sea in Buan, South Korea"
                  width={3024}
                  height={4032}
                  quality={90}
                  sizes="286px"
                  className="absolute top-[-23.74%] left-[-31.43%] h-[173.57%] w-[145.16%] max-w-none"
                />
              </div>
              <figcaption>
                Buan, South Korea
                <br />
                My father’s hometown
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="flex flex-col gap-[10px]">
          <h2 className="py-[8px] font-normal">Work Experience</h2>
          <ul>
            {EXPERIENCE.map((job) => (
              <li key={job.org} className="flex flex-col py-[6px] md:flex-row md:items-center md:py-0">
                <p className="md:w-[212px] md:shrink-0 md:px-[20px] md:py-[6px]">{job.org}</p>
                <p className="md:ml-[88px] md:w-[116px] md:shrink-0 md:py-[6px]">{job.role}</p>
                <p className="md:ml-[37px] md:w-[132px] md:shrink-0 md:py-[6px]">{job.dates}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex justify-center">
          <BusinessCard />
        </section>
      </main>
      <PearlFooter />
    </div>
  );
}
