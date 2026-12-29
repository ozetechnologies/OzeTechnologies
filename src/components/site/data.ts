import type { LucideIcon } from "lucide-react";
import Blocks from "lucide-react/dist/esm/icons/blocks";
import Bot from "lucide-react/dist/esm/icons/bot";
import Building2 from "lucide-react/dist/esm/icons/building-2";
import Cloud from "lucide-react/dist/esm/icons/cloud";
import Cog from "lucide-react/dist/esm/icons/cog";
import Factory from "lucide-react/dist/esm/icons/factory";
import GraduationCap from "lucide-react/dist/esm/icons/graduation-cap";
import HeartPulse from "lucide-react/dist/esm/icons/heart-pulse";
import Home from "lucide-react/dist/esm/icons/home";
import Hotel from "lucide-react/dist/esm/icons/hotel";
import Landmark from "lucide-react/dist/esm/icons/landmark";
import PenTool from "lucide-react/dist/esm/icons/pen-tool";
import Plug from "lucide-react/dist/esm/icons/plug";
import Rocket from "lucide-react/dist/esm/icons/rocket";
import ShieldCheck from "lucide-react/dist/esm/icons/shield-check";
import ShoppingBag from "lucide-react/dist/esm/icons/shopping-bag";
import Truck from "lucide-react/dist/esm/icons/truck";

export const COMPANY = {
  name: "OZE Technologies",
  email: "info@ozetechnologies.com",
  phone: "+92 322 1192003",
  phoneHref: "tel:+923221192003",
  whatsappHref: "https://wa.me/923221192003",
  address: "I-8 Markaz, Islamabad",
  hours: "Monday – Saturday, 9:00 AM – 6:00 PM (PKT)",
  mapsEmbed: "https://www.google.com/maps?q=I-8%20Markaz%2C%20Islamabad&output=embed",
  website: "https://www.ozetechnologies.com/",
} as const;

export const CONTACT_EMAIL = COMPANY.email;

export const NAV = [
  { id: "home", label: "Home", to: "/" },
  { id: "services", label: "Services", to: "/services" },
  { id: "solutions", label: "Solutions", to: "/products" },
  { id: "work", label: "Our Work", to: "/portfolio" },
  { id: "about", label: "About", to: "/about" },
  { id: "contact", label: "Contact", to: "/contact" },
] as const;

export const FOOTER_LINKS = [
  { label: "Our History", to: "/our-history" },
  { label: "Insights", to: "/blogs" },
] as const;

export const PAGE_META = {
  "/": {
    title: "OZE Technologies — We Engineer What's Next",
    description:
      "OZE Technologies builds custom software, AI chatbots, automation, and industry systems for laboratories, jewellery, restaurants, and marriage halls.",
  },
  "/services": {
    title: "Services — OZE Technologies",
    description:
      "Custom software, web and mobile apps, AI chatbots, AI automation, SaaS, ERP, e-commerce, APIs, cloud, and product design.",
  },
  "/about": {
    title: "About — OZE Technologies",
    description:
      "OZE Technologies is a software studio in I-8 Markaz, Islamabad, building custom software, industry systems, AI chatbots, and automation.",
  },
  "/contact": {
    title: "Contact — OZE Technologies",
    description:
      "Start a project with OZE Technologies. Email info@ozetechnologies.com or call +92 322 1192003.",
  },
  "/blogs": {
    title: "Insights — OZE Technologies",
    description: "Notes on product engineering, design, and building software that lasts.",
  },
  "/portfolio": {
    title: "Work — OZE Technologies",
    description:
      "Industry software from OZE Technologies for laboratories, jewellery, restaurants, and marriage halls.",
  },
  "/our-history": {
    title: "Our History — OZE Technologies",
    description: "How OZE Technologies grew from a small engineering team into a product studio.",
  },
  "/products": {
    title: "Solutions — OZE Technologies",
    description:
      "Industry software from OZE Technologies for gold laboratories, jewellery retail, workshops, inventory, restaurants, and marriage hall booking.",
  },
} as const;

