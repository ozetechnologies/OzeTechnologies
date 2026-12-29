import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FAQS, PAGE_META, SERVICE_DETAILS, pageHead } from "@/components/site/data";
import { PageHero } from "@/components/site/page-hero";
import { Eyebrow, Headline, MagneticLink, Tilt } from "@/components/site/primitives";
import { Process } from "@/components/site/sections";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/services")({
  head: () => pageHead(PAGE_META["/services"].title, PAGE_META["/services"].description),
  component: ServicesPage,
});

function ServicesPage() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <main>
      <PageHero
        eyebrow="Services"
        lines={["Engineering for", "products that last."]}
        text="Custom software, web and mobile apps, AI chatbots, AI automation, and the operational systems businesses use every day."
      />

      <section className="relative border-b border-border bg-background py-20 md:py-28">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div data-stagger className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {SERVICE_DETAILS.map((service, i) => (
              <Tilt key={service.id} className="flex h-full flex-col rounded-3xl panel p-6 md:p-8">
                <span className="eyebrow">{String(i + 1).padStart(2, "0")}</span>
                <h2 className="font-display mt-5 text-2xl font-bold [font-stretch:115%]">
                  {service.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
                  {service.desc}
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {service.capabilities.map((cap) => (
                    <span
                      key={cap}
                      className="rounded-full border border-border px-3 py-1 font-mono text-[0.65rem] text-silver"
                    >
                      {cap}
                    </span>
                  ))}
                </div>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      <Process />

      <section className="relative border-t border-border bg-surface py-20 md:py-28">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <Eyebrow>Questions</Eyebrow>
          <Headline
            lines={["Before we start."]}
            className="text-metal mt-8 text-[clamp(1.9rem,5vw,4.5rem)]"
          />
          <div className="mt-12 divide-y divide-border border-y border-border">
            {FAQS.map((faq, i) => {
              const open = openFaq === i;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : i)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left"
                  >
                    <span className="font-display text-xl font-bold [font-stretch:115%] md:text-2xl">
                      {faq.q}
                    </span>
                    <span className={cn("eyebrow", open && "text-primary-glow")}>
                      {open ? "Close" : "Open"}
                    </span>
                  </button>
                  {open ? <p className="max-w-3xl pb-6 text-muted-foreground">{faq.a}</p> : null}
                </div>
              );
            })}
          </div>
          <div className="mt-12">
            <MagneticLink to="/contact">Start a project</MagneticLink>
          </div>
        </div>
      </section>
    </main>
  );
}
