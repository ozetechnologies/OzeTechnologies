export const ctaClass = {
  primary:
    "group inline-flex items-center gap-3 rounded-full bg-foreground py-1.5 pl-6 pr-1.5 font-mono text-[0.7rem] font-medium uppercase tracking-[0.18em] text-background transition-shadow duration-500 hover:shadow-glow focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
  ghost:
    "group border-beam inline-flex items-center gap-3 rounded-full border border-border bg-surface/50 py-1.5 pl-6 pr-1.5 font-mono text-[0.7rem] font-medium uppercase tracking-[0.18em] text-foreground backdrop-blur-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
} as const;

export const ctaArrowClass = {
  primary:
    "grid size-9 shrink-0 place-items-center rounded-full bg-background text-foreground transition-transform duration-500 group-hover:rotate-45",
  ghost:
    "grid size-9 shrink-0 place-items-center rounded-full bg-foreground/10 text-foreground transition-transform duration-500 group-hover:rotate-45",
} as const;
