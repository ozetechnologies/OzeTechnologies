import { createFileRoute } from "@tanstack/react-router";
import { PAGE_META, pageHead } from "@/components/site/data";
import { PageHero } from "@/components/site/page-hero";
import { ProductsSection } from "@/components/site/products-section";
import { Showcase } from "@/components/site/showcase";
import { TrustedCompanies } from "@/components/site/sections";

export const Route = createFileRoute("/portfolio")({
  head: () => pageHead(PAGE_META["/portfolio"].title, PAGE_META["/portfolio"].description),
  component: PortfolioPage,
});

function PortfolioPage() {
  return (
    <main>
      <PageHero
        eyebrow="Work"
        lines={["Industry software", "in daily use."]}
        text="Operational products for laboratories, jewellery, restaurants, and marriage halls. Concept mockups stay labeled as concepts."
      />
      <ProductsSection compact />
      <TrustedCompanies />
      <Showcase />
    </main>
  );
}
