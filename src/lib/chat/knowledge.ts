import {
  ABOUT_PILLARS,
  ABOUT_STATS,
  ABOUT_STORY,
  AI_FEATURES,
  COMPANY,
  FAQS,
  FEATURED_SERVICES,
  INDUSTRIES,
  INTRO_POINTS,
  LATEST_POSTS,
  MILESTONES,
  MORE_SERVICES,
  PAGE_META,
  PROCESS,
  PRODUCTS,
  SERVICE_DETAILS,
  TEAM,
  TECH,
  TRUSTED_COMPANIES,
  VALUES,
  WHY,
} from "@/components/site/data";

export type SourceDocument = {
  title: string;
  url: string;
  text: string;
};

function block(title: string, url: string, lines: Array<string | undefined>) {
  return {
    title,
    url,
    text: lines.filter(Boolean).join("\n"),
  } satisfies SourceDocument;
}

export function collectSiteDocuments(): SourceDocument[] {
  const docs: SourceDocument[] = [
    block("OZE Technologies", "/", [
      PAGE_META["/"].description,
      `${COMPANY.name} is a software studio at ${COMPANY.address}.`,
      `Email ${COMPANY.email}. Phone ${COMPANY.phone}. WhatsApp ${COMPANY.whatsappHref}.`,
      `Hours: ${COMPANY.hours}.`,
      ...INTRO_POINTS.map((item) => `${item.title}: ${item.text}`),
    ]),
    block("Services", "/services", [
      PAGE_META["/services"].description,
      ...FEATURED_SERVICES.map((item) => `${item.title}: ${item.text}`),
      ...SERVICE_DETAILS.map(
        (item) => `${item.title}: ${item.desc} Capabilities: ${item.capabilities.join(", ")}.`,
      ),
      ...MORE_SERVICES.map((item) => `${item.title}: ${item.text}`),
      ...AI_FEATURES.map((item) => `${item.title}: ${item.text}`),
    ]),
    block("Technology", "/", [
      ...TECH.map((item) => `${item.name}: ${item.items.join(", ")}`),
      ...INDUSTRIES.map((item) => `${item.name}: ${item.text}`),
    ]),
    block("About", "/about", [
      PAGE_META["/about"].description,
      ABOUT_STORY.mission,
      ABOUT_STORY.missionText,
      ABOUT_STORY.vision,
      ABOUT_STORY.visionText,
      ...ABOUT_STATS.map((item) => `${item.value} ${item.label}`),
      ...ABOUT_PILLARS.map((item) => `${item.title}: ${item.text}`),
      ...VALUES.map((item) => `${item.title}: ${item.desc}`),
      ...TEAM.map((item) => `${item.name}, ${item.role}. ${item.bio}`),
    ]),
    block("History", "/our-history", [
      PAGE_META["/our-history"].description,
      ...MILESTONES.map((item) => `${item.year} ${item.title}: ${item.desc}`),
    ]),
    block("Contact", "/contact", [
      PAGE_META["/contact"].description,
      `Contact OZE Technologies by email at ${COMPANY.email}, phone ${COMPANY.phone}, or WhatsApp.`,
      `Studio address: ${COMPANY.address}. Hours: ${COMPANY.hours}.`,
      "The contact form opens the visitor's email client addressed to the studio.",
    ]),
    block(
      "FAQs",
      "/services",
      FAQS.map((item) => `Q: ${item.q} A: ${item.a}`),
    ),
    block("Process and why OZE", "/", [
      ...PROCESS.map((item) => `${item.n} ${item.title}: ${item.text}`),
      ...WHY.map((item) => `${item.title}: ${item.text}`),
    ]),
    block("Trusted companies", "/portfolio", [
      "Businesses listed on the site as running on OZE software:",
      ...TRUSTED_COMPANIES.map((item) => `${item.name} (${item.sector})`),
    ]),
    block("Insights", "/blogs", [
      PAGE_META["/blogs"].description,
      ...LATEST_POSTS.map((item) => `${item.title} (${item.category}, ${item.date}).`),
    ]),
  ];

  for (const product of PRODUCTS) {
    docs.push(
      block(product.name, product.path, [
        product.eyebrow,
        product.summary,
        ...product.features.map((item) => `${item.title}: ${item.desc}`),
        ...product.workflow.map((item) => `${item.step}: ${item.desc}`),
      ]),
    );
  }

  docs.push(
    block("Industry solutions", "/products", [
      PAGE_META["/products"].description,
      ...PRODUCTS.map((item) => `${item.name}: ${item.summary}`),
    ]),
  );

  return docs;
}

export function chunkDocument(doc: SourceDocument, maxChars = 900) {
  const paragraphs = doc.text
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const chunks: SourceDocument[] = [];
  let current = "";
  for (const paragraph of paragraphs) {
    const next = current ? `${current}\n${paragraph}` : paragraph;
    if (next.length > maxChars && current) {
      chunks.push({ ...doc, text: current });
      current = paragraph;
    } else {
      current = next;
    }
  }
  if (current) chunks.push({ ...doc, text: current });
  return chunks;
}
