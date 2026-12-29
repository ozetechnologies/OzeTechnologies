import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PRODUCTS } from "./data";
import { Eyebrow, Headline, Tilt } from "./primitives";

export function Showcase() {
  const stage = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const featured = PRODUCTS[0];
  const rest = PRODUCTS.slice(1);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        stage.current,
        { rotateX: 28, scale: 0.86, y: 80, opacity: 0.4 },
        {
          rotateX: 0,
          scale: 1,
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: { trigger: stage.current, start: "top 95%", end: "top 30%", scrub: 0.6 },
        },
      );
    });
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const el = track.current;
      if (!el) return;
      const distance = () => Math.max(el.scrollWidth - window.innerWidth, 0);
      gsap.to(el, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: pin.current,
          pin: true,
          scrub: 0.6,
          start: "top top",
          end: () => `+=${distance()}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (fill.current) fill.current.style.transform = `scaleX(${self.progress})`;
          },
        },
      });
    });
    return () => mm.revert();
  }, []);

  if (!featured) return null;

  return (
    <section id="work" className="relative border-t border-border bg-surface">
      <div className="mx-auto max-w-[1600px] px-5 pt-16 md:px-10 md:pt-40">
        <Eyebrow>What we build</Eyebrow>
        <div className="mt-8">
          <Headline
            lines={["From ideas to", "digital reality."]}
            className="text-metal text-[clamp(1.7rem,5.8vw,6.5rem)]"
          />
          <p
            data-reveal
            className="mt-8 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg"
          >
            Screens from the industry products we build for gold laboratories, jewellery shops,
            workshops, inventory teams, restaurants, and marriage halls.
          </p>
        </div>

        <div className="relative mt-16 [perspective:1600px] md:mt-24">
          <div
            aria-hidden
            className="absolute inset-x-[10%] top-1/4 -z-0 h-1/2 rounded-full bg-primary/30 blur-[120px]"
          />
          <div ref={stage} className="relative mx-auto max-w-6xl origin-bottom">
            <Tilt max={3} className="overflow-hidden rounded-xl">
              <Link to="/products/$slug" params={{ slug: featured.slug }} className="block">
                <img
                  src={featured.image}
                  alt={featured.imageAlt}
                  width={1280}
                  height={800}
                  className="aspect-[16/10] w-full bg-card object-contain object-center"
                />
              </Link>
            </Tilt>
          </div>
          <div
            data-reveal
            className="mx-auto mt-8 flex max-w-6xl flex-wrap items-baseline justify-between gap-3 border-t border-border pt-5 md:mt-10"
          >
            <h3 className="font-display text-xl font-bold [font-stretch:115%] md:text-2xl">
              {featured.name}
            </h3>
            <p className="eyebrow">{featured.eyebrow}</p>
          </div>
        </div>
      </div>

      <div ref={pin} className="overflow-hidden lg:flex lg:h-screen lg:flex-col lg:justify-center">
        <div className="no-scrollbar overflow-x-auto py-16 lg:overflow-visible lg:py-0">
          <div ref={track} className="flex w-max snap-x gap-5 px-5 md:gap-8 md:px-10 lg:snap-none">
            <div className="hidden w-[26vw] shrink-0 flex-col justify-center lg:flex">
              <p className="eyebrow">Five more products</p>
              <p className="mt-4 font-display text-4xl font-bold leading-none [font-stretch:115%]">
                Keep scrolling <span className="text-accent-gradient">→</span>
              </p>
            </div>
            {rest.map((product, i) => (
              <article
                key={product.slug}
                className="w-[84vw] shrink-0 snap-center sm:w-[520px] lg:w-[620px]"
              >
                <Tilt max={5} className="overflow-hidden rounded-2xl panel">
                  <Link to="/products/$slug" params={{ slug: product.slug }} className="block">
                    <img
                      src={product.image}
                      alt={product.imageAlt}
                      width={1280}
                      height={800}
                      loading="lazy"
                      className="aspect-[16/10] w-full bg-card object-contain object-center"
                    />
                  </Link>
                </Tilt>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-bold [font-stretch:115%] md:text-xl">
                      {product.name}
                    </h3>
                    <p className="mt-1.5 text-base leading-relaxed text-muted-foreground">
                      {product.summary}
                    </p>
                  </div>
                  <span className="eyebrow shrink-0">0{i + 2}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="mx-5 mb-10 hidden h-px bg-border md:mx-10 lg:mt-12 lg:block">
          <span
            ref={fill}
            className="block h-full origin-left scale-x-0 bg-linear-to-r from-primary to-primary-glow"
          />
        </div>
      </div>
    </section>
  );
}
