import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import {
  INDUSTRIES,
  INTRO_POINTS,
  MILESTONES,
  PROCESS,
  TECH,
  TRUSTED_COMPANIES,
  WHY,
} from "./data";
import { Eyebrow, Headline, MagneticLink } from "./primitives";

export function Intro() {
  return (
    <section id="intro" className="relative overflow-hidden bg-background py-28 md:py-40">
      <div
        aria-hidden
        data-parallax="30"
        className="pointer-events-none absolute -right-[10%] top-0 size-[60vmin] rounded-full bg-primary/20 blur-[130px]"
      />
      <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
        <Eyebrow>Introduction</Eyebrow>
        <Headline
          lines={["Software your", "business can", "run on."]}
          className="text-metal mt-10 text-[clamp(1.75rem,6.4vw,7.2rem)]"
        />
        <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-12">
          <div data-rule className="h-px bg-border lg:col-span-12" />
          <div data-reveal className="lg:col-span-7 lg:col-start-6">
            <p className="text-xl leading-snug text-silver md:text-3xl">
              OZE Technologies is a software studio in Islamabad. We build custom systems, industry
              products, AI chatbots, and automation for teams that need software to handle daily
              work.
            </p>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
              That includes gold laboratories, jewellery businesses, restaurants, and marriage
              halls, as well as companies that need a website, mobile app, or internal system built
              around their own process.
            </p>
          </div>
        </div>
        <div data-stagger className="mt-14 grid gap-4 md:grid-cols-3">
          {INTRO_POINTS.map((point) => (
            <div key={point.title} className="rounded-3xl panel p-6 md:p-8">
              <h3 className="font-display text-xl font-bold [font-stretch:115%]">{point.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{point.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TrustedCompanies() {
  return (
    <section className="relative border-t border-border bg-surface py-16 md:py-36">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <Eyebrow>Trusted companies</Eyebrow>
        <Headline
          lines={["Businesses already", "running on our software."]}
          className="text-metal mt-6 text-[2.1rem] sm:mt-8 sm:text-[clamp(1.7rem,5.4vw,5.6rem)]"
        />
        <p data-reveal className="mt-8 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Laboratories, jewellers, and marriage halls use OZE software for daily testing, retail,
          and hall booking.
        </p>
        <ul data-stagger className="mt-8 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-4 lg:grid-cols-5">
          {TRUSTED_COMPANIES.map((company) => (
            <li key={company.name} className="rounded-3xl panel p-4 sm:p-6">
              <p className="font-display text-base font-bold leading-tight [font-stretch:115%] sm:text-xl">
                {company.name}
              </p>
              <p className="eyebrow mt-3 sm:mt-4">{company.sector}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const CORE = { x: 50, y: 52 };

export function Tech() {
  const [active, setActive] = useState<string | null>(null);
  return (
    <section
      id="solutions"
      className="relative overflow-hidden border-t border-border bg-background py-16 md:py-40"
    >
      <div
        aria-hidden
        className="absolute inset-0 grid-lines [mask-image:radial-gradient(ellipse_at_center,#000,transparent_72%)]"
      />
      <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="flex flex-col items-start gap-8 lg:items-center lg:text-center">
          <Eyebrow>Technology ecosystem</Eyebrow>
          <Headline
            lines={["One connected", "engineering stack."]}
            className="text-metal text-[clamp(1.7rem,6vw,6rem)]"
          />
        </div>

        {/* Desktop: clusters orbit the core, joined by live connections */}
        <div data-reveal className="relative mx-auto mt-20 hidden aspect-[16/9] max-w-6xl lg:block">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            aria-hidden
          >
            {TECH.map((c) => (
              <line
                key={c.name}
                x1={CORE.x}
                y1={CORE.y}
                x2={c.x}
                y2={c.y}
                vectorEffect="non-scaling-stroke"
                strokeDasharray="4 6"
                strokeWidth={active === c.name ? 2 : 1}
                className={cn(
                  "transition-colors duration-300 [animation:dash-flow_1.6s_linear_infinite]",
                  active === c.name ? "stroke-primary-glow" : "stroke-foreground/20",
                )}
              />
            ))}
          </svg>
          <div
            style={{ left: `${CORE.x}%`, top: `${CORE.y}%` }}
            className="absolute grid size-44 -translate-x-1/2 -translate-y-1/2 place-items-center"
          >
            <span className="absolute inset-0 rounded-full border border-primary/40 [animation:spin_14s_linear_infinite] [border-style:dashed]" />
            <span className="absolute inset-5 rounded-full border border-border" />
            <span className="absolute inset-9 rounded-full bg-linear-to-br from-primary to-primary-glow opacity-90 blur-[2px]" />
            <span className="absolute inset-0 rounded-full bg-primary/30 blur-3xl" />
            <span className="relative text-center font-display text-sm font-extrabold uppercase leading-tight [font-stretch:120%]">
              OZE
              <br />
              Core
            </span>
          </div>
          {TECH.map((c) => (
            <div
              key={c.name}
              style={{ left: `${c.x}%`, top: `${c.y}%` }}
              onPointerEnter={() => setActive(c.name)}
              onPointerLeave={() => setActive(null)}
              data-cursor
              className={cn(
                "absolute w-60 -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-card/90 p-4 backdrop-blur-sm transition-all duration-300",
                active === c.name ? "scale-105 border-primary shadow-glow" : "border-border",
                active && active !== c.name && "opacity-50",
              )}
            >
              <p className="eyebrow mb-3 flex items-center gap-2 text-foreground">
                <i className="size-1.5 rounded-full bg-primary-glow" />
                {c.name}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {c.items.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-border bg-background/60 px-2.5 py-1 text-xs text-silver"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Smaller screens: the same clusters as a connected column */}
        <div
          data-stagger
          className="relative mt-14 grid gap-3 border-l border-dashed border-primary/50 pl-5 sm:grid-cols-2 lg:hidden"
        >
          {TECH.map((c) => (
            <div key={c.name} className="relative rounded-2xl border border-border bg-card p-4">
              <i className="absolute -left-[1.6rem] top-6 size-2 rounded-full bg-primary-glow sm:hidden" />
              <p className="eyebrow mb-3 text-foreground">{c.name}</p>
              <div className="flex flex-wrap gap-1.5">
                {c.items.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-border bg-background/60 px-2.5 py-1 text-xs text-silver"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Industries() {
  const [index, setIndex] = useState(0);
  const current = INDUSTRIES[index] ?? INDUSTRIES[0];
  if (!current) return null;
  const Icon = current.icon;
  return (
    <section className="relative border-t border-border bg-surface py-16 md:py-40">
      <div className="mx-auto grid max-w-[1600px] gap-8 px-5 md:gap-12 md:px-10 2xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] 2xl:gap-20">
        <div className="2xl:sticky 2xl:top-32 2xl:self-start">
          <Eyebrow>Industries</Eyebrow>
          <Headline
            lines={["Built for", "your sector."]}
            className="text-metal mt-8 text-[clamp(1.6rem,3.1vw,3.6rem)]"
          />
          <div data-reveal className="mt-10 rounded-3xl panel p-6 md:p-8" aria-live="polite">
            <div className="flex items-center justify-between">
              <span className="grid size-14 place-items-center rounded-2xl bg-linear-to-br from-primary to-primary-glow text-primary-foreground">
                <Icon key={current.name} className="size-6 animate-in zoom-in-50 duration-300" />
              </span>
              <span className="eyebrow">
                {String(index + 1).padStart(2, "0")} / {INDUSTRIES.length}
              </span>
            </div>
            <div
              key={current.name}
              className="animate-in fade-in slide-in-from-bottom-2 duration-500"
            >
              <h3 className="font-display mt-8 text-2xl font-bold [font-stretch:115%]">
                {current.name}
              </h3>
              <p className="mt-3 text-muted-foreground">{current.text}</p>
            </div>
          </div>
        </div>
        <ul data-stagger className="flex flex-col">
          {INDUSTRIES.map((ind, i) => (
            <li key={ind.name}>
              <button
                type="button"
                onPointerEnter={(e) => e.pointerType === "mouse" && setIndex(i)}
                onFocus={() => setIndex(i)}
                onClick={() => setIndex(i)}
                aria-pressed={i === index}
                className="group flex w-full items-baseline gap-5 border-b border-border py-3 text-left md:py-4"
              >
                <span
                  className={cn("eyebrow transition-colors", i === index && "text-primary-glow")}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={cn(
                    "font-display-x text-[clamp(1.5rem,3.7vw,3.8rem)] transition-all duration-500",
                    i === index ? "translate-x-3 text-foreground" : "text-foreground/25",
                  )}
                >
                  {ind.name}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Process() {
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(-1);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      setStep(PROCESS.length - 1);
      return;
    }
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 75%",
      end: "bottom 60%",
      scrub: true,
      onUpdate: (self) => {
        el.style.setProperty("--p", String(self.progress));
        setStep(Math.floor(self.progress * PROCESS.length - 0.001));
      },
    });
    return () => st.kill();
  }, []);

  return (
    <section className="relative border-t border-border bg-background py-16 md:py-40">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <Eyebrow>Development process</Eyebrow>
        <Headline
          lines={["Six steps.", "No guesswork."]}
          className="text-metal mt-8 text-[clamp(1.9rem,7vw,7.5rem)]"
        />
        <div ref={root} className="relative mt-16 md:mt-24">
          <div className="absolute bottom-0 left-[0.6rem] top-0 w-px bg-border lg:bottom-auto lg:left-0 lg:right-0 lg:top-[0.6rem] lg:h-px lg:w-auto">
            <span className="block h-full w-full origin-top bg-linear-to-b from-primary to-primary-glow [transform:scaleY(var(--p,0))] lg:origin-left lg:bg-linear-to-r lg:[transform:scaleX(var(--p,0))]" />
          </div>
          <ol className="grid gap-10 lg:grid-cols-6 lg:gap-6">
            {PROCESS.map((p, i) => {
              const on = i <= step;
              return (
                <li key={p.n} className="relative pl-10 lg:pl-0 lg:pt-12">
                  <span
                    className={cn(
                      "absolute left-0 top-1 grid size-5 place-items-center rounded-full border bg-background transition-all duration-500 lg:top-0",
                      on ? "border-primary-glow shadow-glow" : "border-border",
                    )}
                  >
                    <i
                      className={cn(
                        "size-2 rounded-full transition-all duration-500",
                        on ? "scale-100 bg-primary-glow" : "scale-0 bg-foreground",
                      )}
                    />
                  </span>
                  <div
                    className={cn(
                      "transition-all duration-700",
                      on ? "opacity-100" : "translate-y-3 opacity-30",
                    )}
                  >
                    <span className="font-mono text-sm text-primary-glow">{p.n}</span>
                    <h3 className="font-display-x mt-2 text-2xl lg:text-xl 2xl:text-2xl">
                      {p.title}
                    </h3>
                    <p className="mt-3 text-sm text-muted-foreground">{p.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Why() {
  return (
    <section
      id="about"
      className="relative overflow-hidden border-t border-border bg-surface py-16 md:py-40"
    >
      <div
        aria-hidden
        data-parallax="20"
        className="pointer-events-none absolute -left-[10%] top-1/3 size-[50vmin] rounded-full bg-primary/15 blur-[130px]"
      />
      <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
        <div>
          <Eyebrow>Why OZE Technologies</Eyebrow>
          <div className="mt-8 flex flex-col items-start gap-8 2xl:flex-row 2xl:items-end 2xl:justify-between 2xl:gap-12">
            <Headline
              lines={["A partner,", "not a vendor."]}
              className="text-metal max-w-full text-[clamp(1.9rem,6.4vw,6.6rem)]"
            />
            <div data-reveal className="shrink-0 2xl:mb-2">
              <MagneticLink to="/contact" variant="ghost">
                Start a conversation
              </MagneticLink>
            </div>
          </div>
        </div>
        <div
          data-stagger
          className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-2 md:mt-20 lg:grid-cols-4"
        >
          {WHY.map((w, i) => (
            <div
              key={w.title}
              className={cn(
                "group relative bg-surface p-6 transition-colors duration-500 hover:bg-card md:p-8",
                i === 0 &&
                  "sm:col-span-2 lg:row-span-2 lg:flex lg:flex-col lg:justify-between lg:bg-linear-to-br lg:from-primary/25 lg:to-surface",
              )}
            >
              <span className="font-mono text-sm text-primary-glow">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3
                  className={cn(
                    "font-display mt-10 font-bold leading-tight [font-stretch:115%]",
                    i === 0 ? "text-3xl md:text-5xl" : "text-xl",
                  )}
                >
                  {w.title}
                </h3>
                <p
                  className={cn(
                    "mt-3 text-muted-foreground",
                    i === 0 ? "max-w-md text-base" : "text-sm",
                  )}
                >
                  {w.text}
                </p>
              </div>
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-linear-to-r from-primary to-primary-glow transition-transform duration-700 group-hover:scale-x-100"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function GrowthTimeline({ tone = "surface" }: { tone?: "surface" | "background" }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const nodeBg = tone === "background" ? "bg-background" : "bg-surface";

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      setActive(MILESTONES.length - 1);
      return;
    }
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 72%",
      end: "bottom 58%",
      scrub: true,
      onUpdate: (self) => {
        el.style.setProperty("--p", String(self.progress));
        setActive(
          Math.min(
            MILESTONES.length - 1,
            Math.max(0, Math.floor(self.progress * MILESTONES.length)),
          ),
        );
      },
    });
    return () => st.kill();
  }, []);

  return (
    <section
      id="growth"
      className={cn(
        "relative overflow-hidden border-b border-border py-16 md:py-28",
        tone === "background" ? "bg-background" : "bg-surface",
      )}
    >
      <div
        aria-hidden
        data-parallax="18"
        className="pointer-events-none absolute -right-[12%] top-24 size-[46vmin] rounded-full bg-primary/15 blur-[130px]"
      />
      <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
        <Eyebrow>Our growth</Eyebrow>
        <Headline
          lines={["From 2018", "to today."]}
          className="text-metal mt-6 text-[clamp(1.8rem,5vw,4.4rem)]"
        />
        <p
          data-reveal
          className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg"
        >
          A studio timeline from the first engineering desk in 2018 through the products, support,
          and AI work OZE ships now.
        </p>

        <div ref={root} className="relative mt-14 md:mt-20">
          <div
            aria-hidden
            className="absolute bottom-3 left-[1.15rem] top-3 w-px bg-border md:left-1/2 md:-translate-x-1/2"
          >
            <span className="block h-full w-full origin-top bg-linear-to-b from-primary to-primary-glow [transform:scaleY(var(--p,0))]" />
          </div>

          <ol className="grid gap-8 md:gap-12">
            {MILESTONES.map((item, i) => {
              const on = i <= active;
              const left = i % 2 === 0;
              return (
                <li
                  key={item.year}
                  className="relative grid items-center md:grid-cols-[1fr_4.5rem_1fr] md:gap-8"
                >
                  <span
                    className={cn(
                      "absolute left-0 top-7 z-10 grid size-9 place-items-center rounded-full border transition-all duration-500 md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2",
                      nodeBg,
                      on ? "border-primary-glow shadow-glow" : "border-border",
                    )}
                  >
                    <i
                      className={cn(
                        "size-2.5 rounded-full transition-all duration-500",
                        on ? "scale-100 bg-primary-glow" : "scale-0 bg-foreground",
                      )}
                    />
                  </span>

                  <article
                    className={cn(
                      "ml-14 rounded-3xl panel p-6 transition-all duration-700 md:ml-0 md:p-8",
                      left ? "md:col-start-1" : "md:col-start-3",
                      on ? "translate-y-0 opacity-100" : "translate-y-4 opacity-35",
                    )}
                  >
                    <p className="font-display-x text-4xl text-metal md:text-5xl">{item.year}</p>
                    <h3 className="font-display mt-4 text-2xl font-bold [font-stretch:115%]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                      {item.desc}
                    </p>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
