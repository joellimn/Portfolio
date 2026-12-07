"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";

const REST = { x: 287, y: 164, light: 0, rx: 0, ry: 0 };
const FLIP_MS = 700;
const ASIDE =
  "Look at that subtle off white coloring... a tasteful thickness of it... omg it even has a watermark.".split(
    " ",
  );
const FACE_ID = "business-card-face";

const foil = {
  backgroundImage:
    "linear-gradient(118deg, #6e5a14 0%, #7a6418 36%, #5c4a10 54%, #8a7320 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
} as const;

export function BusinessCard() {
  const frameRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const current = useRef({ ...REST, yaw: 0 });
  const target = useRef({ ...REST });
  const chasing = useRef(0);
  const flip = useRef<{ from: number; to: number; start: number } | null>(null);
  const flippedRef = useRef(false);
  const spoken = useRef(false);
  const timers = useRef<number[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [aside, setAside] = useState(false);
  const [asideOn, setAsideOn] = useState(false);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  useEffect(() => {
    let cancel = false;
    fetch("/assets/about/business-card.svg?v=16")
      .then((response) => response.text())
      .then((markup) => {
        const host = hostRef.current;
        if (cancel || !host) return;
        host.innerHTML = markup;
        const svg = host.querySelector("svg");
        if (!svg) return;
        svg.removeAttribute("width");
        svg.removeAttribute("height");
        svg.setAttribute("role", "img");
        svg.setAttribute("aria-label", "Glossy flower mark");
        svg.style.display = "block";
        svg.style.width = "100%";
        svg.style.height = "auto";
      })
      .catch(() => {});
    return () => {
      cancel = true;
      if (chasing.current) cancelAnimationFrame(chasing.current);
    };
  }, []);

  const apply = () => {
    const frame = frameRef.current;
    const card = cardRef.current;
    const gloss = hostRef.current?.querySelector("#card-gloss");
    const glossLayer = hostRef.current?.querySelector("#flower-gloss");
    const pose = current.current;
    if (gloss) {
      gloss.setAttribute("cx", pose.x.toFixed(1));
      gloss.setAttribute("cy", pose.y.toFixed(1));
    }
    if (glossLayer) glossLayer.setAttribute("opacity", pose.light.toFixed(3));
    if (frame) {
      frame.style.setProperty("--lx", `${(pose.x / 574.385) * 100}%`);
      frame.style.setProperty("--ly", `${(pose.y / 328.22) * 100}%`);
      frame.style.setProperty("--light", pose.light.toFixed(3));
    }
    if (!card) return;
    const yaw = pose.yaw + pose.ry;
    const flat =
      Math.abs(pose.rx) < 0.05 && Math.abs(pose.ry) < 0.05 && Math.abs(pose.yaw) < 0.05;
    card.style.transform = flat
      ? "none"
      : `rotateX(${pose.rx.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg)`;
  };

  const chase = () => {
    const pose = current.current;
    const goal = target.current;
    const ease = 0.07;
    pose.x += (goal.x - pose.x) * ease;
    pose.y += (goal.y - pose.y) * ease;
    pose.light += (goal.light - pose.light) * ease;
    pose.rx += (goal.rx - pose.rx) * ease;
    pose.ry += (goal.ry - pose.ry) * ease;
    const spin = flip.current;
    if (spin) {
      const t = Math.min(1, (performance.now() - spin.start) / FLIP_MS);
      const eased = 1 - (1 - t) ** 3;
      pose.yaw = spin.from + (spin.to - spin.from) * eased;
      if (t >= 1) {
        pose.yaw = spin.to;
        flip.current = null;
      }
    }
    apply();
    const settled =
      !flip.current &&
      Math.abs(goal.x - pose.x) < 0.4 &&
      Math.abs(goal.y - pose.y) < 0.4 &&
      Math.abs(goal.light - pose.light) < 0.01 &&
      Math.abs(goal.rx - pose.rx) < 0.05 &&
      Math.abs(goal.ry - pose.ry) < 0.05;
    chasing.current = settled ? 0 : requestAnimationFrame(chase);
  };

  const follow = () => {
    if (!chasing.current) chasing.current = requestAnimationFrame(chase);
  };

  const shine = (event: ReactPointerEvent<HTMLDivElement>) => {
    const frame = frameRef.current;
    const card = cardRef.current;
    if (!frame || !card) return;
    const rect = frame.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width;
    const ny = (event.clientY - rect.top) / rect.height;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!flip.current) card.style.transition = "none";
    target.current = {
      x: nx * 574.385,
      y: ny * 328.22,
      light: 1,
      rx: reduced ? 0 : (0.5 - ny) * 8,
      ry: reduced ? 0 : (nx - 0.5) * 10,
    };
    if (reduced) {
      snap();
      return;
    }
    follow();
  };

  const reducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const snap = () => {
    const pose = current.current;
    const goal = target.current;
    pose.x = goal.x;
    pose.y = goal.y;
    pose.light = goal.light;
    pose.rx = goal.rx;
    pose.ry = goal.ry;
    apply();
  };

  const rest = () => {
    const card = cardRef.current;
    const reduced = reducedMotion();
    if (card && !flip.current) card.style.transition = reduced ? "none" : "transform 480ms ease";
    target.current = { ...REST };
    if (reduced) {
      snap();
      return;
    }
    follow();
  };

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  };

  const speak = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setAside(true);
    setAsideOn(true);
    const afterFlip = FLIP_MS + 1000;
    if (reduced) {
      setShown(ASIDE.length);
      later(() => setAsideOn(false), 3000);
      later(() => setAside(false), 3700);
      return;
    }
    let count = 0;
    const next = () => {
      count += 1;
      setShown(count);
      if (count < ASIDE.length) {
        later(next, ASIDE[count - 1].endsWith("...") ? 420 : 160);
        return;
      }
      later(() => setAsideOn(false), 3000);
      later(() => setAside(false), 3700);
    };
    later(next, afterFlip);
  };

  const turn = () => {
    if (flip.current) return;
    const card = cardRef.current;
    const to = flippedRef.current ? 0 : 180;
    flippedRef.current = to === 180;
    setFlipped(flippedRef.current);
    if (reducedMotion()) {
      current.current.yaw = to;
      current.current.rx = 0;
      current.current.ry = 0;
      if (card) card.style.transition = "none";
      apply();
    } else {
      flip.current = { from: current.current.yaw, to, start: performance.now() };
      if (card) card.style.transition = "none";
      follow();
    }
    if (flippedRef.current && !spoken.current) {
      spoken.current = true;
      speak();
    }
  };

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      turn();
    }
  };

  return (
    <div className="relative w-full max-w-[574px]">
    <div
      ref={frameRef}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={flipped ? "Show the front of the card" : "Show the back of the card"}
      aria-describedby={FACE_ID}
      onClick={turn}
      onKeyDown={onKey}
      onPointerMove={shine}
      onPointerDown={shine}
      onPointerLeave={rest}
      className="relative w-full cursor-pointer [perspective:900px]"
      style={{ ["--lx" as string]: "50%", ["--ly" as string]: "50%", ["--light" as string]: 0 }}
    >
      <div
        ref={cardRef}
        className="@container relative aspect-[574.385/328.22] w-full shadow-[0_22px_40px_rgba(0,0,0,0.18)] [transform-style:preserve-3d]"
      >
        <div className="absolute inset-0 [backface-visibility:hidden]" aria-hidden>
          <div ref={hostRef} />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at var(--lx) var(--ly), rgba(255,255,255,0.28), transparent 58%)",
              mixBlendMode: "soft-light",
              opacity: "var(--light)",
            }}
          />
        </div>
        <div
          aria-hidden
          className="absolute inset-0 flex flex-col bg-[#fffefb] uppercase [backface-visibility:hidden] [transform:rotateY(180deg)]"
          style={{ fontFamily: "Copperplate, 'Copperplate Gothic Light', Palatino, serif" }}
        >
          <div className="flex items-start justify-between px-[2.86%] pt-[5%]">
            <p className="text-[2.857cqw] leading-none" style={foil}>
              213.705.3572
            </p>
            <p className="text-center leading-none" style={foil}>
              <span className="block text-[2.857cqw]">Vanderbilt</span>
              <span className="mt-[0.15cqw] block text-[1.905cqw]">University</span>
            </p>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center gap-[0.76cqw]">
            <p className="text-[4.762cqw] leading-none" style={foil}>
              Joel Lim
            </p>
            <p className="text-[1.905cqw] leading-none" style={foil}>
              Product Designer
            </p>
          </div>
          <p className="pb-[5%] text-center text-[2.857cqw] leading-none" style={foil}>
            joel.c.lim@vanderbilt.edu
          </p>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at var(--lx) var(--ly), rgba(255,255,255,0.55), transparent 58%)",
              mixBlendMode: "soft-light",
              opacity: "var(--light)",
            }}
          />
        </div>
      </div>
    </div>
      <p id={FACE_ID} className="sr-only" aria-live="polite">
        {flipped
          ? "213.705.3572. Vanderbilt University. Joel Lim, Product Designer. joel.c.lim@vanderbilt.edu"
          : "Glossy flower mark"}
      </p>
      {aside ? (
        <p
          aria-hidden
          className={`pointer-events-none absolute top-[calc(100%+36px)] left-1/2 w-[min(92vw,760px)] -translate-x-1/2 text-center font-host text-[14px] leading-[17px] text-[#767676] transition-opacity duration-700 ease-out motion-reduce:transition-none ${
            asideOn ? "opacity-100" : "opacity-0"
          }`}
        >
          {ASIDE.map((word, index) => (
            <span
              key={`${word}-${index}`}
              className="transition-opacity duration-200 ease-out motion-reduce:transition-none"
              style={{ opacity: index < shown ? 1 : 0 }}
            >
              {word}
              {index < ASIDE.length - 1 ? " " : ""}
            </span>
          ))}
        </p>
      ) : null}
    </div>
  );
}
