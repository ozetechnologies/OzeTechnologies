import { createFileRoute } from "@tanstack/react-router";
import { PAGE_META, pageHead } from "@/components/site/data";
import { PageHero } from "@/components/site/page-hero";
import { ProductsSection } from "@/components/site/products-section";

export const Route = createFileRoute("/products/")({
  head: () => pageHead(PAGE_META["/products"].title, PAGE_META["/products"].description),
  component: ProductsPage,
});

function ProductsPage() {
  return (
    <main>
      <PageHero
        eyebrow="Solutions"
        lines={["Industry software,", "built to operate."]}
        text="OZE product systems for gold laboratories, jewellery retail, workshops, inventory, restaurants, and marriage hall booking."
      />
      <ProductsSection />
    </main>
  );
}
