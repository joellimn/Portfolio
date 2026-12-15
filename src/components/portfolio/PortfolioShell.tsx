"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AboutSnow } from "@/components/portfolio/AboutSnow";
import { ChristmasLights } from "@/components/portfolio/ChristmasLights";
import { NissanCover } from "@/components/portfolio/NissanCover";
import { WorkPage } from "@/components/portfolio/WorkPage";
import { ScrollThumb } from "@/components/portfolio/ScrollThumb";
import { scrollWithLenis, useSmoothScroll } from "@/components/portfolio/SmoothScroll";
import { markOpeningPlayed } from "@/components/portfolio/WorkIntro";
import { RESUME } from "@/data/contact";
import { projects } from "@/data/projects";
import { EASE_OUT, SHEET_DURATION, SHEET_EXIT_DURATION } from "@/lib/motion";

function caseStudyIdFromPath(pathname: string) {
  return projects.find((project) => pathname === `/${project.id}`)?.id;
}

const NAV_H = 30;
const NAV_ROW = 27;
const NAV_DROP_MS = 240;
const NAV_FADE_MS = 90;
const NAV_STAGGER_MS = 26;
/** "bar" lists the sections in the header. "menu" restores the hover dropdown. */
const SECTION_NAV = "bar" as "bar" | "menu";
const COVER_HOLD_MS = 1000;
const COVER_FADE_S = 0.5;
const COVER_LIFT = 0.5;
const COVER_EASE_IN = [0.64, 0, 0.78, 0] as const;
const BANNER_SEEN_KEY = "case-banner-seen";
/** The banner currently on screen. Survives a dev remount so it is not cancelled. */
let bannerOnScreen: string | null = null;

