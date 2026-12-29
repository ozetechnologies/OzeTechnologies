import { lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { scrollToId } from "@/lib/scroll";
import { MagneticLink } from "./primitives";

const loadHeroScene = () => import("./hero-scene");
if (typeof window !== "undefined") void loadHeroScene();
const HeroScene = lazy(loadHeroScene);

const delay = (s: number) => ({ animationDelay: `${s}s` });

export function Hero() {
  return (
    <section id="home" className="relative isolate flex min-h-svh flex-col overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 -z-20 grid-lines [mask-image:radial-gradient(ellipse_at_60%_40%,#000_10%,transparent_70%)]"
      />
      <div
        aria-hidden
        className="absolute left-1/2 top-[46%] -z-20 size-[78vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/30 blur-[120px] lg:left-[68%] lg:top-[38%] lg:size-[70vmin] lg:blur-[140px]"
      />
      <div
        aria-hidden
        className="hero-sculpture-fallback pointer-events-none absolute inset-0 -z-10"
      >
        <span className="hero-sculpture-ring hero-sculpture-ring-a" />
        <span className="hero-sculpture-ring hero-sculpture-ring-b" />
        <span className="hero-sculpture-ring hero-sculpture-ring-c" />
        <span className="hero-sculpture-core" />
      </div>
      <div className="absolute inset-0 -z-10">
        <ClientOnly fallback={null}>
          <Suspense fallback={null}>
            <HeroScene />
          </Suspense>
        </ClientOnly>
      </div>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-b from-background/80 via-background/45 to-background/75 lg:hidden"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-1/4 bg-linear-to-t from-background via-background/40 to-transparent lg:h-2/3 lg:via-background/70"
      />

      <div className="relative mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-5 pb-6 pt-24 md:px-10 md:pb-10 md:pt-32">
        <div className="flex flex-1 flex-col lg:justify-center lg:pb-4">
          <p className="eyebrow hero-fade mb-4 flex items-center gap-3 lg:mb-6" style={delay(0.2)}>
            <span className="size-1.5 rounded-full bg-primary-glow [animation:pulse-soft_2s_ease-in-out_infinite]" />
            Software engineering studio
          </p>
          <h1 className="font-display-x text-[clamp(1.95rem,9.4vw,2.4rem)] sm:text-[clamp(2.15rem,6.4vw,7rem)]">
            <span className="line-mask">
              <span className="hero-rise text-metal" style={delay(0.35)}>
                We engineer
              </span>
            </span>
            <span className="line-mask">
              <span className="hero-rise" style={delay(0.5)}>
                <span className="text-metal">What&rsquo;s </span>
                <span className="text-accent-gradient">next.</span>
              </span>
            </span>
          </h1>

          <div className="mt-5 grid gap-5 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-8 lg:items-end">
            <p
              className="hero-fade max-w-xl text-[0.95rem] leading-relaxed text-silver sm:text-base md:text-lg"
              style={delay(0.9)}
            >
              Custom software, industry products, AI chatbots, and automation for laboratories,
              jewellery businesses, restaurants, marriage halls, and growing companies.
            </p>
            <div
              className="hero-fade flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center"
              style={delay(1.05)}
            >
              <MagneticLink to="/contact" className="w-full justify-between sm:w-auto">
                Let&rsquo;s build something
              </MagneticLink>
              <MagneticLink
                to="/portfolio"
                variant="ghost"
                className="w-full justify-between sm:w-auto"
              >
                Explore our work
              </MagneticLink>
            </div>
          </div>
        </div>

        <div
          className="hero-fade mt-auto flex items-end justify-between gap-4 border-t border-border pt-4 lg:items-center lg:pt-5"
          style={delay(1.3)}
        >
          <span className="eyebrow max-w-[14rem] text-[0.62rem] leading-relaxed sm:max-w-none sm:text-[0.7rem]">
            Custom software · Web · Mobile · AI · SaaS
          </span>
          <a
            href="#services"
            className="eyebrow ml-auto flex items-center gap-3 text-foreground sm:ml-0"
            aria-label="Scroll to services"
            onClick={(e) => {
              e.preventDefault();
              scrollToId("services");
            }}
          >
            Scroll
            <span className="relative block h-9 w-px overflow-hidden bg-border">
              <span className="absolute inset-x-0 top-0 h-1/3 bg-primary-glow [animation:scroll-dot_1.8s_cubic-bezier(0.6,0,0.2,1)_infinite]" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
