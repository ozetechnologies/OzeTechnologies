import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MILESTONES, PAGE_META, pageHead } from "@/components/site/data";
import { PageHero } from "@/components/site/page-hero";
import { Tilt } from "@/components/site/primitives";

export const Route = createFileRoute("/our-history")({
  head: () => pageHead(PAGE_META["/our-history"].title, PAGE_META["/our-history"].description),
  component: HistoryPage,
});

function HistoryPage() {
  const [expanded, setExpanded] = useState(false);

  return (
    <main>
      <PageHero
        eyebrow="Our story"
        lines={["Our History"]}
        text="Every project we have shipped started as a small, specific problem someone needed solved properly."
      >
        {expanded ? (
          <p className="mt-6 max-w-2xl text-muted-foreground">
            Along the way we learned that reliability matters more than speed alone — clients do not just want
            software delivered, they want it to still be running cleanly a year later. That is why every
            engagement includes support well past launch day.
          </p>
        ) : null}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="eyebrow mt-8 text-foreground"
        >
          {expanded ? "Read less" : "Read more"}
        </button>
      </PageHero>

      <section className="relative bg-background py-20 md:py-28">
        <div className="mx-auto grid max-w-[1600px] gap-4 px-5 md:px-10">
          {MILESTONES.map((item) => (
            <Tilt key={item.year} className="rounded-3xl panel p-6 md:p-10">
              <p className="eyebrow">{item.year}</p>
              <h2 className="font-display-x mt-4 text-3xl md:text-5xl">{item.title}</h2>
              <p className="mt-4 max-w-3xl text-muted-foreground">{item.desc}</p>
            </Tilt>
          ))}
        </div>
      </section>
    </main>
  );
}
