"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { EMAIL, LINKEDIN, RESUME, X } from "@/data/contact";

function nashvilleTime(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Chicago",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

export function PearlFooter() {
  const markRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(nashvilleTime(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const shine = (event: PointerEvent<HTMLElement>) => {
    const mark = markRef.current;
    if (!mark) return;
    const rect = mark.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    mark.style.setProperty("--lx", `${x}%`);
    mark.style.setProperty("--ly", `${y}%`);
    mark.style.setProperty("--light", "1");
  };

  const dim = () => {
    markRef.current?.style.setProperty("--light", "0");
  };

  return (
    <footer
      className="site-footer relative h-[347px] overflow-hidden bg-black font-host text-[14px] leading-[16px] text-white"
      onPointerMove={shine}
      onPointerDown={shine}
      onPointerLeave={dim}
    >
      <div ref={markRef} className="site-footer-mark" aria-hidden>
        <div className="site-footer-logo">
          <span className="site-footer-pearl" />
          <span className="site-footer-holo" />
          <span className="site-footer-sheen" />
        </div>
        <div className="site-footer-ring">
          <span className="site-footer-pearl" />
          <span className="site-footer-holo" />
          <span className="site-footer-sheen" />
        </div>
      </div>

      <div className="site-footer-meta contents">
      <p className="absolute bottom-5 left-[34px] z-10">Nashville {time ?? "--:--:--"}</p>

      <div className="absolute right-[30px] bottom-5 z-10 flex gap-x-[25px]">
        <div className="flex flex-col">
          <p className="text-white/50">Page</p>
          <Link href="/" className="transition-opacity hover:opacity-50">
            Work
          </Link>
          <Link href="/about" className="transition-opacity hover:opacity-50">
            About
          </Link>
          <a href={RESUME} target="_blank" rel="noreferrer" className="transition-opacity hover:opacity-50">
            Resume
          </a>
        </div>
        <div className="flex flex-col">
          <p className="text-white/50">Contact</p>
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
    </footer>
  );
}
