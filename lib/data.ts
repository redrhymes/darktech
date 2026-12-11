import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Blocks,
  Brush,
  Check,
  Megaphone,
  Search,
  Sparkles,
} from "lucide-react";

// ─── Shared types ────────────────────────────────────────────────────────────

export type NavigationItem = {
  label: string;
  href: string;
};

export type Service = {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  includes: string[];
};

export type HomeService = {
  number: string;
  slug: string;
  title: string;
  includes: string[];
  image: string;
  imageAlt: string;
};

export const serviceImageHeight = 618;

export type ResultStatistic = {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label: string;
  accessibleValue: string;
};

export type AboutStatistic = {
  value: number;
  suffix: string;
  decimals?: number;
  label: string;
  sample: true;
};

export type AboutGallerySlot = {
  id: string;
  image: string;
  imageAvailable: boolean;
  fallbackImage: string;
  alt: string;
  description: string;
  gradient: string;
  leftVw: number;
  row: 0 | 1 | 2;
  speed: -30 | 0 | 30;
};

export type CaseStudy = {
  slug: string;
  title: string;
  category: string;
  result: string;
  image: string;
  imageAvailable: boolean;
  fallbackImage: string;
  imageDescription: string;
  alt: string;
  tone: "light" | "dark";
};

export type ProcessStep = {
  number: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
};

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  company: string;
  image: string | null;
};

export type PricingFeature = {
  text: string;
  included: boolean;
};

export type PricingTier = {
  name: string;
  monthlyPrice: number;
  quarterlyPrice: number;
  description: string;
  features: PricingFeature[];
  cta: string;
  href: string;
  highlighted: boolean;
};

export type FAQItem = {
  question: string;
  answer: string;
};

export type CTACard = {
  id: string;
  size: "tall" | "short";
  image: string | null;
  alt: string;
};

export type InsightPost = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  readTime: string;
  image: string | null;
};

export type FooterColumn = {
  heading: string;
  links: { label: string; href: string }[];
};

export type FooterSocialLink = {
  network: "Facebook" | "X" | "Instagram" | "LinkedIn";
  href: string;
};

// ─── Site config ─────────────────────────────────────────────────────────────

export const siteConfig = {
  name: "Darktech",
  tagline: "We turn attention into revenue.",
  description:
    "Darktech is a dark-tech digital studio blending performance marketing, creative technology and immersive brand systems.",
  url: "https://darktech.example",
  email: "hello@darktech.example",
  heroImage: "/bg.png",
  heroImageAlt: "Portrait lit with bright monochrome studio lighting",
  phone: "+1 555 014 8820",
  location: "New York, NY",
  social: {
    linkedin: "https://www.linkedin.com",
    instagram: "https://www.instagram.com",
    x: "https://x.com"
  }
} as const;

// ─── Navigation ──────────────────────────────────────────────────────────────

export const navigation: NavigationItem[] = [
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "Process", href: "/#process" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/contact#faq" },
  { label: "Contact", href: "/contact" }
];

// ─── Hero ─────────────────────────────────────────────────────────────────────

export const heroContent = {
  badge: "Performance Marketing Agency",
  eyebrow: "Built for ambitious brands",
  headline: ["We Turn Attention Into", "Revenue"],
  description:
    "Strategy, creative and performance media working as one growth system. Built for startups and D2C brands ready to move beyond scattered tactics.",
  primaryCta: { label: "Start Your Project", href: "/contact" },
  secondaryCta: { label: "View Our Work", href: "/work" }
} as const;

// Replace sample performance figures and gallery placeholders with approved assets before publication.
export const aboutContent = {
  statement:
    "At Darktech, we believe every campaign begins with a deep understanding of your goals. By pairing sharp research with bold creative and disciplined media, we build growth systems that do more than win attention: they turn it into revenue that lasts.",
  statistics: [
    { value: 250, suffix: "+", label: "Campaigns Delivered", sample: true },
    { value: 98, suffix: "%", label: "Client Retention", sample: true },
    { value: 3.5, suffix: "x", decimals: 1, label: "Average ROI", sample: true }
  ] satisfies AboutStatistic[]
} as const;

