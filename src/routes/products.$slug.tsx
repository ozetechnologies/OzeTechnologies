import { createFileRoute, notFound } from "@tanstack/react-router";
import { getProduct, pageHead } from "@/components/site/data";
import { PageHero } from "@/components/site/page-hero";
import { Eyebrow, Headline, MagneticLink, Tilt } from "@/components/site/primitives";

export const Route = createFileRoute("/products/$slug")({
  loader: ({ params }) => {
    const product = getProduct(params.slug);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) =>
    pageHead(
      `${loaderData?.name ?? "Solution"} — OZE Technologies`,
      loaderData?.summary ?? "Industry software from OZE Technologies.",
    ),
  component: ProductPage,
});

function ProductPage() {
  const product = Route.useLoaderData();

  return (
    <main>
      <PageHero eyebrow={product.eyebrow} lines={[product.name]} text={product.summary}>
        <div data-reveal className="mt-10 flex flex-wrap gap-3">
          <MagneticLink to="/contact">Request a demo</MagneticLink>
          <MagneticLink to="/products" variant="ghost">
            Back to solutions
          </MagneticLink>
        </div>
      </PageHero>

      <section className="relative border-b border-border bg-background py-20 md:py-28">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <Eyebrow>Capabilities</Eyebrow>
          <Headline
            lines={["Built for", "daily operations."]}
            className="text-metal mt-8 text-[clamp(1.9rem,5vw,4.8rem)]"
          />
          <div data-stagger className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {product.features.map((feature) => (
              <Tilt key={feature.title} className="rounded-3xl panel p-6 md:p-8">
                <h2 className="font-display text-xl font-bold [font-stretch:115%]">
                  {feature.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{feature.desc}</p>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      <section className="relative bg-surface py-20 md:py-28">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <Eyebrow>Workflow</Eyebrow>
          <Headline
            lines={["A clear", "daily flow."]}
            className="text-metal mt-8 text-[clamp(1.9rem,5vw,4.8rem)]"
          />
          <ol data-stagger className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {product.workflow.map((item, i) => (
              <li key={item.step} className="rounded-3xl panel p-6">
                <span className="font-mono text-sm text-primary-glow">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="font-display mt-4 text-xl font-bold [font-stretch:115%]">
                  {item.step}
                </h2>
                <p className="mt-3 text-sm text-muted-foreground">{item.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
