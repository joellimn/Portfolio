"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
  type VideoHTMLAttributes,
} from "react";

function usePlayWhenVisible() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const playFromStart = () => {
      const start = () => {
        video.currentTime = 0;
        void video.play().catch(() => {});
      };
      if (video.readyState >= 1) start();
      else video.addEventListener("loadedmetadata", start, { once: true });
    };

    const reset = () => {
      video.pause();
      if (video.readyState >= 1) video.currentTime = 0;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) playFromStart();
        else reset();
      },
      { rootMargin: "-48px 0px", threshold: 0 },
    );

    observer.observe(video);
    return () => {
      observer.disconnect();
      reset();
    };
  }, []);

  return ref;
}

const ActiveStepContext = createContext(0);

export function ActiveStepProvider({
  step,
  children,
}: {
  step: number;
  children: ReactNode;
}) {
  return <ActiveStepContext.Provider value={step}>{children}</ActiveStepContext.Provider>;
}

/** True while this media's case-study text is the one on screen. */
function useOwnsStep(nodeRef: RefObject<HTMLElement | null>) {
  const active = useContext(ActiveStepContext);
  const [owns, setOwns] = useState(false);

  useEffect(() => {
    const step = Number(nodeRef.current?.closest<HTMLElement>("[data-step]")?.dataset.step);
    setOwns(Number.isFinite(step) && step === active);
  }, [active, nodeRef]);

  return owns;
}

function resetVideo(video: HTMLVideoElement) {
  video.pause();
  if (video.readyState >= 1) video.currentTime = 0;
}

/** Plays only while the sticky text for this frame is the active one. */
export function StepVideo({
  autoPlay: _autoPlay,
  ...props
}: VideoHTMLAttributes<HTMLVideoElement>) {
  const ref = useRef<HTMLVideoElement>(null);
  const owns = useOwnsStep(ref);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (!owns) {
      resetVideo(video);
      return;
    }
    let cancelled = false;
    const start = () => {
      if (cancelled) return;
      video.currentTime = 0;
      void video.play().catch(() => {});
    };
    if (video.readyState >= 1) start();
    else video.addEventListener("loadedmetadata", start, { once: true });
    return () => {
      cancelled = true;
      video.removeEventListener("loadedmetadata", start);
    };
  }, [owns]);

  return (
    <video
      {...props}
      ref={ref}
      muted
      loop
      playsInline
      preload={props.preload ?? "metadata"}
    />
  );
}

/** An animated GIF can't be paused, so it swaps back to a still frame. */
export function StepGif({
  src,
  poster,
  alt,
  ratio,
}: {
  src: string;
  poster: string;
  alt: string;
  ratio: string;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const owns = useOwnsStep(ref);

  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: ratio }}>
      <img
        ref={ref}
        src={owns ? src : poster}
        alt={alt}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  );
}

export function PlayWhenVisibleVideo({
  autoPlay: _autoPlay,
  ...props
}: VideoHTMLAttributes<HTMLVideoElement>) {
  const ref = usePlayWhenVisible();

  return (
    <video
      {...props}
      ref={ref}
      muted
      loop
      playsInline
      preload={props.preload ?? "metadata"}
    />
  );
}

type CaseStudyVideoProps = {
  src: string;
  label: string;
  className?: string;
  /** Dashboard windows use 16px; phone screens 32px; cropped UI clips ~9px. */
  radius?: "window" | "phone" | "clip";
  width?: number;
  height?: number;
  /** Crop this many CSS pixels from the left and right edges. */
  cropX?: number;
  /** Crop this many CSS pixels from the top edge. */
  cropTop?: number;
  /** Crop this many CSS pixels from the bottom edge. */
  cropBottom?: number;
};

const RADIUS = {
  window: "rounded-[16px]",
  phone: "rounded-[32px]",
  clip: "rounded-[9px]",
};

export function CaseStudyVideo({
  src,
  label,
  className = "",
  radius = "window",
  width,
  height,
  cropX = 0,
  cropTop = 0,
  cropBottom = 0,
}: CaseStudyVideoProps) {
  const cropStyle =
    cropX || cropTop || cropBottom
      ? {
          ...(cropX
            ? {
                width: `calc(100% + ${cropX * 2}px)`,
                maxWidth: "none",
                marginLeft: `-${cropX}px`,
              }
            : { width: "100%" }),
          ...(cropTop ? { marginTop: `-${cropTop}px` } : {}),
          ...(cropBottom ? { marginBottom: `-${cropBottom}px` } : {}),
        }
      : { width: "100%" };

  return (
    <div
      className={`overflow-hidden ${RADIUS[radius]} shadow-[4px_4px_5px_rgba(0,0,0,0.05)] ${className}`}
    >
      <PlayWhenVisibleVideo
        src={src}
        width={width}
        height={height}
        className={`block h-auto ${RADIUS[radius]}`}
        style={cropStyle}
        aria-label={label}
      />
    </div>
  );
}