export const aboutGallery: AboutGallerySlot[] = [
  {
    id: "about-1",
    image: "/images/about/about1.png",
    imageAvailable: true,
    fallbackImage: "/images/about/about-fallback.svg",
    alt: "Abstract growth chart in a soft grayscale treatment",
    description: "A close-up of a performance dashboard or rising chart.",
    gradient: "radial-gradient(circle at 68% 32%, #FFFFFF 0, #E5E5E5 24%, #D6D6D6 64%, #BDBDBD 100%)",
    leftVw: 50.052,
    row: 0,
    speed: -30
  },
  {
    id: "about-2",
    image: "/images/about/about2.png",
    imageAvailable: true,
    fallbackImage: "/images/about/about-fallback.svg",
    alt: "Sculptural campaign artwork with soft silver highlights",
    description: "A sculptural campaign visual with considered grayscale lighting.",
    gradient: "radial-gradient(circle at 28% 72%, #FFFFFF 0, #E5E5E5 30%, #D6D6D6 68%, #BDBDBD 100%)",
    leftVw: 66.719,
    row: 0,
    speed: 0
  },
  {
    id: "about-3",
    image: "/images/about/about3.png",
    imageAvailable: true,
    fallbackImage: "/images/about/about-fallback.svg",
    alt: "Abstract brand texture in layered shades of gray",
    description: "A tactile brand texture or abstract material study.",
    gradient: "radial-gradient(circle at 72% 68%, #E5E5E5 0, #D6D6D6 30%, #C8C8C8 66%, #BDBDBD 100%)",
    leftVw: 83.385,
    row: 0,
    speed: 30
  },
  {
    id: "about-4",
    image: "/images/about/about4.png",
    imageAvailable: true,
    fallbackImage: "/images/about/about-fallback.svg",
    alt: "Creative workspace with a focused pool of light",
    description: "A creative workspace or campaign production moment.",
    gradient: "radial-gradient(circle at 40% 24%, #FFFFFF 0, #F5F5F5 8%, #E5E5E5 30%, #D6D6D6 70%, #BDBDBD 100%)",
    leftVw: 66.719,
    row: 1,
    speed: -30
  },
  {
    id: "about-5",
    image: "/images/about/about5.png",
    imageAvailable: true,
    fallbackImage: "/images/about/about-fallback.svg",
    alt: "Minimal campaign still life in muted gray tones",
    description: "A minimal still life of product, packaging, or campaign props.",
    gradient: "radial-gradient(circle at 22% 30%, #FFFFFF 0, #E5E5E5 22%, #D6D6D6 52%, #BDBDBD 100%)",
    leftVw: 28.177,
    row: 2,
    speed: 0
  },
  {
    id: "about-6",
    image: "/images/about/about6.png",
    imageAvailable: true,
    fallbackImage: "/images/about/about-fallback.svg",
    alt: "Geometric brand study with soft gray shadows",
    description: "A geometric brand study or close crop of an identity system.",
    gradient: "radial-gradient(circle at 76% 24%, #E5E5E5 0, #D6D6D6 28%, #C8C8C8 65%, #BDBDBD 100%)",
    leftVw: 39.375,
    row: 2,
    speed: 30
  },
  {
    id: "about-7",
    image: "/images/about/about7.png",
    imageAvailable: true,
    fallbackImage: "/images/about/about-fallback.svg",
    alt: "Abstract media visual with a soft silver glow",
    description: "An abstract media or motion frame with a restrained grayscale glow.",
    gradient: "radial-gradient(circle at 70% 70%, #FFFFFF 0, #E5E5E5 24%, #D6D6D6 62%, #BDBDBD 100%)",
    leftVw: 83.385,
    row: 2,
    speed: -30
  }
];

// ─── Trust ────────────────────────────────────────────────────────────────────

export const trustContent = {
  label: "Trusted by 100+ growing brands",
  logos: [
    "Arcwell", "Aster", "Commonform", "Fieldwork", "Mode",
    "Nomad", "Paperline", "Sonder", "Tandem", "Vela"
  ]
} as const;

// ─── Services ─────────────────────────────────────────────────────────────────

export const servicesContent = {
  eyebrow: "Capabilities",
  title: "Build a Strong Growth Engine",
  description:
    "Strategy, creative and distribution managed as one connected operation. Each service can stand alone, but they perform best when the parts share the same commercial goal."
} as const;

