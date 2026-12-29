import { Link } from "@tanstack/react-router";
import { PORTFOLIO_PROJECTS } from "./data";
import { Eyebrow, Headline, Tilt } from "./primitives";

export function WorkSection({ compact = false }: { compact?: boolean }) {
  const projects = compact ? PORTFOLIO_PROJECTS.slice(0, 4) : PORTFOLIO_PROJECTS;
  return (
    <section className="relative border-t border-border bg-surface py-24 md:py-40">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div>
          <Eyebrow>Selected work</Eyebrow>
          <Headline
            lines={["Interfaces,", "platforms, apps."]}
            className="text-metal mt-8 text-[clamp(1.9rem,6.4vw,6.5rem)]"
          />
          <p data-reveal className="mt-8 max-w-xl text-base leading-relaxed text-muted-foreground">
            Selected web, commerce, and application work from the studio, shown alongside the
            industry products we ship.
          </p>
        </div>
        <div data-stagger className="mt-14 grid gap-5 md:mt-20 md:grid-cols-2">
          {projects.map((project) => (
            <Tilt key={project.title} className="overflow-hidden rounded-3xl panel">
              <img
                src={project.image}
                alt={project.title}
                className="h-56 w-full object-cover md:h-72"
                loading="lazy"
              />
              <div className="p-6 md:p-8">
                <p className="eyebrow">{project.tag}</p>
                <h3 className="font-display mt-3 text-2xl font-bold [font-stretch:115%]">
                  {project.title}
                </h3>
                <p className="mt-3 text-sm text-muted-foreground">{project.desc}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-border px-3 py-1 font-mono text-[0.65rem] text-silver"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Tilt>
          ))}
        </div>
        {compact ? (
          <div data-reveal className="mt-10">
            <Link to="/portfolio" className="eyebrow text-foreground">
              See all work →
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