export const COUNTRIES = [
  "Pakistan",
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "United Arab Emirates",
  "Saudi Arabia",
  "Qatar",
  "Germany",
  "France",
  "Italy",
  "Spain",
  "Netherlands",
  "Sweden",
  "Norway",
  "Switzerland",
  "China",
  "Japan",
  "South Korea",
  "India",
  "Bangladesh",
  "Sri Lanka",
  "Singapore",
  "Malaysia",
  "Indonesia",
  "Turkey",
  "Egypt",
  "South Africa",
  "Nigeria",
  "Kenya",
  "Brazil",
  "Mexico",
  "Argentina",
  "New Zealand",
  "Ireland",
  "Belgium",
  "Austria",
  "Poland",
  "Russia",
  "Other",
] as const;

export const FEATURED_SERVICES = [
  {
    key: "custom",
    title: "Custom Software Development",
    text: "Software shaped around the way your business actually works — designed, engineered and maintained end to end.",
  },
  {
    key: "ai",
    title: "AI, Chatbots & Automation",
    text: "Customer chatbots, staff assistants, and AI automation that answer questions, route work, and cut repetitive tasks.",
  },
  {
    key: "web",
    title: "Web Application Development",
    text: "Fast, secure web platforms built for complex logic and heavy daily use.",
  },
  {
    key: "mobile",
    title: "Mobile App Development",
    text: "Native-feeling iOS and Android apps from a single modern codebase.",
  },
  {
    key: "saas",
    title: "SaaS Development",
    text: "Multi-tenant products with billing, roles and analytics, ready to scale.",
  },
] as const;

export const AI_FEATURES = [
  {
    title: "Website and WhatsApp chatbots",
    text: "Answer product, booking, order, and support questions in plain language, day or night.",
  },
  {
    title: "AI automation",
    text: "Move inquiries, follow-ups, reminders, and status updates without staff repeating the same steps.",
  },
  {
    title: "Business assistants",
    text: "Help teams search records, draft replies, and find the right order, booking, or stock item faster.",
  },
  {
    title: "Document and report help",
    text: "Turn daily sales, stock, and booking data into readable summaries for owners and managers.",
  },
  {
    title: "Lead and inquiry handling",
    text: "Capture new requests, ask the missing details, and send qualified leads to the right person.",
  },
  {
    title: "Workflow copilots",
    text: "Guide staff through laboratory, retail, restaurant, or hall-booking tasks with fewer mistakes.",
  },
] as const;

export const MORE_SERVICES: { title: string; text: string; icon: LucideIcon }[] = [
  {
    title: "AI Chatbots",
    text: "Chat assistants for websites, WhatsApp, and support desks that answer from your business information.",
    icon: Bot,
  },
  {
    title: "AI Automation",
    text: "Automate follow-ups, bookings, order updates, and internal handoffs with AI-assisted workflows.",
    icon: Cog,
  },
  {
    title: "ERP & CRM Solutions",
    text: "Unified systems for operations, sales and customer data.",
    icon: Blocks,
  },
  {
    title: "E-commerce Development",
    text: "Storefronts, catalogues and checkout flows built to convert.",
    icon: ShoppingBag,
  },
  {
    title: "API Development & Integrations",
    text: "Clean, documented APIs that connect your tools and partners.",
    icon: Plug,
  },
  {
    title: "Cloud Solutions",
    text: "Architecture, migration and deployment on AWS and Azure.",
    icon: Cloud,
  },
  {
    title: "Business Automation",
    text: "Replace repetitive manual work with reliable automated flows.",
    icon: Cog,
  },
  {
    title: "UI/UX & Product Design",
    text: "Research, interface design and prototypes users understand instantly.",
    icon: PenTool,
  },
  {
    title: "QA & Testing",
    text: "Manual and automated coverage built in from the first sprint.",
    icon: ShieldCheck,
  },
];

