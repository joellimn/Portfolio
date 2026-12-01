"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { WorkPage } from "@/components/portfolio/WorkPage";
import { ScrollThumb } from "@/components/portfolio/ScrollThumb";
import { markOpeningPlayed } from "@/components/portfolio/WorkIntro";
import { projects } from "@/data/projects";
import { EASE_OUT, SHEET_DURATION, SHEET_EXIT_DURATION } from "@/lib/motion";

function caseStudyIdFromPath(pathname: string) {
  return projects.find((project) => pathname === `/${project.id}`)?.id;
}

export function PortfolioShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const reduced = useReducedMotion();
  const caseId = caseStudyIdFromPath(pathname);
  const firstPaint = useRef(true);
  const [sheet, setSheet] = useState<{ id: string; node: ReactNode } | null>(
    () => (caseId ? { id: caseId, node: children } : null),
  );
  const [open, setOpen] = useState(Boolean(caseId));

  useEffect(() => {
    firstPaint.current = false;
  }, []);

  useEffect(() => {
    if (pathname !== "/") markOpeningPlayed();
  }, [pathname]);

  useLayoutEffect(() => {
    if (caseId) {
      setSheet({ id: caseId, node: children });
      setOpen(true);
    } else {
      setOpen(false);
    }
  }, [caseId, children]);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      event.preventDefault();
      router.push("/");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, router]);

  const skipEnter = firstPaint.current && Boolean(caseId);
  const homeCovered = open || Boolean(sheet);
  const otherPage = pathname !== "/" && !caseId;

  return (
    <>
      <div
        hidden={otherPage}
        inert={homeCovered || otherPage ? true : undefined}
      >
        <WorkPage />
      </div>
      {otherPage ? children : null}
      {homeCovered || pathname === "/" ? null : (
        <ScrollThumb target="window" />
      )}
      <AnimatePresence
        onExitComplete={() => {
          if (!caseId) setSheet(null);
        }}
      >
        {open && sheet ? (
          <motion.div
            key={sheet.id}
            role="dialog"
            aria-modal="true"
            aria-label="Case study"
            className="fixed inset-0 z-40 overflow-y-auto scroll-smooth bg-white [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            initial={
              skipEnter
                ? false
                : reduced
                  ? { opacity: 0 }
                  : { transform: "translateY(100%)" }
            }
            animate={
              reduced
                ? { opacity: 1 }
                : {
                    transform: "translateY(0%)",
                    // a lingering transform would trap the case study's
                    // fixed back link inside this scroll container
                    transitionEnd: { transform: "none" },
                  }
            }
            exit={
              reduced
                ? { opacity: 0, transition: { duration: SHEET_EXIT_DURATION } }
                : {
                    transform: "translateY(100%)",
                    transition: { duration: SHEET_EXIT_DURATION, ease: EASE_OUT },
                  }
            }
            transition={{ duration: SHEET_DURATION, ease: EASE_OUT }}
          >
            {sheet.node}
            <ScrollThumb />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
