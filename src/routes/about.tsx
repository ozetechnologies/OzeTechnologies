import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ABOUT_PILLARS,
  ABOUT_STATS,
  ABOUT_STORY,
  COMPANY,
  PAGE_META,
  PRODUCTS,
  TEAM,
  VALUES,
  pageHead,
} from "@/components/site/data";
import { PageHero } from "@/components/site/page-hero";
import { Eyebrow, Headline, MagneticLink, Tilt } from "@/components/site/primitives";
import { Process } from "@/components/site/sections";

export const Route = createFileRoute("/about")({
  head: () => pageHead(PAGE_META["/about"].title, PAGE_META["/about"].description),
  component: AboutPage,
});

function AboutPage() {
  return (
    <main>
      <PageHero
        eyebrow="About"
        lines={["Driven by craft.", "Engineered to hold."]}
        text="OZE Technologies is a software studio in I-8 Markaz, Islamabad. We build custom software, industry systems, AI chatbots, and automation, and we stay involved after launch."
      >
        <div data-reveal className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 md:grid-cols-4">
          {ABOUT_STATS.map((stat) => (
            <div key={stat.label} className="rounded-3xl panel px-4 py-5 md:px-6">
              <p className="font-display-x text-3xl md:text-4xl">{stat.value}</p>
              <p className="eyebrow mt-3">{stat.label}</p>
            </div>
          ))}
        </div>
        <div data-reveal className="mt-8 overflow-hidden rounded-3xl md:mt-12">
          <img
            src="/media/team-meeting.jpg"
            alt="Engineers reviewing software together"
            className="h-[16rem] w-full object-cover sm:h-[22rem] md:h-[28rem]"
          />
        </div>
      </PageHero>

      <section className="relative border-b border-border bg-background py-16 md:py-28">
        <div className="mx-auto grid max-w-[1600px] gap-10 px-5 md:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <Eyebrow>Who we are</Eyebrow>
            <Headline
              lines={["Software for", "daily operations."]}
              className="text-metal mt-6 text-[clamp(1.8rem,5vw,4.4rem)]"
            />
            <p
              data-reveal
              className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg"
            >
              OZE Technologies builds systems for gold laboratories, jewellery shops, workshops,
              restaurants, marriage halls, and growing companies. The work covers custom software,
              web and mobile apps, AI chatbots, and automation.
            </p>
            <p
              data-reveal
              className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg"
            >
              We design around the way a team already works. The goal is stable software that
              removes friction, instead of adding another process to manage.
            </p>
            <div data-reveal className="mt-8">
              <Link to="/products" className="eyebrow text-foreground">
                View industry solutions →
              </Link>
            </div>
          </div>
          <div data-stagger className="grid gap-4">
            {ABOUT_PILLARS.map((pillar) => (
              <Tilt key={pillar.title} className="rounded-3xl panel p-6 md:p-8">
                <h2 className="font-display text-2xl font-bold [font-stretch:115%]">
                  {pillar.title}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                  {pillar.text}
                </p>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      <section className="relative border-b border-border bg-surface py-16 md:py-28">
        <div className="mx-auto grid max-w-[1600px] gap-4 px-5 md:grid-cols-2 md:px-10">
          <Tilt className="rounded-3xl panel p-6 md:p-10">
            <Eyebrow>Our mission</Eyebrow>
            <h2 className="font-display-x mt-6 text-3xl md:text-4xl">{ABOUT_STORY.mission}</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
              {ABOUT_STORY.missionText}
            </p>
          </Tilt>
          <Tilt className="rounded-3xl panel p-6 md:p-10">
            <Eyebrow>Our vision</Eyebrow>
            <h2 className="font-display-x mt-6 text-3xl md:text-4xl">{ABOUT_STORY.vision}</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
              {ABOUT_STORY.visionText}
            </p>
          </Tilt>
        </div>
      </section>

      <section className="relative border-b border-border bg-background py-16 md:py-28">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <Eyebrow>How we operate</Eyebrow>
          <Headline
            lines={["Values that stay", "on the project."]}
            className="text-metal mt-6 text-[clamp(1.8rem,5vw,4.4rem)]"
          />
          <div data-stagger className="mt-10 grid gap-4 md:mt-14 md:grid-cols-2">
            {VALUES.map((value) => (
              <Tilt key={value.title} className="rounded-3xl panel p-6 md:p-8">
                <h3 className="font-display text-2xl font-bold [font-stretch:115%]">
                  {value.title}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">{value.desc}</p>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      <section className="relative border-b border-border bg-surface py-16 md:py-28">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <Eyebrow>Industry products</Eyebrow>
          <Headline
            lines={["Systems already", "in daily use."]}
            className="text-metal mt-6 text-[clamp(1.8rem,5vw,4.4rem)]"
          />
          <p
            data-reveal
            className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg"
          >
            These are the operational products we build for laboratories, jewellery businesses,
            workshops, inventory teams, restaurants, and marriage halls.
          </p>
          <div data-stagger className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {PRODUCTS.map((product) => (
              <Tilt key={product.slug} className="overflow-hidden rounded-3xl panel">
                <Link to="/products/$slug" params={{ slug: product.slug }} className="block">
                  <img
                    src={product.image}
                    alt={product.imageAlt}
                    width={1280}
                    height={800}
                    loading="lazy"
                    className="aspect-[16/10] w-full bg-card object-contain"
                  />
                  <div className="p-5 md:p-6">
                    <p className="eyebrow">{product.eyebrow}</p>
                    <h3 className="font-display mt-3 text-xl font-bold [font-stretch:115%]">
                      {product.name}
                    </h3>
                  </div>
                </Link>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      <section className="relative border-b border-border bg-background py-16 md:py-28">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <Eyebrow>Team</Eyebrow>
          <Headline
            lines={["The people", "behind the work."]}
            className="text-metal mt-6 text-[clamp(1.8rem,5vw,4.4rem)]"
          />
          <p
            data-reveal
            className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg"
          >
            A small team that stays hands-on with every project, from the first sprint through
            long-term support.
          </p>
          <div data-stagger className="mt-10 grid gap-4 md:grid-cols-2">
            {TEAM.map((member) => (
              <Tilt key={member.name} className="rounded-3xl panel p-6 md:p-8">
                <h3 className="font-display-x text-3xl">{member.name}</h3>
                <p className="eyebrow mt-3">{member.role}</p>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">{member.bio}</p>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      <Process />

      <section className="relative bg-surface py-16 md:py-28">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="rounded-3xl panel p-6 md:p-12">
            <Eyebrow>Studio</Eyebrow>
            <h2 className="font-display-x mt-6 text-4xl md:text-5xl">
              Visit or write to the studio.
            </h2>
            <p className="mt-4 text-base text-muted-foreground md:text-lg">{COMPANY.address}</p>
            <p className="mt-2 text-base text-muted-foreground">{COMPANY.hours}</p>
            <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-base">
              <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
              <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>
              <a href={COMPANY.whatsappHref}>WhatsApp</a>
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <MagneticLink to="/contact">Start a project</MagneticLink>
              <Link to="/our-history" className="eyebrow text-foreground">
                Our history →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
