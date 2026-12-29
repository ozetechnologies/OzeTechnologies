import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  BLOG_CATEGORIES,
  COMPANY,
  LATEST_POSTS,
  PAGE_META,
  pageHead,
} from "@/components/site/data";
import { PageHero } from "@/components/site/page-hero";
import { ctaArrowClass, ctaClass } from "@/components/site/cta";
import { Eyebrow, Headline, Tilt } from "@/components/site/primitives";
import ArrowUpRight from "lucide-react/dist/esm/icons/arrow-up-right";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/blogs")({
  head: () => pageHead(PAGE_META["/blogs"].title, PAGE_META["/blogs"].description),
  component: BlogsPage,
});

function BlogsPage() {
  const [expanded, setExpanded] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");

  const subscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setStatus("Please enter your email address.");
      return;
    }
    window.location.href = `mailto:${COMPANY.email}?subject=${encodeURIComponent("Newsletter subscription")}&body=${encodeURIComponent(`Please subscribe ${email} to OZE Technologies updates.`)}`;
    setStatus("Your email app should open so you can send the subscription request.");
  };

  return (
    <main>
      <PageHero
        eyebrow="Insights"
        lines={["Notes from", "the studio."]}
        text="Ideas on product, design, and building software that remains useful after launch."
      />

      <section className="relative border-b border-border bg-background py-20 md:py-28">
        <div className="mx-auto grid max-w-[1600px] items-center gap-10 px-5 md:px-10 lg:grid-cols-2">
          <div>
            <Eyebrow>Featured article</Eyebrow>
            <h2 className="font-display-x mt-6 text-[clamp(2rem,4vw,3.6rem)]">
              The Future of Digital Innovation
            </h2>
            <p className="mt-5 text-muted-foreground">
              How businesses are leveraging next-gen cloud structures, robust automation patterns,
              and modular software designs to create deep operational impact and build lasting
              customer pipelines.
            </p>
            {expanded ? (
              <p className="mt-4 text-muted-foreground">
                This comprehensive guide explores how industry leaders reshape technical foundations
                for digital-first competitiveness. Discover the strategies powering long-term growth
                and innovation.
              </p>
            ) : null}
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="eyebrow mt-8 text-foreground"
            >
              {expanded ? "Read less" : "Read more"}
            </button>
          </div>
          <img
            src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=800"
            alt="Contemporary architecture representing digital infrastructure"
            className="h-80 w-full rounded-3xl object-cover"
          />
        </div>
      </section>

      <section className="relative border-b border-border bg-surface py-20 md:py-28">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <Eyebrow>Latest articles</Eyebrow>
          <Headline
            lines={["Fresh reads"]}
            className="text-metal mt-8 text-[clamp(1.9rem,5vw,4.5rem)]"
          />
          <div data-stagger className="mt-12 grid gap-5 md:grid-cols-3">
            {LATEST_POSTS.map((post) => (
              <article key={post.id} className="overflow-hidden rounded-3xl panel">
                <img src={post.img} alt={post.title} className="h-44 w-full object-cover" />
                <div className="p-6">
                  <p className="eyebrow">{post.category}</p>
                  <h3 className="font-display mt-3 text-xl font-bold [font-stretch:115%]">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {post.date} · {post.readTime}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative border-b border-border bg-background py-20 md:py-28">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div data-stagger className="grid gap-4 md:grid-cols-3">
            {BLOG_CATEGORIES.map((category) => (
              <Tilt key={category.name} className="rounded-3xl panel p-6">
                <h3 className="font-display text-xl font-bold [font-stretch:115%]">
                  {category.name}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{category.count}</p>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      <section className="relative bg-surface py-20 md:py-28">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="rounded-3xl panel p-8 md:p-12">
            <h2 className="font-display-x text-4xl">Stay inspired</h2>
            <p className="mt-4 max-w-xl text-muted-foreground">
              Subscribe by emailing the studio. There is no automated mailing list connected to this
              form.
            </p>
            <form onSubmit={subscribe} className="mt-8 flex flex-wrap gap-3">
              <label className="sr-only" htmlFor="blog-email">
                Email
              </label>
              <input
                id="blog-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="h-12 min-w-60 flex-1 rounded-xl border border-input bg-background/60 px-4 text-foreground"
              />
              <button type="submit" className={cn(ctaClass.primary)}>
                <span>Subscribe</span>
                <span className={ctaArrowClass.primary}>
                  <ArrowUpRight className="size-4" />
                </span>
              </button>
            </form>
            {status ? <p className="mt-4 text-sm text-muted-foreground">{status}</p> : null}
          </div>
        </div>
      </section>
    </main>
  );
}
