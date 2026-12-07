"use client";

import { useReducedMotion } from "motion/react";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
  type VideoHTMLAttributes,
} from "react";

/** Autoplay until the viewer pauses. Reduced motion stays paused until they play. */
function useMotionHold() {
  const reduced = useReducedMotion();
  const [hold, setHold] = useState<"auto" | "play" | "pause">("auto");
  const playing = hold === "play" || (hold === "auto" && reduced === false);
  const toggle = () => setHold(playing ? "pause" : "play");
  return { playing, toggle };
}

function usePlayWhenVisible(playing: boolean) {
  const ref = useRef<HTMLVideoElement>(null);
  const onScreen = useRef(false);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const playFromStart = () => {
      const start = () => {
        video.currentTime = 0;
        if (playingRef.current) void video.play().catch(() => {});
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
        onScreen.current = Boolean(entry?.isIntersecting);
        if (onScreen.current) playFromStart();
        else reset();
      },
      { rootMargin: "-48px 0px", threshold: 0 },
    );

    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video || !onScreen.current) return;
    if (playing) void video.play().catch(() => {});
    else video.pause();
  }, [playing]);

  return ref;
}

/** These recordings have no audio. The description is the text alternative. */
function descriptionTrack(text: string) {
  const vtt = `WEBVTT\n\n00:00:00.000 --> 09:59:59.000\nSilent recording. ${text}\n`;
  return `data:text/vtt;charset=utf-8,${encodeURIComponent(vtt)}`;
}

function PauseIcon() {
  return (
    <svg aria-hidden viewBox="0 0 12 12" className="size-3" fill="currentColor">
      <rect x="2" y="1.5" width="2.4" height="9" />
      <rect x="7.6" y="1.5" width="2.4" height="9" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg aria-hidden viewBox="0 0 12 12" className="size-3" fill="currentColor">
      <path d="M3.4 1.5v9L10.4 6 3.4 1.5Z" />
    </svg>
  );
}