export const SERVICE_DETAILS = [
  {
    id: "custom",
    title: "Custom Software Development",
    desc: "Line-of-business systems built around how your team actually works, with architecture that stays maintainable after launch.",
    capabilities: ["Workflow systems", "Internal tools", "Legacy modernization"],
  },
  {
    id: "web",
    title: "Web Application Development",
    desc: "Fast, accessible web products — from customer portals to operational dashboards.",
    capabilities: ["Portals", "Dashboards", "PWAs"],
  },
  {
    id: "mobile",
    title: "Mobile App Development",
    desc: "Cross-platform and native-feeling apps for iOS and Android, shipped and maintained long-term.",
    capabilities: ["Flutter", "React Native", "Store release"],
  },
  {
    id: "ai",
    title: "AI & Machine Learning",
    desc: "Practical AI inside real products: chatbots, staff assistants, retrieval from your own records, and automation teams can review.",
    capabilities: ["Chatbots", "AI automation", "Business assistants", "RAG"],
  },
  {
    id: "chatbots",
    title: "AI Chatbots",
    desc: "Customer and staff chatbots for websites, WhatsApp, and internal tools. They answer common questions, collect booking or order details, and hand complex cases to a person.",
    capabilities: ["Website chat", "WhatsApp assistants", "Support replies", "Lead capture"],
  },
  {
    id: "ai-auto",
    title: "AI Automation",
    desc: "AI-assisted workflows for follow-ups, reminders, status updates, and repetitive office work, connected to the software your team already uses.",
    capabilities: ["Follow-ups", "Reminders", "Status updates", "Internal routing"],
  },
  {
    id: "saas",
    title: "SaaS Development",
    desc: "Multi-tenant product foundations with billing-ready architecture, roles, and operational visibility.",
    capabilities: ["Multi-tenant apps", "Admin systems", "Usage analytics"],
  },
  {
    id: "erp",
    title: "ERP & CRM Development",
    desc: "Operational platforms for inventory, production, customer records, and day-to-day business control.",
    capabilities: ["Gold industry ERP", "CRM", "Ledgers"],
  },
  {
    id: "ecom",
    title: "E-commerce Development",
    desc: "Storefronts and commerce systems with catalog, checkout, and operational tooling that hold up under real traffic.",
    capabilities: ["Catalogs", "Checkout", "Order ops"],
  },
  {
    id: "api",
    title: "API Development",
    desc: "Clean integrations and service layers that connect products, partners, and internal systems.",
    capabilities: ["REST APIs", "Integrations", "Auth flows"],
  },
  {
    id: "cloud",
    title: "Cloud Solutions",
    desc: "Infrastructure, deployment, and monitoring so releases stay routine and systems stay observable.",
    capabilities: ["AWS", "Azure", "Docker"],
  },
  {
    id: "auto",
    title: "Business Automation",
    desc: "Replace repetitive operations with reliable software flows across sales, inventory, and support.",
    capabilities: ["Workflows", "Notifications", "Reporting"],
  },
  {
    id: "design",
    title: "UI/UX Design",
    desc: "Interfaces designed from real user flows, with clarity for complex operational software.",
    capabilities: ["Product design", "Design systems", "Prototyping"],
  },
  {
    id: "qa",
    title: "QA & Testing",
    desc: "Manual and automated coverage built in from the first sprint, so releases stay predictable.",
    capabilities: ["Automated tests", "Manual QA", "Release checks"],
  },
] as const;

export const TECH = [
  { name: "Frontend", items: ["React", "Next.js", "TypeScript", "JavaScript"], x: 16, y: 18 },
  {
    name: "Backend",
    items: ["Python", "Node.js", "ASP.NET Core", "Django", "FastAPI"],
    x: 84,
    y: 18,
  },
  { name: "Mobile", items: ["Flutter", "React Native"], x: 9, y: 54 },
  { name: "AI", items: ["Chatbots", "AI Automation", "LLMs", "RAG", "AI Agents"], x: 91, y: 54 },
  { name: "Databases", items: ["PostgreSQL", "SQL Server", "MongoDB", "Redis"], x: 20, y: 87 },
  { name: "Infrastructure", items: ["Docker", "AWS", "Azure"], x: 80, y: 87 },
] as const;

export const INDUSTRIES: { name: string; text: string; icon: LucideIcon }[] = [
  {
    name: "Healthcare",
    text: "Patient portals, clinic management and secure health data platforms.",
    icon: HeartPulse,
  },
  {
    name: "Education",
    text: "Learning platforms, student systems and digital classrooms.",
    icon: GraduationCap,
  },
  {
    name: "E-commerce",
    text: "Storefronts, marketplaces and order management at scale.",
    icon: ShoppingBag,
  },
  {
    name: "Finance",
    text: "Dashboards, reporting tools and secure transaction workflows.",
    icon: Landmark,
  },
  {
    name: "Real Estate",
    text: "Listing platforms, CRM pipelines and property management tools.",
    icon: Home,
  },
  {
    name: "Hospitality",
    text: "Restaurant order systems, marriage hall booking, and operations software for daily service.",
    icon: Hotel,
  },
  {
    name: "Logistics",
    text: "Fleet tracking, dispatch and warehouse management systems.",
    icon: Truck,
  },
  {
    name: "Manufacturing",
    text: "Production planning, inventory and quality control platforms.",
    icon: Factory,
  },
  {
    name: "Startups",
    text: "MVPs and first products engineered to grow past launch.",
    icon: Rocket,
  },
  {
    name: "Enterprise",
    text: "Large-scale internal systems, integrations and modernisation.",
    icon: Building2,
  },
];

