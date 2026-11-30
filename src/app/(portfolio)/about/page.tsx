import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EMAIL, LINKEDIN, RESUME, X } from "@/data/contact";

export const metadata: Metadata = {
  title: "About — Joel Lim",
};

export default function AboutPage() {
  return (
    <div className="home-stack min-h-screen bg-[#fafafa] font-montserrat text-[13px] leading-[16px] text-black">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-white pr-[5px] pl-[10px]" style={{ height: 26 }}>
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

      <div
        className="grid grid-cols-1 items-center gap-[10px] px-[10px] md:grid-cols-[512fr_659fr]"
        style={{ paddingTop: "var(--stack-pad)" }}
      >
        <div className="relative aspect-[456/329] w-full overflow-hidden">
          <Image
            src="/assets/about/v6-portrait-2.png"
            alt="Joel Lim"
            fill
            quality={95}
            sizes="(min-width: 768px) 43vw, 100vw"
            className="object-cover"
            priority
          />
        </div>

        <div className="flex flex-col gap-[40px]">
          <div className="flex flex-col gap-4">
            <p>A Little Bit About Myself</p>
            <p>
              I am a student at Vanderbilt University from Memphis, Tennessee. Growing up, I was
              constantly surrounded by design since my father was an interior designer. That early
              exposure sparked my own passion for creativity and problem-solving through design.
            </p>
            <p>
              Outside of design, you can usually find me keeping up with One Piece, cheering on
              Real Madrid, or hunting down new additions for my fragrance collection.
            </p>
          </div>

          <div className="flex flex-col">
            <p className="text-black/50">Contact</p>
            <a href={`mailto:${EMAIL}`} className="transition-opacity hover:opacity-50">
              Email
            </a>
            <a href={LINKEDIN} target="_blank" rel="noreferrer" className="transition-opacity hover:opacity-50">
              LinkedIn
            </a>
            <a href={X} target="_blank" rel="noreferrer" className="transition-opacity hover:opacity-50">
              X
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
