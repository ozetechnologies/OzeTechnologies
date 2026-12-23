import type { ReactNode } from "react";
import { Eyebrow, Headline } from "./primitives";

export function PageHero({
  eyebrow,
  lines,
  text,
  children,
}: {
  eyebrow: string;
  lines: string[];
  text?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-background pb-16 pt-36 md:pb-24 md:pt-44">
      <div
        aria-hidden
        className="absolute inset-0 grid-lines [mask-image:radial-gradient(ellipse_at_70%_20%,#000,transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-[8%] top-0 size-[50vmin] rounded-full bg-primary/20 blur-[130px]"
      />
      <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
        <Eyebrow>{eyebrow}</Eyebrow>
        <Headline as="h1" lines={lines} className="text-metal mt-8 text-[clamp(2.1rem,6.4vw,6.4rem)]" />
        {text ? (
          <p data-reveal className="mt-8 max-w-2xl text-lg leading-relaxed text-silver md:text-xl">
            {text}
          </p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
