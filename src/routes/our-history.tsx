import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PAGE_META, pageHead } from "@/components/site/data";
import { PageHero } from "@/components/site/page-hero";
import { GrowthTimeline } from "@/components/site/sections";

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
            Along the way we learned that reliability matters more than speed alone — clients do not
            just want software delivered, they want it to still be running cleanly a year later.
            That is why every engagement includes support well past launch day.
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

      <GrowthTimeline tone="background" />
    </main>
  );
}