export const services: Service[] = [
  {
    id: "seo",
    title: "SEO",
    description: "Technical and content systems designed to compound qualified organic demand.",
    href: "/services#seo",
    icon: Search,
    includes: [
      "Technical site audits",
      "Keyword and intent research",
      "On-page optimization",
      "Content planning",
      "Organic performance tracking"
    ]
  },
  {
    id: "social-media",
    title: "Social Media",
    description: "Channel-native content and distribution that build an audience with intent.",
    href: "/services#social-media",
    icon: Megaphone,
    includes: [
      "Channel strategy",
      "Content calendars",
      "Community management",
      "Social campaign planning",
      "Audience growth reporting"
    ]
  },
  {
    id: "paid-media",
    title: "Paid Media",
    description: "Disciplined acquisition campaigns built around contribution, not vanity metrics.",
    href: "/services#paid-media",
    icon: BarChart3,
    includes: [
      "Media strategy and planning",
      "Campaign setup and management",
      "Audience and keyword testing",
      "Creative performance testing",
      "Spend and results reporting"
    ]
  },
  {
    id: "brand-strategy",
    title: "Brand Strategy",
    description: "Positioning and identity systems that make the right choice feel obvious.",
    href: "/services#brand-strategy",
    icon: Sparkles,
    includes: [
      "Market and audience research",
      "Positioning and messaging",
      "Brand voice principles",
      "Visual identity direction",
      "Brand guidelines"
    ]
  },
  {
    id: "web-design",
    title: "Web Design",
    description: "Fast, focused digital experiences that turn consideration into action.",
    href: "/services#web-design",
    icon: Blocks,
    includes: [
      "Website strategy and structure",
      "UX and conversion planning",
      "Responsive visual design",
      "Landing page design",
      "Design system handoff"
    ]
  },
  {
    id: "content",
    title: "Content",
    description: "A scalable creative engine for campaigns, social media and product launches.",
    href: "/services#content",
    icon: Brush,
    includes: [
      "Content strategy",
      "Editorial planning",
      "Campaign concepts",
      "Copywriting and creative briefs",
      "Content performance review"
    ]
  }
];

export const homeServices: HomeService[] = [
  {
    number: "06",
    slug: "seo",
    title: "SEO",
    includes: [
      "Technical SEO Audit",
      "Keyword and Intent Strategy",
      "On-Page Optimization",
      "Content Strategy",
      "Link Building"
    ],
    // Image: a monochrome magnifying glass above a row of spheres.
    image: "/images/services/service-1.png",
    imageAlt: "Monochrome magnifying glass above a row of spheres"
  },
  {
    number: "05",
    slug: "social-media",
    title: "Social Media Marketing",
    includes: [
      "Channel Strategy",
      "Content Calendar",
      "Community Management",
      "Short-Form Video",
      "Influencer Partnerships"
    ],
    // Image: glossy black speech bubbles on a grayscale background.
    image: "/images/services/service-2.png",
    imageAlt: "Glossy black speech bubbles representing social media conversations"
  },
  {
    number: "04",
    slug: "paid-media",
    title: "Paid Media",
    includes: [
      "Meta and Google Ads",
      "Creative Testing",
      "Audience Strategy",
      "Conversion Tracking",
      "Weekly Reporting"
    ],
    // Image: ascending grayscale bars and an upward arrow.
    image: "/images/services/service-3.png",
    imageAlt: "Ascending grayscale bars beneath an upward arrow"
  },
  {
    number: "03",
    slug: "brand-strategy",
    title: "Brand Strategy",
    includes: [
      "Positioning",
      "Visual Identity",
      "Messaging Systems",
      "Brand Guidelines",
      "Launch Playbooks"
    ],
    // Image: stacked translucent geometric forms on a dark background.
    image: "/images/services/service-4.png",
    imageAlt: "Stacked translucent geometric forms on a dark background"
  },
  {
    number: "02",
    slug: "web-design",
    title: "Web Design and Development",
    includes: [
      "Conversion-Led Design",
      "Next.js Builds",
      "CMS Setup",
      "Speed Optimization",
      "Analytics Setup"
    ],
    // Image: overlapping transparent rectangular outlines.
    image: "/images/services/service-5.png",
    imageAlt: "Overlapping transparent rectangular outlines"
  },
  {
    number: "01",
    slug: "content",
    title: "Content Creation",
    includes: [
      "Campaign Concepts",
      "Photo and Video Production",
      "Copywriting",
      "Motion Graphics",
      "Creative Reviews"
    ],
    // Image: a monochrome camera lens with a play symbol.
    image: "/images/services/service-6.png",
    imageAlt: "Monochrome camera lens with a play symbol"
  }
];