export const PROCESS = [
  { n: "01", title: "Discover", text: "We learn your business, users and goals." },
  { n: "02", title: "Strategize", text: "Scope, architecture and a clear roadmap." },
  { n: "03", title: "Design", text: "Interfaces and flows, prototyped and tested." },
  { n: "04", title: "Develop", text: "Iterative engineering with regular demos." },
  { n: "05", title: "Test", text: "Quality, performance and security checks." },
  { n: "06", title: "Launch", text: "Deployment, handover and ongoing support." },
] as const;

export const WHY = [
  {
    title: "Custom-built solutions",
    text: "Nothing off the shelf. Every system is engineered around your requirements.",
  },
  {
    title: "Business-focused engineering",
    text: "Technical decisions are measured against the outcome you need.",
  },
  { title: "Scalable architecture", text: "Foundations designed to grow with your product." },
  { title: "Modern technology", text: "Current, well-supported tools chosen for the job." },
  { title: "User-centered design", text: "Interfaces people understand without a manual." },
  { title: "Transparent communication", text: "Clear progress, honest timelines, no surprises." },
  { title: "Long-term support", text: "We stay after launch to maintain and improve." },
] as const;

export const FAQS = [
  {
    q: "How long does a typical project take?",
    a: "Most engagements run 8–16 weeks depending on scope, with working software demoed throughout rather than only at the end.",
  },
  {
    q: "Do you work with startups or only established companies?",
    a: "Both. We ship first products for early-stage founders and modernize existing systems for established teams.",
  },
  {
    q: "What happens after launch?",
    a: "Every project includes a support window for fixes and monitoring. Many clients keep us on for ongoing iteration.",
  },
  {
    q: "Can you work with our existing codebase?",
    a: "Yes. We regularly join projects mid-flight and start with a short codebase audit before proposing changes.",
  },
  {
    q: "How do you price projects?",
    a: "Fixed-scope quotes for well-defined projects, or a monthly team rate for ongoing product work.",
  },
] as const;

export const VALUES = [
  {
    title: "Mission driven",
    desc: "We focus on shipping working business outcomes, not just lines of code.",
  },
  {
    title: "Quality engineering",
    desc: "Built with production stability in mind, with senior engineering oversight on the work.",
  },
  {
    title: "Transparency",
    desc: "Clear communication and visible progress. You own the product, with no vendor lock-in.",
  },
  {
    title: "Long-term partnership",
    desc: "We remain available after launch so the software can keep running and scaling.",
  },
] as const;

export const ABOUT_STATS = [
  { value: "40+", label: "Projects delivered" },
  { value: "99%", label: "Client satisfaction" },
  { value: "5+", label: "Years experience" },
  { value: "15+", label: "Expert engineers" },
] as const;

export const ABOUT_PILLARS = [
  {
    title: "Engineering with purpose",
    text: "We use modern engineering where it creates measurable value — automation, clearer records, and faster decisions.",
  },
  {
    title: "Workflow-first",
    text: "Every product is designed around how teams actually work, so adoption is easy and daily work gets simpler.",
  },
  {
    title: "Built for scale",
    text: "From a single counter to a growing operation, the systems stay secure, flexible, and ready to expand.",
  },
] as const;

export const ABOUT_STORY = {
  mission:
    "To make advanced technology accessible, practical, and impactful for every organization.",
  missionText:
    "We build tools that let teams focus on the work that matters, while software handles the repetitive steps behind the scenes.",
  vision: "A future where intelligent systems support the people who run the business.",
  visionText:
    "We want workplaces where records are current, decisions use live information, and staff spend less time chasing process.",
} as const;

