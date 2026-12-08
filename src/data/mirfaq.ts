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
      src: '/images/mirfaq-home.webp',
      alt: 'Mirfaq English homepage',
      caption: 'English storefront homepage.',
    },
    {
      src: '/images/mirfaq-showcase.webp',
      alt: 'Mirfaq showcase with business and appearance controls',
      caption: 'Switch between the store, clinic, and combined business profiles.',
    },
    {
      src: '/images/mirfaq-clinic-ar.webp',
      alt: 'Arabic veterinary clinic page with right-to-left navigation',
      caption: 'The clinic experience in Arabic.',
    },
    {
      src: '/images/mirfaq-shop-mobile.webp',
      alt: 'Mirfaq shop catalog on a phone-sized viewport',
      caption: 'The shop catalog on mobile.',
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
    'Phase 1: Research and planning',
    'The brief was to adapt one product to a pet shop, clinic, or combined care center in Jeddah. I translated the research into a product specification, bilingual route inventory, Figma direction, design tokens, architecture, and API contracts. The resulting 90 screen families gave the implementation and QA phases a shared scope.',
  ],
  [
    'Phase 2: Retail and veterinary workflows',
    'The Next.js frontend handles bilingual navigation and keeps in-progress form state through a language switch. The ASP.NET Core API and SQL Server handle catalog variants, inventory allocation, delivery and pickup quotes, and order persistence. Veterinary workflows cover branch and practitioner availability, temporary appointment holds, rescheduling, and cancellation.',
  ],
  [
    'Customer and staff operations',
    'Owners can manage pet profiles and view released records, reminders, and orders. Staff tools handle tasks such as inventory updates, booking requests, refunds, and clinical release. Business profiles support three operating modes and independently saved appearance settings. The brand editor can preview, publish, and restore an earlier version.',
  ],
  [
    'Security and provider integrations',
    'The application checks staff permissions on administrative requests and scopes owner records to their account. The release tests covered revoked sessions, verification expiry, and owner-only record access. Pet-photo uploads check size, declared type, and file signature. Google and Apple sign-in, SMS verification, transactional email, and Stripe-hosted checkout have adapters and local tests. Live provider activation and settlement require a configured merchant environment.',
  ],
  [
    'Phase 3: QA and recovery',
    'The December 7 release report recorded 48 browser tests, 19 SQL-backed API test groups, and 38 provider fixture checks passing. Browser checks covered checkout and receipts, bilingual form state, booking and cancellation, staff changes, and brand rollback. A restore drill recovered an order and appointment, compared 12 tables, and checked protection on staff access.',
  ],
  [
    'Responsive design and accessibility',
    'The release checked 90 screen families in two languages at three widths, for 540 route, direction, and layout checks. A further 222 views exercised business profiles, themes, and appearance settings. The 22 sampled views had zero axe violations under the selected WCAG A/AA rules. Physical-device screen-reader testing remains a launch task.',
  ],
  [
    'Performance and tradeoffs',
    'Responsive artwork reduced the tested mobile campaign image transfer from 57 KiB to 27 KiB. In throttled local Chromium runs, median homepage LCP improved from 1.608 s to 1.228 s in Arabic and 1.616 s to 1.104 s in English. Some language switches took longer after the change, so interaction latency still needs profiling and hosted field measurements.',
  ],
  [
    'Release history and reviewer access',
    'The project progressed from research and a design handoff, through full-stack implementation and bilingual browser regression checks, to Phase 3 optimization and QA. The public Vercel showcase demonstrates the interface with fictional data. The full application, automated tests, verification reports, security implementation, and commit history are in a private GitHub repository. Contact me for a source or test walkthrough.',
  ],
] as const;