function channelLuminance(channel: number) {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(red: number, green: number, blue: number) {
  return (
    0.2126 * channelLuminance(red) +
    0.7152 * channelLuminance(green) +
    0.0722 * channelLuminance(blue)
  );
}

function contrast(lighter: number, darker: number) {
  return (lighter + 0.05) / (darker + 0.05);
}

function positionAxis(token: string) {
  if (token === "left" || token === "top") return 0;
  if (token === "right" || token === "bottom") return 1;
  if (token === "center") return 0.5;
  if (token.endsWith("%")) return Number.parseFloat(token) / 100;
  return 0.5;
}

/** Black or white, whichever clears the pixels directly behind the icon. */
function iconTone(media: HTMLVideoElement | HTMLImageElement, button: HTMLElement) {
  const sourceWidth = media instanceof HTMLVideoElement ? media.videoWidth : media.naturalWidth;
  const sourceHeight = media instanceof HTMLVideoElement ? media.videoHeight : media.naturalHeight;
  if (!sourceWidth || !sourceHeight) return null;

  const mediaBox = media.getBoundingClientRect();
  const iconBox = button.getBoundingClientRect();
  if (mediaBox.width < 1 || mediaBox.height < 1) return null;

  const style = getComputedStyle(media);
  const fit = style.objectFit;
  const [xToken = "50%", yToken = "50%"] = style.objectPosition.split(/\s+/);
  let renderedWidth = mediaBox.width;
  let renderedHeight = mediaBox.height;
  if (fit !== "fill") {
    const contain = Math.min(mediaBox.width / sourceWidth, mediaBox.height / sourceHeight);
    const cover = Math.max(mediaBox.width / sourceWidth, mediaBox.height / sourceHeight);
    const scale =
      fit === "contain" || (fit === "scale-down" && contain < 1)
        ? contain
        : fit === "none" || fit === "scale-down"
          ? 1
          : cover;
    renderedWidth = sourceWidth * scale;
    renderedHeight = sourceHeight * scale;
  }
  const offsetX = (mediaBox.width - renderedWidth) * positionAxis(xToken);
  const offsetY = (mediaBox.height - renderedHeight) * positionAxis(yToken);
  const centerX = iconBox.left + iconBox.width / 2 - mediaBox.left;
  const centerY = iconBox.top + iconBox.height / 2 - mediaBox.top;
  const sample = 12;
  let sourceX = ((centerX - sample / 2 - offsetX) / renderedWidth) * sourceWidth;
  let sourceY = ((centerY - sample / 2 - offsetY) / renderedHeight) * sourceHeight;
  let sourceSampleWidth = (sample / renderedWidth) * sourceWidth;
  let sourceSampleHeight = (sample / renderedHeight) * sourceHeight;
  sourceX = Math.max(0, sourceX);
  sourceY = Math.max(0, sourceY);
  sourceSampleWidth = Math.min(sourceSampleWidth, sourceWidth - sourceX);
  sourceSampleHeight = Math.min(sourceSampleHeight, sourceHeight - sourceY);
  if (sourceSampleWidth < 1 || sourceSampleHeight < 1) return null;

  const canvas = document.createElement("canvas");
  canvas.width = 8;
  canvas.height = 8;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  try {
    context.drawImage(
      media,
      sourceX,
      sourceY,
      sourceSampleWidth,
      sourceSampleHeight,
      0,
      0,
      8,
      8,
    );
  } catch {
    return null;
  }

  let pixels: Uint8ClampedArray;
  try {
    pixels = context.getImageData(0, 0, 8, 8).data;
  } catch {
    return null;
  }

  let luminance = 0;
  let count = 0;
  for (let index = 0; index < pixels.length; index += 4) {
    if (pixels[index + 3] < 16) continue;
    luminance += relativeLuminance(pixels[index], pixels[index + 1], pixels[index + 2]);
    count += 1;
  }
  if (!count) return null;
  luminance /= count;
  const black = contrast(luminance, 0);
  const white = contrast(1, luminance);
  return black >= white ? "black" : "white";
}

function useIconTone(buttonRef: RefObject<HTMLButtonElement | null>) {
  const [tone, setTone] = useState<"black" | "white">("white");

  useLayoutEffect(() => {
    const button = buttonRef.current;
    const media = button?.parentElement?.querySelector("video, img");
    if (!button || !(media instanceof HTMLVideoElement || media instanceof HTMLImageElement)) return;

    let last = 0;
    const update = () => {
      const now = performance.now();
      if (now - last < 200) return;
      last = now;
      const next = iconTone(media, button);
      if (next) setTone((current) => (current === next ? current : next));
    };

    update();
    last = 0;
    media.addEventListener("loadeddata", update);
    media.addEventListener("seeked", update);
    media.addEventListener("load", update);
    const onTime = () => update();
    if (media instanceof HTMLVideoElement) media.addEventListener("timeupdate", onTime);
    const observer = new ResizeObserver(() => {
      last = 0;
      update();
    });
    observer.observe(media);

    return () => {
      media.removeEventListener("loadeddata", update);
      media.removeEventListener("seeked", update);
      media.removeEventListener("load", update);
      if (media instanceof HTMLVideoElement) media.removeEventListener("timeupdate", onTime);
      observer.disconnect();
    };
  }, [buttonRef]);

  return tone;
}

export function PauseButton({
  paused,
  label,
  onToggle,
}: {
  paused: boolean;
  label?: string;
  onToggle: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [skip, setSkip] = useState(false);
  const tone = useIconTone(ref);

  useEffect(() => {
    setSkip(Boolean(ref.current?.closest('[aria-hidden="true"]')));
  }, []);

  const action = paused ? "Play" : "Pause";
  const name = label ? `${action} ${label}` : `${action} video`;

  return (
    <button
      ref={ref}
      type="button"
      tabIndex={skip ? -1 : undefined}
      aria-label={name}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onToggle();
      }}
      className={`absolute right-2 bottom-2 z-20 flex size-6 items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${tone === "black" ? "text-black" : "text-white"}`}
    >
      {paused ? <PlayIcon /> : <PauseIcon />}
    </button>
  );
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
  "aria-label": label,
  ...props
}: VideoHTMLAttributes<HTMLVideoElement>) {
  const ref = useRef<HTMLVideoElement>(null);
  const owns = useOwnsStep(ref);
  const { playing, toggle } = useMotionHold();
  const playingRef = useRef(playing);
  playingRef.current = playing;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (!owns) {
      resetVideo(video);
      return;
    }
    if (!playingRef.current) {
      video.pause();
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

  useEffect(() => {
    const video = ref.current;
    if (!video || !owns) return;
    if (playing) void video.play().catch(() => {});
    else video.pause();
  }, [owns, playing]);

  const name = typeof label === "string" ? label : undefined;

  return (
    <>
      <video
        {...props}
        ref={ref}
        muted
        loop
        playsInline
        aria-label={name}
        preload={props.preload ?? "metadata"}
      >
        {name ? (
          <track kind="descriptions" srcLang="en" label="Description" src={descriptionTrack(name)} />
        ) : null}
      </video>
      {owns ? <PauseButton paused={!playing} label={name} onToggle={toggle} /> : null}
    </>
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
  const { playing, toggle } = useMotionHold();

  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: ratio }}>
      <img
        ref={ref}
        src={owns && playing ? src : poster}
        alt={alt}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {owns ? <PauseButton paused={!playing} label={alt} onToggle={toggle} /> : null}
    </div>
  );
}

export function PlayWhenVisibleVideo({
  autoPlay: _autoPlay,
  className = "",
  style,
  "aria-label": label,
  ...props
}: VideoHTMLAttributes<HTMLVideoElement>) {
  const { playing, toggle } = useMotionHold();
  const ref = usePlayWhenVisible(playing);
  const name = typeof label === "string" ? label : undefined;
  const fill = className.includes("absolute");
  const video = (
    <video
      {...props}
      ref={ref}
      muted
      loop
      playsInline
      aria-label={name}
      className={className}
      style={style}
      preload={props.preload ?? "metadata"}
    >
      {name ? (
        <track kind="descriptions" srcLang="en" label="Description" src={descriptionTrack(name)} />
      ) : null}
    </video>
  );
  const button = <PauseButton paused={!playing} label={name} onToggle={toggle} />;

  if (fill) {
    return (
      <>
        {video}
        {button}
      </>
    );
  }

  return (
    <div className="relative">
      {video}
      {button}
    </div>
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