export const TEAM = [
  {
    name: "Haroon Siddique",
    role: "Founder & CEO",
    bio: "Leads product strategy and client partnerships, with 15+ years building software for growing teams.",
  },
  {
    name: "Abdullah",
    role: "CTO",
    bio: "Leads technical architecture and engineering decisions, with 5+ years building and shipping production software.",
  },
  {
    name: "Asad",
    role: "Marketing Manager",
    bio: "Shapes how OZE presents its work, so laboratories, jewellery businesses, and growing companies can see the systems we build.",
  },
  {
    name: "M Faisal Lodhi",
    role: "Full Stack Developer",
    bio: "Builds web and product features end to end, from interface through APIs and the data behind daily operations.",
  },
] as const;

export const MILESTONES = [
  {
    year: "2018",
    title: "The Beginning",
    desc: "OZE Technologies started with three engineers, one laptop each, and a shared frustration with software vendors who disappeared after launch.",
  },
  {
    year: "2020",
    title: "Building the Foundation",
    desc: "We grew to a ten-person studio, shipped our first fintech dashboard, and set the engineering standards we still hold every project to.",
  },
  {
    year: "2022",
    title: "Expanding Horizons",
    desc: "New partnerships across healthcare and logistics expanded the kinds of operational systems we were trusted to build, and our support-after-launch model became our signature.",
  },
  {
    year: "2024",
    title: "Recognized for Reliability",
    desc: "Clients stayed because the code we shipped earlier was still running clean — reliability became the reputation, not a slogan.",
  },
  {
    year: "Today & Beyond",
    title: "Continuing the Build",
    desc: "The same rule we started with still holds: we stay on call long after the invoice is paid.",
  },
] as const;

export const LATEST_POSTS = [
  {
    id: 1,
    category: "Productivity",
    title: "10 Productivity Tips That Actually Work",
    date: "May 20, 2026",
    readTime: "5 min read",
    img: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?q=80&w=600",
  },
  {
    id: 2,
    category: "Business",
    title: "Building Stronger Teams in a Hybrid World",
    date: "May 18, 2026",
    readTime: "6 min read",
    img: "https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=600",
  },
  {
    id: 3,
    category: "Design",
    title: "Minimal Design, Maximum Impact",
    date: "May 15, 2026",
    readTime: "4 min read",
    img: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?q=80&w=600",
  },
] as const;

export const BLOG_CATEGORIES = [
  { name: "Business", count: "12 Articles" },
  { name: "Design", count: "18 Articles" },
  { name: "Technology", count: "22 Articles" },
  { name: "Marketing", count: "15 Articles" },
  { name: "Productivity", count: "10 Articles" },
] as const;

export const PROJECT_TYPES = [
  "Custom software",
  "Web app",
  "Mobile app",
  "AI chatbot or automation",
  "SaaS product",
  "ERP / CRM",
  "Restaurant software",
  "Marriage hall booking",
  "E-commerce",
  "Something else",
] as const;

