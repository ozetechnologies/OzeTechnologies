import { createFileRoute, Link } from "@tanstack/react-router";
import { COMPANY, PAGE_META, TEAM, VALUES, WHY, pageHead } from "@/components/site/data";
import { PageHero } from "@/components/site/page-hero";
import { Eyebrow, Headline, MagneticLink, Tilt } from "@/components/site/primitives";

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
        text="We are a team of product engineers, designers, and cloud architects who build software with precision. We work directly with clients and stay involved after launch."
      >
        <div data-reveal className="mt-12 overflow-hidden rounded-3xl">
          <img
            src="/media/team-meeting.jpg"
            alt="OZE Technologies team working together"
            className="h-[22rem] w-full object-cover md:h-[28rem]"
          />
        </div>
      </PageHero>

      <section className="relative border-b border-border bg-background py-20 md:py-28">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div data-stagger className="grid gap-4 md:grid-cols-2">
            {VALUES.map((value) => (
              <Tilt key={value.title} className="rounded-3xl panel p-6 md:p-8">
                <h2 className="font-display text-2xl font-bold [font-stretch:115%]">{value.title}</h2>
                <p className="mt-3 text-muted-foreground">{value.desc}</p>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      <section className="relative border-b border-border bg-surface py-20 md:py-28">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <Eyebrow>Approach</Eyebrow>
          <Headline lines={["Why teams work", "with OZE."]} className="text-metal mt-8 text-[clamp(1.9rem,5vw,4.8rem)]" />
          <div data-stagger className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {WHY.map((item) => (
              <Tilt key={item.title} className="rounded-3xl panel p-6">
                <h3 className="font-display text-xl font-bold [font-stretch:115%]">{item.title}</h3>
                <p className="mt-3 text-sm text-muted-foreground">{item.text}</p>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      <section className="relative border-b border-border bg-background py-20 md:py-28">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <Eyebrow>Team</Eyebrow>
          <Headline lines={["The people", "behind the work."]} className="text-metal mt-8 text-[clamp(1.9rem,5vw,4.8rem)]" />
          <div data-stagger className="mt-14 grid gap-4 md:grid-cols-2">
            {TEAM.map((member) => (
              <Tilt key={member.name} className="rounded-3xl panel p-6 md:p-8">
                <h3 className="font-display-x text-3xl">{member.name}</h3>
                <p className="eyebrow mt-3">{member.role}</p>
                <p className="mt-4 text-muted-foreground">{member.bio}</p>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      <section className="relative bg-surface py-20 md:py-28">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="rounded-3xl panel p-8 md:p-12">
            <Eyebrow>Studio</Eyebrow>
            <h2 className="font-display-x mt-6 text-4xl md:text-5xl">Visit or write to the studio.</h2>
            <p className="mt-4 text-muted-foreground">{COMPANY.address}</p>
            <p className="mt-2">
              <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
              <span className="text-muted-foreground"> · </span>
              <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/our-history" className="eyebrow text-foreground">
                Our history →
              </Link>
              <MagneticLink to="/contact">Start a project</MagneticLink>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
