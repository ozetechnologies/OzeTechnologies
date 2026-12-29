import { Link } from "@tanstack/react-router";
import ArrowUpRight from "lucide-react/dist/esm/icons/arrow-up-right";
import { PRODUCTS } from "./data";
import { Eyebrow, Headline, Tilt } from "./primitives";

export function ProductsSection({ compact = false }: { compact?: boolean }) {
  return (
    <section className="relative border-t border-border bg-background py-16 md:py-40">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div>
          <Eyebrow>Industry solutions</Eyebrow>
          <Headline
            lines={["Software built", "for daily work."]}
            className="text-metal mt-6 text-[2.2rem] sm:mt-8 sm:text-[clamp(1.9rem,6.4vw,6.5rem)]"
          />
          <p data-reveal className="mt-8 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Ready systems for gold laboratories, jewellery retail, workshops, inventory,
            restaurants, and marriage hall booking — built for the people who use them every day.
          </p>
        </div>
        <div data-stagger className="mt-10 grid gap-4 md:mt-20 md:grid-cols-2">
          {PRODUCTS.map((product, i) => (
            <Tilt key={product.slug} className="group relative overflow-hidden rounded-3xl panel">
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 z-10 h-1 bg-linear-to-r from-primary to-primary-glow"
              />
              <Link to="/products/$slug" params={{ slug: product.slug }} className="block">
                <img
                  src={product.image}
                  alt={product.imageAlt}
                  width={1280}
                  height={800}
                  loading="lazy"
                  className="aspect-[16/10] w-full bg-card object-contain object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="p-6 md:p-8">
                  <span className="eyebrow">
                    {String(i + 1).padStart(2, "0")} — {product.eyebrow}
                  </span>
                  <h3 className="font-display-x mt-5 text-3xl md:text-4xl">{product.name}</h3>
                  <p className="mt-4 max-w-xl text-muted-foreground">{product.summary}</p>
                  <span className="mt-8 inline-flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-foreground">
                    <span className="border-b border-primary pb-0.5">View solution</span>
                    <ArrowUpRight className="size-3.5" />
                  </span>
                </div>
              </Link>
            </Tilt>
          ))}
        </div>
        {compact ? (
          <div data-reveal className="mt-10">
            <Link to="/products" className="eyebrow text-foreground">
              All solutions →
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