export const PRODUCTS = [
  {
    slug: "gold-laboratory-software",
    path: "/products/gold-laboratory-software",
    eyebrow: "Gold Industry ERP",
    name: "Gold Laboratory Software",
    image: "/products/gold-laboratory-software.jpg",
    imageAlt: "Gold laboratory software dashboard with trade balance, cash, and gold entries",
    summary:
      "Purpose-built for gold testing labs — connect your instruments, track every sample, and issue accurate purity certificates without the paperwork backlog.",
    features: [
      {
        title: "XRF & Spectrometer Integration",
        desc: "Pull purity readings directly from your lab's XRF and fire assay equipment — no manual re-entry, no transcription errors.",
      },
      {
        title: "Purity & Karat Testing",
        desc: "Log and track gold, silver, and platinum purity tests with full batch history, tolerances, and re-test workflows.",
      },
      {
        title: "Digital Hallmarking",
        desc: "Generate compliant hallmark certificates automatically once a sample passes, tied to BIS/international standards.",
      },
      {
        title: "Certificate & Report Generation",
        desc: "One-click purity certificates and lab reports, branded for your business, ready to print or share digitally.",
      },
      {
        title: "Batch & Sample Tracking",
        desc: "Every sample gets a traceable ID from intake to result, so nothing gets lost between the counter and the lab.",
      },
      {
        title: "Audit-Ready Compliance",
        desc: "Full test history and certificate logs, exportable for regulatory audits and customer disputes alike.",
      },
    ],
    workflow: [
      {
        step: "Sample Intake",
        desc: "Log customer sample with weight, item type, and reference ID.",
      },
      {
        step: "Instrument Reading",
        desc: "XRF/assay result pulled in automatically or entered manually.",
      },
      { step: "Verification", desc: "Lab technician reviews and confirms the purity result." },
      {
        step: "Certificate Issued",
        desc: "Hallmark certificate generated and sent to the customer.",
      },
    ],
  },
  {
    slug: "blinko-jewelry-management-software",
    path: "/products/blinko-jewelry-management-software",
    eyebrow: "Jewelry Retail ERP",
    name: "Blinko Jewelry Management Software",
    image: "/products/blinko-jewelry-management-software.jpg",
    imageAlt: "Blinko jewellery shop dashboard with retail, wholesale, and stock totals",
    summary:
      "A complete jewelry business system — inventory, billing, and customers in one place, built for showrooms that need speed at the counter and control behind it.",
    features: [
      {
        title: "Inventory & Stock Management",
        desc: "Track every piece in real-time — gold, diamonds, gemstones, and finished items with live updates.",
      },
      {
        title: "Smart Billing System",
        desc: "Quote-to-invoice in seconds with automatic tax, VAT, and multi-currency support for walk-in customers.",
      },
      {
        title: "Customer Relationship",
        desc: "Build loyalty with customer history, custom pricing tiers, repeat order tracking, and VIP management.",
      },
      {
        title: "Sales Analytics & Reports",
        desc: "Daily, weekly, monthly reports on sales trends, top products, customer segments, and profit margins.",
      },
      {
        title: "Secure Transaction Records",
        desc: "Full audit trail of every transaction with role-based access control for staff and management.",
      },
      {
        title: "Fast Counter Operations",
        desc: "Built for showroom speed — intuitive interface, quick item lookup, and frictionless payments.",
      },
    ],
    workflow: [
      { step: "Customer Arrives", desc: "Browse catalog or request custom designs in real-time." },
      { step: "Item Selection", desc: "Search inventory, check purity, weight, and live pricing." },
      {
        step: "Quote & Billing",
        desc: "Generate quotes instantly, apply discounts, print receipts.",
      },
      {
        step: "Sale Recorded",
        desc: "Transaction saved with full traceability for reports and compliance.",
      },
    ],
  },
  {
    slug: "karkhana-software",
    image: "/products/karkhana-software.jpg",
    imageAlt: "Karkhana workshop dashboard with production, workers, and labour totals",
    path: "/products/karkhana-software",
    eyebrow: "Gold Industry ERP",
    name: "Karkhana Software",
    summary:
      "Built for gold workshops — track every karigar, every gram of gold issued and returned, and every job order from raw metal to finished piece.",
    features: [
      {
        title: "Karigar & Job Order Tracking",
        desc: "Assign work to karigars, track job orders from raw gold issue to finished piece, with full accountability at every stage.",
      },
      {
        title: "Gold Issue & Return Reconciliation",
        desc: "Log gold weight issued to each karigar and automatically reconcile against returned finished weight and wastage.",
      },
      {
        title: "Wastage & Making Charge Tracking",
        desc: "Track melting loss, wastage percentage, and making charges per order, per karigar, or per design.",
      },
      {
        title: "Karigar Ledger Management",
        desc: "Maintain running balances for every karigar — gold owed, gold returned, payments due — always up to date.",
      },
      {
        title: "Production Stage Tracking",
        desc: "Move pieces through casting, filing, polishing, and setting stages with visibility at every step.",
      },
      {
        title: "Audit-Ready Records",
        desc: "Complete history of every job order, exportable for owner review, audits, and karigar settlements.",
      },
    ],
    workflow: [
      { step: "Gold Issue", desc: "Raw gold weight issued to karigar against a job order." },
      { step: "Production", desc: "Piece moves through casting, filing, polishing, and setting." },
      {
        step: "Return & Reconcile",
        desc: "Finished piece weighed in, wastage and loss reconciled.",
      },
      { step: "Settlement", desc: "Making charges calculated and karigar ledger updated." },
    ],
  },
  {
    slug: "stock-handler-pro",
    path: "/products/stock-handler-pro",
    eyebrow: "Stock Handler ERP",
    image: "/products/stock-handler-pro.jpg",
    imageAlt: "Stock Handler Pro dashboard with stock quantity, value, and product mix",
    name: "Stock Handler Pro",
    summary:
      "Complete inventory control for gold and jewelry businesses — track every item, every branch, and every gram in real time, without spreadsheets or guesswork.",
    features: [
      {
        title: "Item-Wise Stock Tracking",
        desc: "Track every item by weight, purity, design, and category — live stock levels updated with every purchase, sale, or transfer.",
      },
      {
        title: "Barcode & Tag Management",
        desc: "Generate and scan barcodes or QR tags for each piece, speeding up billing, stock-take, and item lookup.",
      },
      {
        title: "Multi-Branch Inventory",
        desc: "Manage stock across multiple shops or warehouses, with instant visibility into what's available where.",
      },
      {
        title: "Low Stock Alerts",
        desc: "Automatic alerts when fast-moving items or raw gold reserves fall below your set threshold.",
      },
      {
        title: "Purchase & Sales Reports",
        desc: "Real-time reports on stock movement, purchase cost, sales margin, and item aging — exportable anytime.",
      },
      {
        title: "Audit-Ready Stock Records",
        desc: "Full traceable history of every item's movement, ready for physical stock-take reconciliation and audits.",
      },
    ],
    workflow: [
      {
        step: "Stock In",
        desc: "New purchase or production entry added with weight, purity, and tag.",
      },
      {
        step: "Track & Transfer",
        desc: "Item tracked live, moved between branches or counters as needed.",
      },
      {
        step: "Sale / Stock-Take",
        desc: "Item sold and billed, or verified during physical stock-take.",
      },
      {
        step: "Reconcile & Report",
        desc: "Stock ledger auto-updates, reports generated for owner review.",
      },
    ],
  },
  {
    slug: "restaurant-management-software",
    path: "/products/restaurant-management-software",
    eyebrow: "Restaurant Operations",
    name: "Restaurant App",
    image: "/products/restaurant-management-software.jpg",
    imageAlt: "Restaurant operations screens on a laptop, tablet, and phone",
    summary:
      "Built for restaurants that need one system for orders, stock, inventory, bookings, sales, and profit or loss — on the counter terminal, tablets, and Android phones.",
    features: [
      {
        title: "Order Management",
        desc: "Take dine-in, takeaway, and counter orders, send them to the kitchen, and track each order until it is served or closed.",
      },
      {
        title: "Stock & Inventory",
        desc: "Track ingredients and finished items, record purchases and usage, and see what is running low before service is affected.",
      },
      {
        title: "Booking Management",
        desc: "Keep table and guest bookings in one place so the floor team knows who is coming, when, and for how many people.",
      },
      {
        title: "Sales Tracking",
        desc: "Record every sale by item, shift, and payment type, with daily totals the owner can review without spreadsheets.",
      },
      {
        title: "Profit & Loss",
        desc: "Compare sales against cost and expenses so the restaurant can see what is earning and what is leaking margin.",
      },
      {
        title: "Terminal, Tablet & Android",
        desc: "Use the same restaurant system on a counter terminal, floor tablets, and Android phones for staff on the move.",
      },
    ],
    workflow: [
      {
        step: "Take the Order",
        desc: "Staff enter the order on the terminal, tablet, or Android phone.",
      },
      {
        step: "Prepare & Update Stock",
        desc: "The kitchen works the order while ingredient stock is updated.",
      },
      {
        step: "Serve & Bill",
        desc: "The table or takeaway order is closed and the sale is recorded.",
      },
      {
        step: "Review the Day",
        desc: "Sales, stock, bookings, and profit or loss are ready for the owner.",
      },
    ],
  },
  {
    slug: "marriage-hall-booking-software",
    path: "/products/marriage-hall-booking-software",
    eyebrow: "Hall Booking",
    name: "Marriage Hall Booking Software",
    image: "/products/marriage-hall-booking-software.jpg",
    imageAlt: "Marriage hall booking dashboard with bookings, guests, revenue, and occupancy",
    summary:
      "For marriage halls that need to book the hall against calendar dates, see which days are free, and keep every reservation in one record.",
    features: [
      {
        title: "Calendar Date Booking",
        desc: "Book the hall against a specific date on the calendar, so staff can see availability before they confirm a function.",
      },
      {
        title: "Availability at a Glance",
        desc: "Open the calendar and check which dates are free, held, or already booked for weddings and events.",
      },
      {
        title: "Booking Records",
        desc: "Store the customer name, contact, event date, and booking status so the hall team is not working from notebooks.",
      },
      {
        title: "Hold and Confirm",
        desc: "Hold a date while the family decides, then confirm the booking once the hall and customer agree.",
      },
      {
        title: "Event Day Details",
        desc: "Keep the confirmed booking details ready for the day of the function, including timing and guest notes.",
      },
      {
        title: "Hall Schedule Control",
        desc: "Give managers a clear view of upcoming bookings so two functions are not promised the same date.",
      },
    ],
    workflow: [
      {
        step: "Check the Calendar",
        desc: "Staff open the date calendar and see if the hall is free.",
      },
      {
        step: "Hold the Date",
        desc: "A requested date is held with the customer and event details.",
      },
      {
        step: "Confirm Booking",
        desc: "The hall confirms the booking once the date and terms are agreed.",
      },
      {
        step: "Prepare the Event",
        desc: "The confirmed booking stays on the calendar for the event day.",
      },
    ],
  },
] as const;

