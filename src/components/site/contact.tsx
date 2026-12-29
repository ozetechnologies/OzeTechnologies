import { useState, type FormEvent } from "react";
import ArrowUpRight from "lucide-react/dist/esm/icons/arrow-up-right";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { COMPANY, COUNTRIES, PROJECT_TYPES } from "./data";
import { ctaArrowClass, ctaClass } from "./cta";
import { Eyebrow, Headline } from "./primitives";

const fieldClass =
  "h-12 rounded-xl border-input bg-background/60 px-4 text-base text-foreground placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-ring md:text-base";

type InquiryValues = {
  fullName: string;
  emailAddress: string;
  phoneNumber: string;
  country: string;
  subject: string;
  message: string;
};

function validate(values: InquiryValues) {
  const errors: Record<string, string> = {};
  if (!values.fullName.trim()) errors["fullName"] = "Please enter your full name.";
  if (!values.emailAddress.trim()) errors["emailAddress"] = "Please enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.emailAddress)) {
    errors["emailAddress"] = "Please enter a valid email address.";
  }
  if (!values.phoneNumber.trim()) errors["phoneNumber"] = "Please enter your phone number.";
  if (!values.country) errors["country"] = "Please select your country.";
  if (!values.subject.trim()) errors["subject"] = "Please enter a subject.";
  if (!values.message.trim()) errors["message"] = "Please describe your project or question.";
  return errors;
}

