import { Link, useRouterState } from "@tanstack/react-router";
import ArrowUpRight from "lucide-react/dist/esm/icons/arrow-up-right";
import { scrollToTop } from "@/lib/scroll";
import { COMPANY, FEATURED_SERVICES, FOOTER_LINKS, MORE_SERVICES, NAV } from "./data";
import { Logo } from "./primitives";

export function Footer() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const services = [...FEATURED_SERVICES.map((s) => s.title), ...MORE_SERVICES.map((s) => s.title)];
  const linkClass = "text-sm text-muted-foreground transition-colors hover:text-foreground";
  const goHome = (event: { preventDefault: () => void }) => {
    if (pathname !== "/") return;
    event.preventDefault();
    if (window.location.hash) window.history.replaceState(null, "", "/");
    scrollToTop();
  };
  return (
    <footer className="relative overflow-hidden border-t border-border bg-background">
      <div className="mx-auto max-w-[1600px] px-5 pt-16 md:px-10 md:pt-24">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.6fr)_minmax(0,0.7fr)_minmax(0,1fr)]">
          <div>
            <Link to="/" aria-label="OZE Technologies home" onClick={goHome}>
              <Logo />
            </Link>
            <p className="mt-5 max-w-xs text-sm text-muted-foreground">
              Custom software, industry products, AI chatbots, and automation for businesses that
              need reliable daily systems.
            </p>
            <p className="mt-5 text-sm text-muted-foreground">{COMPANY.address}</p>
            <p className="mt-1 text-sm text-muted-foreground">{COMPANY.hours}</p>
          </div>
          <div>
            <p className="eyebrow mb-5">Services</p>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {services.map((s) => (
                <li key={s}>
                  <Link to="/services" className={linkClass}>
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-5">Navigate</p>
            <ul className="grid gap-2.5">
              {NAV.map((n) => (
                <li key={n.id}>
                  <Link to={n.to} onClick={n.to === "/" ? goHome : undefined} className={linkClass}>
                    {n.label}
                  </Link>
                </li>
              ))}
              {FOOTER_LINKS.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className={linkClass}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-5">Contact</p>
            <a
              href={`mailto:${COMPANY.email}`}
              className="group inline-flex items-center gap-1.5 break-all text-sm text-foreground"
            >
              <span className="border-b border-primary pb-0.5">{COMPANY.email}</span>
              <ArrowUpRight className="size-3.5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <p className="mt-4">
              <a href={COMPANY.phoneHref} className={linkClass}>
                {COMPANY.phone}
              </a>
            </p>
            <p className="mt-2">
              <a href={COMPANY.whatsappHref} className={linkClass} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
            </p>
            <p className="mt-4">
              <a href={COMPANY.website} className={linkClass} target="_blank" rel="noreferrer">
                ozetechnologies.com
              </a>
            </p>
          </div>
        </div>
        <div className="mt-16 flex flex-col justify-between gap-3 border-t border-border py-6 sm:flex-row">
          <p className="eyebrow">
            © {new Date().getFullYear()} OZE Technologies. All rights reserved.
          </p>
          <Link to="/" onClick={goHome} className="eyebrow text-foreground">
            Back to top ↑
          </Link>
        </div>
      </div>
    </footer>
  );
}