export const TRUSTED_COMPANIES = [
  { name: "Sony Lab", sector: "Gold laboratory" },
  { name: "Capra Lab", sector: "Gold laboratory" },
  { name: "Simba", sector: "Jewellery" },
  { name: "ARS Lab", sector: "Gold laboratory" },
  { name: "Golf Lab", sector: "Gold laboratory" },
  { name: "Aneel Gold Lab", sector: "Gold laboratory" },
  { name: "The Royal Mansion", sector: "Marriage hall" },
  { name: "Qasr e Sultan", sector: "Marriage hall" },
  { name: "Empire Marquee", sector: "Marriage hall" },
  { name: "DGP (Daniyal Jeweller)", sector: "Jewellery" },
] as const;

export const INTRO_POINTS = [
  {
    title: "Custom software",
    text: "We build systems around the way your team already works, instead of forcing the business into a generic tool.",
  },
  {
    title: "Industry products",
    text: "Ready operational software for gold labs, jewellery shops, restaurants, and marriage halls.",
  },
  {
    title: "AI that does real work",
    text: "Chatbots and automation that answer customers, capture bookings, and reduce repetitive follow-up.",
  },
] as const;

export type Product = (typeof PRODUCTS)[number];

export const PORTFOLIO_PROJECTS = [
  {
    title: "Analytics Dashboard",
    desc: "A modern analytics dashboard with real-time data visualization and reports.",
    tag: "Web application",
    tags: ["React", "Tailwind CSS", "Chart.js"],
    image: "/projects/analytics-dashboard.jpg",
  },
  {
    title: "Fintech Landing Page",
    desc: "A clean and conversion-focused landing page for a fintech startup.",
    tag: "Web application",
    tags: ["Figma", "UI/UX Design", "Prototyping"],
    image: "/projects/fintech-landing.jpg",
  },
  {
    title: "E-commerce Website",
    desc: "A fully responsive e-commerce website with product filtering and cart.",
    tag: "E-commerce",
    tags: ["React", "Redux", "Tailwind CSS"],
    image: "/projects/ecommerce-website.jpg",
  },
  {
    title: "Task Management App",
    desc: "Task management app to organize projects, tasks and team workflow.",
    tag: "Web application",
    tags: ["React", "Firebase", "Tailwind CSS"],
    image: "/projects/task-management-app.jpg",
  },
  {
    title: "CRM Platform",
    desc: "A custom CRM built to manage leads, deals, and customer communication in one place.",
    tag: "Web application",
    tags: [".NET Core", "MSSQL", "Azure"],
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=800",
  },
  {
    title: "AI Chatbot Assistant",
    desc: "An AI-powered chatbot for customer support with natural language understanding.",
    tag: "AI solution",
    tags: ["Python", "AI & Prompt Engineering", "Azure"],
    image: "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?q=80&w=800",
  },
  {
    title: "Inventory Management System",
    desc: "A real-time inventory tracking system with reporting and low-stock alerts.",
    tag: "Enterprise app",
    tags: [".NET Core", "Power BI", "Docker"],
    image: "https://images.unsplash.com/photo-1553413077-190dd305871c?q=80&w=800",
  },
] as const;

export function getProduct(slug: string) {
  return PRODUCTS.find((product) => product.slug === slug);
}

export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}

export const AI_ICON = Bot;