export function Contact({
  headingAs = "h2",
  showDetails = false,
}: {
  headingAs?: "h1" | "h2";
  showDetails?: boolean;
}) {
  const [projectType, setProjectType] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "");
    const values: InquiryValues = {
      fullName: text("fullName"),
      emailAddress: text("emailAddress"),
      phoneNumber: text("phoneNumber"),
      country: text("country"),
      subject: text("subject") || projectType,
      message: text("message"),
    };
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus("Please complete the highlighted fields.");
      return;
    }

    const mailSubject = values.subject.trim() !== "" ? values.subject : "New Consultancy Inquiry";
    const mailBody =
      `Name: ${values.fullName}\n` +
      `Email: ${values.emailAddress}\n` +
      `Phone: ${values.phoneNumber}\n` +
      `Country: ${values.country}\n` +
      `Project type: ${projectType || "-"}\n\n` +
      `Message:\n${values.message}`;
    window.location.href = `mailto:${COMPANY.email}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;
    setStatus("Your email app should open with this inquiry ready to send.");
  };

  const err = (key: string) => {
    const message = errors[key];
    return message ? (
      <p role="alert" className="mt-1.5 text-sm text-destructive">
        {message}
      </p>
    ) : null;
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden border-t border-border bg-background py-16 md:py-40"
    >
      <div
        aria-hidden
        className="absolute inset-0 grid-lines [mask-image:radial-gradient(ellipse_at_20%_30%,#000,transparent_65%)]"
      />
      <div
        aria-hidden
        data-parallax="18"
        className="pointer-events-none absolute -right-[10%] bottom-0 size-[70vmin] rounded-full bg-primary/25 blur-[150px]"
      />
      <div className="relative mx-auto grid max-w-[1600px] gap-14 px-5 md:px-10 2xl:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] 2xl:gap-20">
        <div>
          <Eyebrow>Start a project</Eyebrow>
          <Headline
            as={headingAs}
            lines={["Have an idea?", "Let’s", "engineer it."]}
            className="text-metal mt-8 text-[clamp(2rem,4.2vw,4.8rem)]"
          />
          <p data-reveal className="mt-8 max-w-lg text-lg text-silver md:text-xl">
            Tell us what you&rsquo;re planning. We&rsquo;ll help turn your vision into a powerful
            digital solution.
          </p>
          <div data-reveal className="mt-10">
            <p className="eyebrow mb-2">Or email us directly</p>
            <a
              href={`mailto:${COMPANY.email}`}
              className="group inline-flex items-center gap-2 break-all font-display text-xl font-bold [font-stretch:115%] md:text-3xl"
            >
              <span className="border-b border-primary pb-1">{COMPANY.email}</span>
              <ArrowUpRight className="size-5 shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
            </a>
          </div>
          {showDetails ? (
            <div data-reveal className="mt-10 grid gap-4 text-sm text-muted-foreground">
              <p>
                <span className="eyebrow mb-1 block">Phone</span>
                <a href={COMPANY.phoneHref} className="text-foreground">
                  {COMPANY.phone}
                </a>
              </p>
              <p>
                <span className="eyebrow mb-1 block">WhatsApp</span>
                <a
                  href={COMPANY.whatsappHref}
                  className="text-foreground"
                  target="_blank"
                  rel="noreferrer"
                >
                  Message the studio
                </a>
              </p>
              <p>
                <span className="eyebrow mb-1 block">Visit</span>
                {COMPANY.address}
              </p>
              <p>
                <span className="eyebrow mb-1 block">Hours</span>
                {COMPANY.hours}
              </p>
            </div>
          ) : null}
        </div>

        <div data-reveal className="rounded-3xl panel p-6 md:p-9">
          <form onSubmit={onSubmit} noValidate className="grid gap-5">
            <p className="text-sm text-muted-foreground">
              This form opens your email client addressed to {COMPANY.email}, with your details
              filled in.
            </p>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <Label htmlFor="fullName" className="eyebrow mb-2 block">
                  Full name
                </Label>
                <Input
                  id="fullName"
                  name="fullName"
                  autoComplete="name"
                  maxLength={100}
                  className={fieldClass}
                />
                {err("fullName")}
              </div>
              <div>
                <Label htmlFor="emailAddress" className="eyebrow mb-2 block">
                  Email
                </Label>
                <Input
                  id="emailAddress"
                  name="emailAddress"
                  type="email"
                  autoComplete="email"
                  maxLength={255}
                  className={fieldClass}
                />
                {err("emailAddress")}
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <Label htmlFor="phoneNumber" className="eyebrow mb-2 block">
                  Phone
                </Label>
                <Input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  autoComplete="tel"
                  maxLength={40}
                  className={fieldClass}
                />
                {err("phoneNumber")}
              </div>
              <div>
                <Label htmlFor="country" className="eyebrow mb-2 block">
                  Country
                </Label>
                <select
                  id="country"
                  name="country"
                  defaultValue=""
                  className={cn(fieldClass, "w-full appearance-none")}
                >
                  <option value="" disabled>
                    Select country
                  </option>
                  {COUNTRIES.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
                {err("country")}
              </div>
            </div>
            <div>
              <Label htmlFor="subject" className="eyebrow mb-2 block">
                Subject
              </Label>
              <Input id="subject" name="subject" maxLength={140} className={fieldClass} />
              {err("subject")}
            </div>
            <fieldset>
              <legend className="eyebrow mb-3">What are you building?</legend>
              <div className="flex flex-wrap gap-2">
                {PROJECT_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={projectType === t}
                    onClick={() => setProjectType(projectType === t ? "" : t)}
                    className={cn(
                      "rounded-full border px-4 py-2 text-sm transition-colors duration-300",
                      projectType === t
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-silver hover:border-foreground/40",
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>
            <div>
              <Label htmlFor="message" className="eyebrow mb-2 block">
                Project details
              </Label>
              <Textarea
                id="message"
                name="message"
                rows={5}
                maxLength={3000}
                className={cn(fieldClass, "h-auto py-3")}
              />
              {err("message")}
            </div>
            <button type="submit" className={cn(ctaClass.primary, "mt-2 justify-self-start")}>
              <span>Send inquiry</span>
              <span className={ctaArrowClass.primary}>
                <ArrowUpRight className="size-4" />
              </span>
            </button>
            {status ? (
              <p
                role="status"
                className={cn(
                  "text-sm",
                  Object.keys(errors).length ? "text-destructive" : "text-muted-foreground",
                )}
              >
                {status}
              </p>
            ) : null}
          </form>
        </div>
      </div>
      {showDetails ? (
        <div className="relative mx-auto mt-16 max-w-[1600px] px-5 md:px-10">
          <iframe
            title="Office Location Map"
            src={COMPANY.mapsEmbed}
            loading="lazy"
            allowFullScreen
            className="h-80 w-full rounded-3xl border border-border"
          />
        </div>
      ) : null}
    </section>
  );
}
