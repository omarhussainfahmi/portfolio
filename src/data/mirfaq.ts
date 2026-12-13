import type { Project } from './projects';

export const mirfaq: Project = {
  id: 'mirfaq',
  slug: 'mirfaq',
  title: 'Mirfaq',
  category: 'Bilingual commerce and booking platform',
  description:
    'An Arabic-first pet shop and veterinary clinic with a shared platform for shopping, appointments, and staff operations.',
  longDescription:
    'Mirfaq is a bilingual pet commerce and veterinary demo for Jeddah. I took it from research and a design handoff through a full-stack implementation, release testing, and a public interactive showcase.',
  status: 'Public showcase and local full-stack demo',
  technologies: ['Next.js', 'TypeScript', 'ASP.NET Core 10', 'C#', 'SQL Server', 'Playwright'],
  cardTechnologies: ['Next.js', 'TypeScript', 'ASP.NET Core 10', 'SQL Server'],
  image: '/images/mirfaq-home.webp',
  cardImage: '/images/mirfaq-home.webp',
  gallery: [
    {
      src: '/images/mirfaq-sign-in.webp',
      alt: 'English sign-in screen with empty credentials fields and Google and Apple options',
      caption: 'Customer sign-in screen with email and provider options.',
    },
    {
      src: '/images/mirfaq-account-ar.webp',
      previewLabel: 'Arabic account',
      alt: 'Arabic guest account overview with empty pet, appointment, order, and favorites summaries',
      caption: 'Arabic account overview in a guest browser session.',
    },
    {
      src: '/images/mirfaq-catalog.webp',
      previewLabel: 'Shop',
      alt: 'English shop catalog with search, category filters, and four product cards',
      caption: 'English storefront catalog with search, filters, and sorting.',
    },
    {
      src: '/images/mirfaq-catalog-grid.webp',
      alt: 'Eight English catalog products with SAR prices and pagination controls',
      caption: 'More of the product catalog, including prices, favorites, and pagination.',
    },
    {
      src: '/images/mirfaq-clinic-services-ar.webp',
      alt: 'Arabic right-to-left veterinary service list with prices in Saudi riyals',
      caption: 'Veterinary services and pricing in Arabic.',
    },
    {
      src: '/images/mirfaq-care-services-ar.webp',
      alt: 'Arabic care services page with grooming, boarding, daycare, and training',
      caption: 'Arabic care services overview.',
    },
    {
      src: '/images/mirfaq-branches-ar.webp',
      alt: 'Arabic branch cards for Al Rawdah and Al Zahra with operating hours',
      caption: 'Demo branch directory with operating hours in Jeddah time.',
    },
  ],
  galleryInvite:
    'Open Mirfaq to explore the bilingual storefront and try the business profiles yourself.',
  liveUrl: 'https://mirfaq-by-omar.vercel.app/en/showcase',
  githubUrl: 'https://github.com/omarhussainfahmi/mirfaq',
  privateRepository: true,
  featured: true,
  caseStudy: '/case-studies/mirfaq',
  features: [
    'Arabic and English storefronts with RTL and LTR layouts',
    'Catalog, variants, persistent bag, delivery and pickup, and orders',
    'Branch and practitioner scheduling, appointment holds, and rescheduling',
    'Pet profiles, released records, reminders, and staff workspaces',
    'Three business profiles with bilingual branding, publishing, and rollback',
  ],
  technical: [
    'Next.js and TypeScript provide the bilingual interface. ASP.NET Core 10 and SQL Server handle the local demo workflows and persistence.',
    'Automated checks cover API behavior, provider fixtures, and customer and staff journeys in Chromium and WebKit.',
    'The public showcase uses fictional data and disables checkout, booking submissions, and account actions.',
  ],
  evidence: [
    { label: 'English interactive showcase', url: 'https://mirfaq-by-omar.vercel.app/en/showcase' },
    { label: 'Arabic interactive showcase', url: 'https://mirfaq-by-omar.vercel.app/ar/showcase' },
  ],
};

