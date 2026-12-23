import { createFileRoute } from "@tanstack/react-router";
import { Contact } from "@/components/site/contact";
import { PAGE_META, pageHead } from "@/components/site/data";

export const Route = createFileRoute("/contact")({
  head: () => pageHead(PAGE_META["/contact"].title, PAGE_META["/contact"].description),
  component: ContactPage,
});

function ContactPage() {
  return (
    <main className="pt-20 md:pt-24">
      <Contact headingAs="h1" showDetails />
    </main>
  );
}