function seenBanners() {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(BANNER_SEEN_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function rememberBanner(id: string) {
  try {
    sessionStorage.setItem(BANNER_SEEN_KEY, JSON.stringify([...new Set([...seenBanners(), id])]));
  } catch {}
}

/** Opening cover, from the Version 6.11 frame: a 386×225 still and an 80px title. */
const BANNERS: Record<string, { title: string; src?: string; alt: string }> = {
  soar: {
    title: "U.S. ARMY",
    src: "/assets/case-studies/v6/soar/design-hero.jpg",
    alt: "The finished SOAR review dashboard",
  },
  umg: {
    title: "UNIVERSAL",
    src: "/assets/case-studies/v6/umg/design-refine-cover.png",
    alt: "Hardware Asset Management scan screen on a blue gradient",
  },
  nissan: {
    title: "NISSAN",
    alt: "Nissan",
  },
};

function SectionDropdown({
  section,
  sections,
  onSection,
}: {
  section?: string;
  sections: string[];
  onSection: (name: string) => void;
}) {
  const reduced = useReducedMotion();
  const [menu, setMenu] = useState(false);
  const [shown, setShown] = useState(false);
  const currentIndex = Math.max(0, sections.indexOf(section ?? ""));

  useEffect(() => {
    if (!menu) {
      setShown(false);
      return;
    }
    const id = window.setTimeout(() => setShown(true), reduced ? 0 : NAV_DROP_MS);
    return () => window.clearTimeout(id);
  }, [menu, reduced]);

  if (sections.length === 0) return null;

  return (
    <div
      className="relative col-span-8 col-start-5 hidden h-[30px] md:block"
      onMouseEnter={() => setMenu(true)}
      onMouseLeave={() => {
        setMenu(false);
        setShown(false);
      }}
    >
      <div className="absolute top-[1.5px] left-0 z-20 w-max">
        <div className="invisible grid h-[27px]" aria-hidden>
          {sections.map((name) => (
            <span
              key={name}
              className="col-start-1 row-start-1 px-[12px] text-[14px] leading-[16px] font-medium whitespace-nowrap"
            >
              {name}
            </span>
          ))}
        </div>
        <div
          className={`absolute inset-x-0 top-0 overflow-hidden bg-white shadow-none motion-reduce:transition-none ${
            menu ? "" : "pointer-events-none"
          }`}
          style={{
            height: (menu ? sections.length : 1) * NAV_ROW,
            transition: reduced ? "none" : `height ${NAV_DROP_MS}ms ease-out`,
          }}
        >
          {sections.map((name, index) => {
            const current = name === section;
            const distance = Math.abs(index - currentIndex);
            return (
              <button
                key={name}
                type="button"
                aria-current={current ? "location" : undefined}
                aria-hidden={current || shown ? undefined : true}
                tabIndex={current || shown ? 0 : -1}
                onClick={() => {
                  onSection(name);
                  setMenu(false);
                  setShown(false);
                }}
                className={`absolute inset-x-0 flex h-[27px] cursor-pointer items-center justify-center px-[12px] text-[14px] leading-[16px] font-medium whitespace-nowrap hover:text-black ${
                  current ? "z-10 text-black" : "text-black/50"
                } ${current || shown ? "" : "pointer-events-none"}`}
                style={{
                  top: menu ? index * NAV_ROW : 0,
                  opacity: current || shown ? 1 : 0,
                  transition: reduced
                    ? "none"
                    : current
                      ? `top ${NAV_DROP_MS}ms ease-out`
                      : shown
                        ? `opacity ${NAV_FADE_MS}ms ease-out ${Math.max(0, distance - 1) * NAV_STAGGER_MS}ms`
                        : "none",
                }}
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SectionBar({
  section,
  sections,
  onSection,
  reserve,
}: {
  section: string;
  sections: string[];
  onSection: (name: string) => void;
  reserve: number;
}) {
  const scrollerRef = useRef<HTMLElement>(null);
  const [fade, setFade] = useState({ left: false, right: false });

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const update = () => {
      setFade({
        left: el.scrollLeft > 1,
        right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
      });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    const onWheel = (event: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (!delta) return;
      const next = Math.min(el.scrollWidth - el.clientWidth, Math.max(0, el.scrollLeft + delta));
      if (next === el.scrollLeft) return;
      event.preventDefault();
      el.scrollLeft = next;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("scroll", update);
      el.removeEventListener("wheel", onWheel);
      observer.disconnect();
    };
  }, [sections, reserve]);

  useEffect(() => {
    const el = scrollerRef.current;
    const current = el?.querySelector<HTMLElement>("[aria-current='location']");
    if (!el || !current) return;
    const pad = 24;
    const box = el.getBoundingClientRect();
    const item = current.getBoundingClientRect();
    if (item.left < box.left + pad) el.scrollLeft -= box.left + pad - item.left;
    else if (item.right > box.right - pad) el.scrollLeft += item.right - (box.right - pad);
  }, [section, sections, reserve]);

  const mask = `linear-gradient(to right, ${fade.left ? "transparent" : "#000"} 0, #000 20px, #000 calc(100% - 28px), ${fade.right ? "transparent" : "#000"} 100%)`;

  return (
    <nav
      ref={scrollerRef}
      aria-label="Sections"
      className="col-span-8 col-start-5 hidden min-w-0 items-center gap-[10px] overflow-x-auto overscroll-x-contain md:flex [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      style={{ marginRight: reserve, maskImage: mask, WebkitMaskImage: mask }}
    >
      {sections.map((name) => {
        const current = name === section;
        return (
          <button
            key={name}
            type="button"
            aria-current={current ? "location" : undefined}
            onClick={() => onSection(name)}
            className={`cursor-pointer whitespace-nowrap hover:text-black ${
              current ? "text-black" : "text-black/50"
            }`}
          >
            {name}
          </button>
        );
      })}
    </nav>
  );
}

function SiteNav({
  work,
  project,
  section,
  sections,
  onSection,
}: {
  work: boolean;
  project?: string;
  section?: string;
  sections: string[];
  onSection: (name: string) => void;
}) {
  const pagesRef = useRef<HTMLElement>(null);
  const [pagesWidth, setPagesWidth] = useState(0);

  useLayoutEffect(() => {
    const el = pagesRef.current;
    if (!el) return;
    const update = () => setPagesWidth(el.offsetWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-[30px] bg-white font-host text-[14px] leading-[16px] font-medium text-black">
      <div className="grid h-full grid-cols-12 items-center gap-x-[10px] px-[10px]">
        <div className="col-span-1">
          <Link href="/" className="whitespace-nowrap uppercase">
            Joel Lim
          </Link>
        </div>
        {project ? (
          <p className="col-start-3 hidden min-w-0 whitespace-nowrap md:block">{project}</p>
        ) : null}
        {project && section ? (
          SECTION_NAV === "menu" ? (
            <SectionDropdown section={section} sections={sections} onSection={onSection} />
          ) : (
            <SectionBar
              section={section}
              sections={sections}
              onSection={onSection}
              reserve={Math.max(0, pagesWidth - 10)}
            />
          )
        ) : null}
      </div>
      <nav
        ref={pagesRef}
        aria-label="Pages"
        className="absolute inset-y-0 right-0 z-10 flex items-center bg-white pr-[5px]"
      >
        <Link
          href="/"
          aria-current={work ? "page" : undefined}
          className={`p-[5px] ${work ? "" : "transition-opacity hover:opacity-60"}`}
        >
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

function OpeningCover({
  id,
  reduced,
  onDone,
}: {
  id: string;
  reduced: boolean | null;
  onDone: () => void;
}) {
  const banner = BANNERS[id];
  const [lift, setLift] = useState(false);
  const onDoneRef = useRef(onDone);
  const finished = useRef(false);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!banner) {
      onDoneRef.current();
      return;
    }
    const timer = window.setTimeout(() => {
      if (finished.current) return;
      if (reduced) {
        finished.current = true;
        onDoneRef.current();
        return;
      }
      setLift(true);
    }, COVER_HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [banner, id, reduced]);

  if (!banner) return null;

  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 bottom-0 z-[45] flex items-center justify-center bg-white"
      style={{ top: NAV_H }}
      initial={{ opacity: 0, y: "0%" }}
      animate={{ opacity: 1, y: lift ? "-100%" : "0%" }}
      transition={{
        opacity: { duration: reduced ? 0 : COVER_FADE_S, ease: EASE_OUT },
        y: { duration: lift && !reduced ? COVER_LIFT : 0, ease: COVER_EASE_IN },
      }}
      onAnimationComplete={() => {
        if (!lift || finished.current) return;
        finished.current = true;
        onDoneRef.current();
      }}
    >
      <div className="flex w-[min(386px,calc(100vw-40px))] flex-col items-center gap-[10px]">
        <div className="relative aspect-[386/225] w-full overflow-hidden">
          {id === "nissan" || !banner.src ? (
            <NissanCover />
          ) : (
            <img src={banner.src} alt="" className="absolute inset-0 h-full w-full object-cover" />
          )}
        </div>
        <p className="text-center font-host text-[clamp(36px,6.69vw,80px)] leading-none font-medium text-black">
          {banner.title}
        </p>
      </div>
    </motion.div>
  );
}

export function PortfolioShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const reduced = useReducedMotion();
  const caseId = caseStudyIdFromPath(pathname);
  const firstPaint = useRef(true);
  const studyRef = useRef<HTMLDivElement>(null);
  // The exiting sheet's ref cleanup would otherwise null this after the next one mounts.
  const setStudyNode = (node: HTMLDivElement | null) => {
    if (node) studyRef.current = node;
    else if (!studyRef.current?.isConnected) studyRef.current = null;
  };
  /** Slide-up decision for the sheet currently open. Kept stable when its banner ends. */
  const sheetStill = useRef<{ id: string; still: boolean } | null>(null);
  const [sheet, setSheet] = useState<{ id: string; node: ReactNode } | null>(
    () => (caseId ? { id: caseId, node: children } : null),
  );
  const [open, setOpen] = useState(Boolean(caseId));
  const [coverFor, setCoverFor] = useState<string | null>(null);
  const [studyShown, setStudyShown] = useState(true);
  const [section, setSection] = useState("");
  const [sections, setSections] = useState<string[]>([]);
  const [dialog, setDialog] = useState<HTMLDivElement | null>(null);
  // Phones and reduced motion stay native. The works page glides too;
  // its loop jump shifts an in-flight glide instead of replacing it.
  useSmoothScroll(open && !coverFor && reduced === false ? dialog : null);
  useSmoothScroll(!caseId && reduced === false ? "window" : null);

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
      const playing = bannerOnScreen === caseId;
      // Once per case study for this tab. A direct link or refresh counts the first time.
      // Reduced motion skips the banner, and does not count as having seen it.
      if (
        reduced !== true &&
        BANNERS[caseId] &&
        (playing || !seenBanners().includes(caseId))
      ) {
        if (!playing) {
          bannerOnScreen = caseId;
          rememberBanner(caseId);
          setStudyShown(false);
        }
        setCoverFor(caseId);
      } else {
        if (bannerOnScreen === caseId) bannerOnScreen = null;
        setCoverFor(null);
        setStudyShown(true);
      }
    } else {
      setOpen(false);
      setCoverFor(null);
      bannerOnScreen = null;
    }
  }, [caseId, children, pathname, reduced]);

  useEffect(() => {
    if (!coverFor) return;
    const timer = window.setTimeout(() => setStudyShown(true), reduced ? 0 : COVER_FADE_S * 1000);
    return () => window.clearTimeout(timer);
  }, [coverFor, reduced]);

  useLayoutEffect(() => {
    const projectTitle = caseId ? BANNERS[caseId]?.title : undefined;
    if (!projectTitle || coverFor) {
      setSection("");
      setSections([]);
      return;
    }

    let root: HTMLElement | null = null;
    let frame = 0;
    let tries = 0;
    let stopped = false;

    const read = () => {
      if (!root) return;
      const nodes = [...root.querySelectorAll<HTMLElement>("section[data-nav]")];
      const names = nodes.map((node) => node.getAttribute("aria-label") ?? "");
      let name = names[0] ?? "";
      nodes.forEach((node, index) => {
        if (node.getBoundingClientRect().top <= NAV_H + 1) name = names[index] ?? name;
      });
      setSection((current) => (current === name ? current : name));
      setSections((current) =>
        current.length === names.length && current.every((item, index) => item === names[index])
          ? current
          : names,
      );
    };

    const connect = () => {
      if (stopped) return;
      const next =
        (studyRef.current?.isConnected ? studyRef.current.parentElement : null) ??
        document.querySelector<HTMLElement>('[aria-label="Case study"]');
      if (!(next instanceof HTMLElement)) {
        if (tries < 20) {
          tries += 1;
          frame = requestAnimationFrame(connect);
        }
        return;
      }
      root = next;
      read();
      root.addEventListener("scroll", read, { passive: true });
      window.addEventListener("resize", read);
    };

    connect();
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      root?.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [caseId, coverFor, sheet?.id]);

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
  if (!sheet) {
    sheetStill.current = null;
  } else if (sheetStill.current?.id !== sheet.id) {
    sheetStill.current = {
      id: sheet.id,
      still: Boolean(skipEnter || reduced || coverFor === sheet.id),
    };
  }
  const enterStill = sheetStill.current?.still === true;
  const homeCovered = open || Boolean(sheet);
  const otherPage = pathname !== "/" && !caseId;
  const showNav = pathname === "/" || Boolean(caseId);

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
            ref={setDialog}
            role="dialog"
            aria-modal="true"
            aria-label="Case study"
            aria-busy={coverFor === sheet.id || undefined}
            className={`fixed inset-0 z-40 overflow-y-auto bg-white [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
              reduced ? "" : "scroll-smooth [@media(hover:none)_and_(pointer:coarse)]:scroll-auto"
            }`}
            style={{
              ...(coverFor === sheet.id ? { overflow: "hidden" } : null),
              ...(coverFor === sheet.id && !studyShown ? { opacity: 0 } : null),
            }}
            initial={enterStill ? false : { transform: "translateY(100%)" }}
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
                ? { opacity: 0, transition: { duration: 0 } }
                : {
                    transform: "translateY(100%)",
                    transition: { duration: SHEET_EXIT_DURATION, ease: EASE_OUT },
                  }
            }
            transition={{ duration: reduced ? 0 : SHEET_DURATION, ease: EASE_OUT }}
          >
            <div ref={setStudyNode} className="min-h-full">
              {sheet.node}
            </div>
            <ScrollThumb />
          </motion.div>
        ) : null}
      </AnimatePresence>
      {coverFor ? (
        <OpeningCover
          id={coverFor}
          reduced={reduced}
          onDone={() => {
            if (bannerOnScreen === coverFor) bannerOnScreen = null;
            setCoverFor(null);
          }}
        />
      ) : null}
      {pathname === "/about" ? <AboutSnow /> : null}
      {pathname === "/" || pathname === "/about" ? <ChristmasLights /> : null}
      {showNav ? (
        <SiteNav
          work={pathname === "/"}
          project={caseId && !coverFor ? BANNERS[caseId]?.title : undefined}
          section={section}
          sections={sections}
          onSection={(name) => {
            const root =
              (studyRef.current?.isConnected ? studyRef.current.parentElement : null) ??
              document.querySelector<HTMLElement>('[aria-label="Case study"]');
            if (!(root instanceof HTMLElement)) return;
            const node = [...root.querySelectorAll<HTMLElement>("section[data-nav]")].find(
              (item) => item.getAttribute("aria-label") === name,
            );
            if (!node) return;
            const top = root.scrollTop + node.getBoundingClientRect().top - NAV_H;
            if (!scrollWithLenis(root, top, reduced === true)) {
              root.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
            }
          }}
        />
      ) : null}
    </>
  );
}