export const mirfaqCaseSections = [
  [
    'Phase 1: Research and design',
    'Mirfaq began with a Jeddah business brief: one product should serve a pet shop, a veterinary clinic, or a combined care center. I used the research to define the retail, booking, and staff workflows, then mapped 90 screen families across guest, customer, and staff roles. The handoff included a sitemap, Arabic and English requirements, Figma designs, three visual directions, reusable design tokens, a data model, and API contracts. Saudi riyal pricing, local delivery districts, Jeddah opening hours, and right-to-left navigation informed the design from the start.',
  ],
  [
    'Phase 2: Application architecture',
    'I built the bilingual interface with Next.js and TypeScript, the service API with ASP.NET Core 10 and C#, and persistence with SQL Server. The API owns transaction rules and permissions. The three local demonstration profiles use separate databases and fictional seed data, so orders and appointments persist independently. SQL migrations and repeatable seed scripts make the demo reproducible. The storefront preserves the current route and supported workflow selections when switching languages.',
  ],
  [
    'From product search to order fulfillment',
    'The SQL-backed catalog supports Arabic and English search, filtering, sorting, pagination, and variant selection. Returning from a product restores the catalog position and keyboard focus. Checkout builds a server-side quote from the chosen branch, stock, fulfillment method, district, promotion, and tax. An expired quote must be refreshed, and atomic stock allocation prevents two customers from buying the last unit. In the seeded demo, the medium carrier costs SAR 115.00 and Al Rawdah delivery adds SAR 11.50. The receipt shows a SAR 126.50 total that includes SAR 16.50 VAT. Staff can move orders through fulfillment, and finance roles can review and settle refunds.',
  ],
  [
    'Booking, scheduling, and care services',
    'The booking flow combines branch hours, practitioner shifts, service duration, buffers, closures, and dated exceptions in Jeddah time. A temporary hold protects the selected slot while a customer completes intake. SQL serializes competing holds, and rescheduling replaces the old slot atomically. If a slot is taken, the page refreshes availability while preserving the other choices. Instant and request-only services follow different approval paths. The combined demo also models grooming, boarding, daycare, and training with their own capacity rules.',
  ],
  [
    'Pet owner portal and staff operations',
    'Owners can manage pet profiles, appointments, reminders, and orders. Owner observations stay separate from clinical notes, which treating staff can explicitly release or retract. Staff workspaces include reception and booking queues, inventory adjustments, order fulfillment, refunds, and notification retries. Role and branch checks scope what each staff member can see or change. The separate business profiles let reviewers try the shop, clinic, and combined experiences. Staff can preview, publish, and roll back changes to bilingual branding and storefront content.',
  ],
  [
    'Security and integration boundaries',
    'The API checks authorization on administrative requests and verifies ownership before returning private pet records. Release checks exercised revoked sessions, expired verification challenges, owner-only access, and staff MFA. Pet-photo uploads validate the request size, declared type, and file signature. The application includes adapters for Google and Apple sign-in, Twilio Verify, Resend email, and Stripe-hosted retail checkout with signed webhook events. Local fixtures exercise these integrations, including duplicate and delayed events. Real delivery and settlement require configured provider accounts and sandbox verification.',
  ],
  [
    'Phase 3: Reliability and recovery',
    'The December 7 release report records 48 applicable browser tests passing across desktop Chromium, mobile Chromium, and mobile WebKit, alongside 19 SQL-backed API test groups and 38 provider fixture checks. Coverage includes competing stock allocation and booking holds, quote expiry, declined payments, cancellation and rescheduling, language-switch state, staff changes, and brand rollback. The restore drill loaded a backup into a fresh QA database, compared 12 tables in both directions, and confirmed that a recovered owner could open the demo order and appointment.',
  ],
  [
    'Bilingual design and accessibility',
    'I checked 90 mapped screen families in two languages at three widths, for 540 route, direction, and layout checks. Another 222 views covered the three business profiles, three visual directions, light and dark appearance, and a 200% text-size sample. The release audit found zero axe violations under the selected WCAG A/AA rules on 22 sampled views, including checkout and booking. The visible bilingual language label is exposed to voice-control and screen-reader software. Physical-device VoiceOver and TalkBack checks remain part of launch acceptance.',
  ],
  [
    'Mobile performance and tradeoffs',
    'Responsive artwork cut the measured campaign image transfer from 57 KiB to 27 KiB. On a local production build, six cold Chromium traces used a 390 × 844 viewport, 4× CPU throttling, 70 ms latency, and a 1.6 Mbit/s download limit. Median homepage Largest Contentful Paint dropped from 1.608 s to 1.228 s in Arabic and from 1.616 s to 1.104 s in English. The sampled collection-to-clinic scroll added no layout shift. Language switches could still feel slower under throttling, so interaction latency needs further profiling and real-world measurement.',
  ],
  [
    'Development history and what reviewers can try',
    'The work progressed from the research and design handoff to the bilingual foundation, then retail, clinic, owner and staff workflows, reusable branding, and release verification. The public Vercel showcase lets reviewers explore the catalog, clinic, and business modes in Arabic or English using fictional data. It disables checkout, booking submissions, and account actions. The private repository contains the full implementation, test suites, verification reports, and commit history. Use the source walkthrough link to request a review of those materials.',
  ],
  [
    'What remains before a merchant launch',
    'A merchant deployment needs a dedicated database, protected key storage, monitoring, a restore drill on the target host, approved bilingual content, and real branch and practitioner details. The merchant also needs to confirm payment-provider eligibility, settlement, refunds, and applicable tax and invoicing requirements. Real-device accessibility and hosted performance checks are part of that final acceptance.',
  ],
] as const;