// ─── Results ──────────────────────────────────────────────────────────────────

export const resultsContent = {
  eyebrow: "Measured impact",
  title: "Built around results that matter.",
  description:
    "Clear commercial targets, focused execution and reporting tied to the metrics that move the business."
} as const;

export const resultStatistics: ResultStatistic[] = [
  { value: 250, suffix: "+", label: "Campaigns launched", accessibleValue: "More than 250 campaigns launched" },
  { value: 3.5, suffix: "x", decimals: 1, label: "Average ROI", accessibleValue: "3.5 times average return on investment" },
  { value: 10, prefix: "$", suffix: "M+", label: "Ad spend managed", accessibleValue: "More than 10 million dollars in advertising spend managed" },
  { value: 98, suffix: "%", label: "Client retention", accessibleValue: "98 percent client retention" }
];

// ─── Case studies ─────────────────────────────────────────────────────────────

export const caseStudiesContent = {
  title: "Selected Work That Delivers Results",
  cta: { label: "View All Work", href: "/work" }
} as const;

// Sample project results; replace with verified client data before publishing.
export const caseStudies: CaseStudy[] = [
  {
    slug: "fieldwork",
    title: "Fieldwork",
    category: "SEO • Content",
    result: "+340% organic traffic in 6 months",
    image: "/images/work/work1.png",
    imageAvailable: true,
    fallbackImage: "/images/work/work-placeholder-1.svg",
    imageDescription: "A sculptural growth chart and rising arrow in grayscale.",
    alt: "Monochrome growth chart with ascending bars and an upward arrow",
    tone: "light"
  },
  {
    slug: "aster",
    title: "Aster",
    category: "Paid Media • Creative",
    result: "4.6x blended ROAS at scale",
    image: "/images/work/work2.png",
    imageAvailable: true,
    fallbackImage: "/images/work/work-placeholder-2.svg",
    imageDescription: "Abstract flowing silver and black satin forms.",
    alt: "Abstract flowing satin forms in silver, white and black",
    tone: "dark"
  },
  {
    slug: "sonder",
    title: "Sonder",
    category: "Brand • Web Design",
    result: "Conversion rate up 72% after relaunch",
    image: "/images/work/work3.png",
    imageAvailable: true,
    fallbackImage: "/images/work/work-placeholder-3.svg",
    imageDescription: "A grayscale growth chart with sculptural bars and an arrow.",
    alt: "Grayscale performance chart with rising bars and an upward arrow",
    tone: "light"
  }
];

// ─── Process ──────────────────────────────────────────────────────────────────

export const processSteps: ProcessStep[] = [
  {
    number: "01",
    title: "Discover",
    description:
      "We start with a deep dive into your brand, audience, funnel and data, defining clear goals and spotting the biggest growth gaps.",
    // Ideal image: black-and-white, clean smooth portrait of brand research, with no grain or texture overlay.
    image: "/images/process/process-1.png",
    imageAlt: "Monochrome portrait of brand and audience research"
  },
  {
    number: "02",
    title: "Strategy",
    description:
      "We turn those insights into a channel mix, budget plan and measurement framework, with a roadmap everyone can follow.",
    // Ideal image: black-and-white, clean smooth portrait of a channel and budget plan, with no grain or texture overlay.
    image: "/images/process/process-2.png",
    imageAlt: "Monochrome portrait of a channel and budget planning session"
  },
  {
    number: "03",
    title: "Create",
    description:
      "We craft the campaigns, creative and landing experiences that earn attention and make the next step feel obvious.",
    // Ideal image: black-and-white, clean smooth portrait of campaign creative in production, with no grain or texture overlay.
    image: "/images/process/process-3.png",
    imageAlt: "Monochrome portrait of campaign creative in production"
  },
  {
    number: "04",
    title: "Launch",
    description:
      "We go live in short, tracked cycles, testing hooks, audiences and offers every week so each budget works harder.",
    // Ideal image: black-and-white, clean smooth portrait of a campaign launch in progress, with no grain or texture overlay.
    image: "/images/process/process-4.png",
    imageAlt: "Monochrome portrait of a tracked campaign launch"
  },
  {
    number: "05",
    title: "Scale",
    description:
      "We double down on what the data proves, cut what it does not, and expand into new channels with confidence.",
    // Ideal image: black-and-white, clean smooth portrait of measured growth, with no grain or texture overlay.
    image: "/images/process/process-5.png",
    imageAlt: "Monochrome portrait illustrating measured growth"
  }
];

