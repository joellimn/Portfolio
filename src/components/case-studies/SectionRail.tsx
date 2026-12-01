"use client";

import { useLayoutEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";

const INDENT = 28;

function scrollParent(node: HTMLElement) {
  let el = node.parentElement;
  while (el) {
    if (/(auto|scroll)/.test(getComputedStyle(el).overflowY)) return el;
    el = el.parentElement;
  }
  return null;
}

/** Scroll the first frame of a section up to the sticky text. */
export function scrollToStudySection(root: HTMLElement, index: number) {
  const frame = root.querySelector<HTMLElement>(`[data-step="${index}"]`);
  const anchor = root.querySelector<HTMLElement>("[data-text-anchor]");
  if (!frame) return;
  const stickyTop = anchor ? Number.parseFloat(getComputedStyle(anchor).top) || 0 : 0;
  const scroller = scrollParent(root);
  const top = scroller
    ? scroller.scrollTop +
      frame.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top -
      stickyTop
    : window.scrollY + frame.getBoundingClientRect().top - stickyTop;
  if (scroller) {
    scroller.dataset.sectionJump = "1";
    window.setTimeout(() => {
      delete scroller.dataset.sectionJump;
    }, 120);
  }
  (scroller ?? window).scrollTo({ top, behavior: "auto" });
}

/** Horizontal section list. The current name sits indented in black; the
 * row slides so the next name takes that spot. Drag or swipe sideways to
 * read the other names, then click one to jump there. */
export function SectionRail({
  labels,
  active,
  onSelect,
}: {
  labels: string[];
  active: string;
  onSelect: (label: string) => void;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const ready = useRef(false);
  const drag = useRef({ active: false, x: 0, left: 0, moved: false });

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const item = itemsRef.current[labels.indexOf(active)];
    if (!scroller || !item) return;
    const left = Math.max(0, item.offsetLeft - INDENT);
    if (!ready.current) {
      scroller.scrollLeft = left;
      ready.current = true;
      return;
    }
    scroller.scrollTo({ left, behavior: "smooth" });
  }, [active, labels]);

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    const scroller = scrollerRef.current;
    if (!scroller || event.button !== 0) return;
    drag.current = {
      active: true,
      x: event.clientX,
      left: scroller.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const scroller = scrollerRef.current;
    if (!scroller || !drag.current.active) return;
    const dx = event.clientX - drag.current.x;
    if (Math.abs(dx) <= 4) return;
    if (!drag.current.moved) scroller.setPointerCapture(event.pointerId);
    drag.current.moved = true;
    scroller.scrollLeft = drag.current.left - dx;
  };

  const endDrag = () => {
    drag.current.active = false;
  };

  return (
    <nav aria-label="Sections" className="section-rail relative">
      <div
        ref={scrollerRef}
        className="cursor-grab overflow-x-auto [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(event) => {
          if (!drag.current.moved) return;
          event.preventDefault();
          event.stopPropagation();
          drag.current.moved = false;
        }}
      >
      <div className="flex w-max items-baseline gap-x-[10px] pr-[calc(100%-28px)] pl-[28px]">
        {labels.map((label, index) => {
          const current = label === active;
          return (
            <button
              key={label}
              ref={(node) => {
                itemsRef.current[index] = node;
              }}
              type="button"
              aria-current={current ? "true" : undefined}
              onClick={() => onSelect(label)}
              className={`shrink-0 cursor-pointer border-0 bg-transparent p-0 font-[inherit] whitespace-nowrap transition-colors duration-300 ${
                current ? "text-black" : "text-black/50 hover:text-black/70"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
      </div>
      <span className="section-rail-fade section-rail-fade-left" aria-hidden />
      <span className="section-rail-fade section-rail-fade-right" aria-hidden />
    </nav>
  );
}
