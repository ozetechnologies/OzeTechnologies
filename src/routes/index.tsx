import { createFileRoute } from "@tanstack/react-router";
import { Contact } from "@/components/site/contact";
import { PAGE_META, pageHead } from "@/components/site/data";
import { Hero } from "@/components/site/hero";
import { ProductsSection } from "@/components/site/products-section";
import { Industries, Process, Tech, TrustedCompanies, Why } from "@/components/site/sections";
import { Services } from "@/components/site/services";
import { Showcase } from "@/components/site/showcase";

export const Route = createFileRoute("/")({
  head: () => pageHead(PAGE_META["/"].title, PAGE_META["/"].description),
  component: Home,
});

function Home() {
  return (
    <main>
      <Hero />
      <Services />
      <Showcase />
      <ProductsSection compact />
      <TrustedCompanies />
      <Tech />
      <Industries />
      <Process />
      <Why />
      <Contact />
    </main>
  );
}