// ─── Testimonials ─────────────────────────────────────────────────────────────

// Sample data: replace these quotes with approved client testimonials before publishing.
export const portraitsGrayscale = true;

export const testimonials: Testimonial[] = [
  {
    name: "Maya Collins",
    role: "Co-founder",
    company: "Fieldwork",
    quote:
      "Darktech replaced three vendors and still reduced our cost per acquisition. The weekly reporting is the clearest we have ever had.",
    image: null
  },
  {
    name: "Daniel Reyes",
    role: "Head of Growth",
    company: "Aster",
    quote:
      "They treated our ad budget like it was their own money. Creative testing finally had structure, and ROAS followed within two months.",
    image: null
  },
  {
    name: "Priya Nair",
    role: "Founder",
    company: "Sonder",
    quote:
      "The relaunch was the first time our brand, site and ads felt like one system. Conversion rate moved immediately.",
    image: null
  },
  {
    name: "Tom Becker",
    role: "Marketing Lead",
    company: "Mode",
    quote:
      "Our content finally earns its keep. Organic traffic keeps compounding and the team always knows what to publish next.",
    image: null
  },
  {
    name: "Aisha Khan",
    role: "Director",
    company: "Nomad",
    quote:
      "Clear priorities, honest numbers and fast turnarounds. It feels like an in-house team that happens to be brilliant at growth.",
    image: null
  }
];

// ─── Pricing ──────────────────────────────────────────────────────────────────

export const pricingContent = {
  eyebrow: "Pricing",
  title: "One plan per stage of growth.",
  description:
    "No retainer lock-ins beyond 90 days. Cancel or change tier with 30 days' notice.",
  toggle: { monthly: "Monthly", quarterly: "Quarterly" },
  quarterlyDiscount: "Save 15%"
} as const;

export const pricingTiers: PricingTier[] = [
  {
    name: "Starter",
    monthlyPrice: 2500,
    quarterlyPrice: 2125,
    description: "One channel, one clear goal. Ideal for early-stage brands proving traction.",
    highlighted: false,
    cta: "Get started",
    href: "/contact?plan=starter",
    features: [
      { text: "One active channel (SEO or Paid Media)", included: true },
      { text: "Monthly strategy session", included: true },
      { text: "Weekly performance report", included: true },
      { text: "Up to $10,000 managed ad spend", included: true },
      { text: "Creative direction", included: false },
      { text: "Multi-channel orchestration", included: false }
    ]
  },
  {
    name: "Growth",
    monthlyPrice: 5500,
    quarterlyPrice: 4675,
    description: "Two to three channels working as a system. The right tier for scaling D2C brands.",
    highlighted: true,
    cta: "Start growing",
    href: "/contact?plan=growth",
    features: [
      { text: "Up to three active channels", included: true },
      { text: "Bi-weekly strategy sessions", included: true },
      { text: "Weekly performance report + dashboard", included: true },
      { text: "Up to $50,000 managed ad spend", included: true },
      { text: "Creative direction and production", included: true },
      { text: "Multi-channel orchestration", included: false }
    ]
  },
  {
    name: "Scale",
    monthlyPrice: 11000,
    quarterlyPrice: 9350,
    description: "Full-stack growth marketing for ambitious brands ready to move fast across all channels.",
    highlighted: false,
    cta: "Let's talk",
    href: "/contact?plan=scale",
    features: [
      { text: "Unlimited active channels", included: true },
      { text: "Weekly strategy sessions", included: true },
      { text: "Real-time reporting dashboard", included: true },
      { text: "Unlimited managed ad spend", included: true },
      { text: "Full creative production pipeline", included: true },
      { text: "Multi-channel orchestration", included: true }
    ]
  }
];

// ─── Insights ────────────────────────────────────────────────────────────────

