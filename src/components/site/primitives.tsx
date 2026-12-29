import { useRef, type PointerEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import gsap from "gsap";
import ArrowUpRight from "lucide-react/dist/esm/icons/arrow-up-right";
import { cn } from "@/lib/utils";
import { scrollToId } from "@/lib/scroll";
import { ctaArrowClass, ctaClass } from "./cta";

/** Headline split into masked lines; SiteMotion slides each line up when it scrolls into view. */
export function Headline({
  lines,
  as: Tag = "h2",
  className,
}: {
  lines: string[];
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  return (
    <Tag data-lines className={cn("font-display-x", className)}>
      {lines.map((line) => (
        <span key={line} className="line-mask">
          <span data-line className="block">
            {line}{" "}
          </span>
        </span>
      ))}
    </Tag>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("eyebrow flex items-center gap-3", className)}>
      <span className="h-px w-8 bg-primary" />
      {children}
    </p>
  );
}

/** Pill link that navigates to a route, or scrolls to a homepage section, and leans toward the pointer. */
export function MagneticLink({
  to,
  children,
  variant = "primary",
  className,
  onNavigate,
}: {
  to: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
  onNavigate?: () => void;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const move = (e: PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (e.pointerType !== "mouse" || !el) return;
    const r = el.getBoundingClientRect();
    gsap.to(el, {
      x: (e.clientX - r.left - r.width / 2) * 0.25,
      y: (e.clientY - r.top - r.height / 2) * 0.35,
      duration: 0.4,
      ease: "power3.out",
    });
  };
  const leave = () => {
    if (ref.current)
      gsap.to(ref.current, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1,0.4)" });
  };
  const inner = (
    <>
      <span>{children}</span>
      <span className={ctaArrowClass[variant]}>
        <ArrowUpRight className="size-4" />
      </span>
    </>
  );
  if (to.startsWith("/")) {
    return (
      <Link
        ref={ref}
        to={to as "/"}
        onClick={() => onNavigate?.()}
        onPointerMove={move}
        onPointerLeave={leave}
        className={cn(ctaClass[variant], className)}
      >
        {inner}
      </Link>
    );
  }
  return (
    <a
      ref={ref}
      href={`#${to}`}
      onClick={(e) => {
        e.preventDefault();
        onNavigate?.();
        scrollToId(to);
      }}
      onPointerMove={move}
      onPointerLeave={leave}
      className={cn(ctaClass[variant], className)}
    >
      {inner}
    </a>
  );
}

/** Card that tilts in 3D toward the pointer with a moving spotlight. */
export function Tilt({
  children,
  className,
  max = 6,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (e.pointerType !== "mouse" || !el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${(px - 0.5) * 2 * max}deg`);
    el.style.setProperty("--rx", `${(0.5 - py) * 2 * max}deg`);
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
  };
  const leave = () => {
    ref.current?.style.setProperty("--rx", "0deg");
    ref.current?.style.setProperty("--ry", "0deg");
  };
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={cn("tilt", className)}>
      {children}
    </div>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 64 64" className="size-7" aria-hidden>
        <circle cx="32" cy="32" r="17" fill="none" stroke="currentColor" strokeWidth="5" />
        <ellipse
          cx="32"
          cy="32"
          rx="27"
          ry="8"
          fill="none"
          className="stroke-primary"
          strokeWidth="2.5"
          transform="rotate(-28 32 32)"
        />
        <circle cx="32" cy="32" r="4" className="fill-primary" />
      </svg>
      <span className="font-display text-lg font-extrabold tracking-tight [font-stretch:120%]">
        OZE
        <span className="ml-1.5 font-mono text-[0.6rem] font-normal uppercase tracking-[0.22em] text-muted-foreground">
          Technologies
        </span>
      </span>
    </span>
  );
}