// Sample editorial content; replace with approved posts before publishing.
export const insightPosts: InsightPost[] = [
  {
    slug: "creative-testing-doubles-ad-returns",
    category: "Paid Media",
    readTime: "7 Min Read",
    title: "How Creative Testing Doubles Your Return on Ad Spend",
    excerpt:
      "A simple weekly testing system turns scattered ad ideas into a steady stream of winning creative and lower acquisition costs.",
    image: null
  },
  {
    slug: "technical-seo-foundation-for-growth",
    category: "SEO",
    readTime: "8 Min Read",
    title: "Why Technical SEO Is the Foundation of Organic Growth",
    excerpt:
      "Fast pages, clean architecture and clear intent signals help search engines understand your site and send you qualified traffic.",
    image: null
  },
  {
    slug: "brand-that-converts-across-channels",
    category: "Brand Strategy",
    readTime: "6 Min Read",
    title: "Building a Brand That Converts Across Every Channel",
    excerpt:
      "Consistent positioning and messaging make every ad, page and email work together, so each touchpoint builds trust and revenue.",
    image: null
  }
];

// ─── Contact page ─────────────────────────────────────────────────────────────

export const contactImage = {
  image: null as string | null,
  alt: "Darktech studio and team"
};

export const contactCards = [
  {
    icon: "mail",
    value: "hello@darktech.example",
    href: "mailto:hello@darktech.example"
  },
  {
    icon: "phone",
    value: "+1 (555) 014-8820",
    href: "tel:+15550148820"
  },
  {
    icon: "map-pin",
    value: "Visit Our Studio",
    detail: "New York, NY"
  }
] as const;

export const faqContent = {
  title: "Frequently Asked Questions",
  description:
    "Everything you need to know about our process, services, timelines and collaboration."
} as const;

export const faqs: FAQItem[] = [
  {
    question: "What types of clients do you work with?",
    answer:
      "We work with startups and D2C brands that are ready to scale, from early traction to multi-channel growth."
  },
  {
    question: "What services do you offer?",
    answer:
      "SEO, social media marketing, paid media, brand strategy, web design and development, and content creation, managed as one connected system."
  },
  {
    question: "How long before we see results?",
    answer:
      "Paid media shows directional data within 2 to 4 weeks. SEO is a 90-day minimum for meaningful organic movement. We share what to expect at each milestone."
  },
  {
    question: "Do you require long-term contracts?",
    answer:
      "No lock-ins beyond an initial 90-day term. After that you can change or cancel with 30 days' notice."
  },
  {
    question: "How is performance reported?",
    answer:
      "A weekly report with the numbers that matter, plus a monthly strategy session to decide what to double down on."
  },
  {
    question: "Can I bring my own media budget?",
    answer:
      "Yes. You keep full ownership of your ad accounts and spend, and we manage them on your behalf."
  }
];

export const ctaCards: CTACard[] = [
  { id: "cta-1", size: "tall", image: null, alt: "Campaign creative" },
  { id: "cta-2", size: "short", image: null, alt: "Brand imagery" },
  { id: "cta-3", size: "tall", image: null, alt: "Digital campaign" },
  { id: "cta-4", size: "tall", image: null, alt: "Studio production" },
  { id: "cta-5", size: "short", image: null, alt: "Creative direction" },
  { id: "cta-6", size: "tall", image: null, alt: "Growth campaign" }
];

// ─── Footer ───────────────────────────────────────────────────────────────────

export const footerContent = {
  newsletterHeading:
    "Sign up for our newsletter to get latest insights and updates"
} as const;

// Sample footer navigation and social links; replace any placeholder destinations before launch.
export const footerColumns: FooterColumn[] = [
  {
    heading: "Main Pages",
    links: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Services", href: "/services" },
      { label: "Work", href: "/work" },
      { label: "Contact", href: "/contact" }
    ]
  },
  {
    heading: "Company",
    links: [
      { label: "Our Process", href: "/#process" },
      { label: "Testimonials", href: "/#testimonials" },
      { label: "Insights", href: "/#insights" },
      { label: "FAQ", href: "/contact#faq" }
    ]
  },
  {
    heading: "Services",
    links: [
      { label: "SEO", href: "/services#seo" },
      { label: "Social Media Marketing", href: "/services#social-media" },
      { label: "Paid Media", href: "/services#paid-media" },
      { label: "Brand Strategy", href: "/services#brand-strategy" },
      {
        label: "Web Design and Development",
        href: "/services#web-design"
      },
      { label: "Content Creation", href: "/services#content" }
    ]
  }
];

export const footerSocialLinks: FooterSocialLink[] = [
  { network: "Facebook", href: "https://facebook.com" },
  { network: "X", href: "https://x.com" },
  { network: "Instagram", href: "https://instagram.com" },
  { network: "LinkedIn", href: "https://linkedin.com" }
];

// Re-export Check so pricing component can import it from data.ts alongside the icon array
export { Check };
