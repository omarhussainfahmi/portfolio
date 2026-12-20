import type { Project } from './projects';

export const mirfaq: Project = {
  id: 'mirfaq',
  slug: 'mirfaq',
  title: 'Mirfaq',
  category: 'Bilingual commerce and booking platform',
  description:
    'A bilingual pet store and clinic where customers can check branch stock, book care and manage visits in Jeddah.',
  longDescription:
    'I built Mirfaq around two Jeddah branches. Customers can check which branch has a carrier in stock, book a vet visit and keep reminders for each pet. The same platform supports a shop, a clinic or both in Arabic and English.',
  status: 'Protected demo · Simulated payments',
  technologies: [
    'Next.js',
    'TypeScript',
    'ASP.NET Core 10',
    'C#',
    'SQL Server',
    'Firebase Authentication',
    'Playwright',
  ],
  cardTechnologies: ['Next.js', 'TypeScript', 'ASP.NET Core 10', 'SQL Server'],
  image: '/images/mirfaq-home.webp',
  cardImage: '/images/mirfaq-home.webp',
  gallery: [
    {
      src: '/images/mirfaq-home.webp',
      alt: 'Storefront and clinic booking on the Jeddah beachfront',
      caption: 'Storefront and clinic booking on the Jeddah beachfront',
    },
    {
      src: '/images/mirfaq-dark-ar.webp',
      previewLabel: 'Arabic dark mode',
      alt: 'Arabic homepage in dark mode with mirrored navigation',
      caption: 'Arabic homepage in dark mode with mirrored navigation',
    },
    {
      src: '/images/mirfaq-walking.webp',
      previewLabel: 'Walking kit',
      alt: 'Interactive walking kit with the harness selected',
      caption: 'Interactive walking kit with the harness selected',
    },
    {
      src: '/images/mirfaq-carrier.webp',
      alt: 'Sliding layers reveal the carrier handles, mesh and base',
      caption: 'Sliding layers reveal the carrier handles, mesh and base',
    },
    {
      src: '/images/mirfaq-featured.webp',
      alt: 'Shop by pet and browse featured products',
      caption: 'Shop by pet and browse featured products',
    },
    {
      src: '/images/mirfaq-catalog.webp',
      alt: 'Search, filters and sorting for 16 products',
      caption: 'Search, filters and sorting for 16 products',
    },
    {
      src: '/images/mirfaq-catalog-grid.webp',
      alt: 'Product prices, favorites and quick add buttons',
      caption: 'Product prices, favorites and quick add buttons',
    },
    {
      src: '/images/mirfaq-brush.webp',
      alt: 'Grooming brush gallery and stock by branch',
      caption: 'Grooming brush gallery and stock by branch',
    },
    {
      src: '/images/mirfaq-bag.webp',
      alt: 'Shopping bag with four items and a subtotal in riyals',
      caption: 'Shopping bag with four items and a subtotal in riyals',
    },
    {
      src: '/images/mirfaq-clinic.webp',
      alt: 'Al Rawdah clinic and links to the veterinary team',
      caption: 'Al Rawdah clinic and links to the veterinary team',
    },
    {
      src: '/images/mirfaq-consultations.webp',
      alt: 'Nine veterinary consultations with fees and duration',
      caption: 'Nine veterinary consultations with fees and duration',
    },
    {
      src: '/images/mirfaq-booking.webp',
      alt: 'Choosing a branch, consultation and veterinarian',
      caption: 'Choosing a branch, consultation and veterinarian',
    },
    {
      src: '/images/mirfaq-care.webp',
      alt: 'Grooming, boarding, daycare and training prices',
      caption: 'Grooming, boarding, daycare and training prices',
    },
    {
      src: '/images/mirfaq-boarding.webp',
      alt: 'Overnight boarding with a nightly rate',
      caption: 'Overnight boarding with a nightly rate',
    },
    {
      src: '/images/mirfaq-dates.webp',
      alt: 'Check-in and checkout dates in Jeddah time',
      caption: 'Check-in and checkout dates in Jeddah time',
    },
    {
      src: '/images/mirfaq-branches.webp',
      alt: 'Opening hours and services at both Jeddah branches',
      caption: 'Opening hours and services at both Jeddah branches',
    },
    {
      src: '/images/mirfaq-sign-in.webp',
      alt: 'Google, email and demo sign-in options',
      caption: 'Google, email and demo sign-in options',
    },
    {
      src: '/images/mirfaq-account-ar.webp',
      alt: 'Arabic account overview with a saved shopping bag',
      caption: 'Arabic account overview with a saved shopping bag',
    },
    {
      src: '/images/mirfaq-pets-ar.webp',
      alt: 'Right-to-left pet profile form',
      caption: 'Right-to-left pet profile form',
    },
    {
      src: '/images/mirfaq-visits-ar.webp',
      alt: 'Confirmed consultation with reschedule and cancel actions',
      caption: 'Confirmed consultation with reschedule and cancel actions',
    },
    {
      src: '/images/mirfaq-reminders-ar.webp',
      alt: 'Visit reminder and form for a new reminder',
      caption: 'Visit reminder and form for a new reminder',
    },
    {
      src: '/images/mirfaq-notebook.webp',
      alt: 'Pet notebook, membership and welcome offer',
      caption: 'Pet notebook, membership and welcome offer',
    },
    {
      src: '/images/mirfaq-journal.webp',
      alt: 'Journal articles on first visits and walking gear',
      caption: 'Journal articles on first visits and walking gear',
    },
    {
      src: '/images/mirfaq-footer.webp',
      alt: 'Newsletter signup, customer support and language preferences',
      caption: 'Newsletter signup, customer support and language preferences',
    },
    {
      src: '/images/mirfaq-kitten-ar.webp',
      alt: 'Arabic cat collection with a featured carrier',
      caption: 'Arabic cat collection with a featured carrier',
    },
    {
      src: '/images/mirfaq-vet-ar.webp',
      alt: 'Arabic clinic banner with a booking shortcut',
      caption: 'Arabic clinic banner with a booking shortcut',
    },
  ],
  galleryInvite:
    'These screenshots show the latest demo. Vercel access is required. Use fictional details only. The public showcase above is open for browsing.',
  liveUrl: 'https://mirfaq-coast.vercel.app/en',
  liveUrlAr: 'https://mirfaq-coast.vercel.app/ar',
  liveLabel: 'Protected demo',
  githubUrl: 'https://github.com/omarhussainfahmi/mirfaq',
  privateRepository: true,
  featured: true,
  caseStudy: '/case-studies/mirfaq',
  features: [
    'Arabic and English layouts, light and dark themes, and reduced motion',
    'Interactive walking kit, layered carrier view, swipe and zoom, and branch stock',
    'Veterinary visits, grooming, boarding, daycare and training in Jeddah time',
    'Pet profiles, reminders, appointments, saved items and order history',
    'Configurable branding and separate staff permissions for each branch',
  ],
  technical: [
    'Next.js serves the storefront on Vercel. The ASP.NET Core API on MonsterASP checks branch stock, prices and appointment holds in SQL Server.',
    'Firebase supports email and Google sign-in. The API verifies identity before opening a session.',
    'The protected demo supports customer bookings and simulated checkout. Staff tools stay restricted. The public showcase is browse-only.',
  ],
  evidence: [
    { label: 'Protected demo in English', url: 'https://mirfaq-coast.vercel.app/en' },
    { label: 'Protected demo in Arabic', url: 'https://mirfaq-coast.vercel.app/ar' },
    { label: 'Public showcase in English', url: 'https://mirfaq-by-omar.vercel.app/en/showcase' },
    { label: 'Public showcase in Arabic', url: 'https://mirfaq-by-omar.vercel.app/ar/showcase' },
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
    'Customers can explore a walking kit by selecting individual items or slide the layers of a travel carrier apart. Product photos support swipe and zoom. Choosing a branch shows its stock. At checkout the API recalculates delivery or pickup, discounts and tax. Expired quotes need a refresh, and SQL allocates the last unit to only one order.',
  ],
  [
    'Booking, scheduling, and care services',
    'The booking flow combines branch hours, practitioner shifts, service duration, buffers, closures, and dated exceptions in Jeddah time. A temporary hold protects the selected slot while a customer completes intake. SQL serializes competing holds, and rescheduling replaces the old slot atomically. If a slot is taken, the page refreshes availability while preserving the other choices. Instant and request-only services follow different approval paths. The combined demo also models grooming, boarding, daycare, and training with their own capacity rules.',
  ],
  [
    'Pet owner portal and staff operations',
    'Owners can add pets, change appointments and track reminders and orders. In the full application, staff can handle reception, inventory, fulfillment and refunds. Role and branch checks protect records. I kept those tools separate from the customer demo.',
  ],
  [
    'Security and integration boundaries',
    'Firebase handles Google sign-in, email verification and password recovery. The bilingual completion page returns customers to the matching sign-in screen. The API verifies the identity independently before creating a session and checks ownership before returning pet records. I tested account linking, orders and appointment confirmations with simulated payments.',
  ],
  [
    'Phase 3: Reliability and recovery',
    'The December release passed 84 browser journeys and 12 visual checks. An isolated run also covered 21 API tests and 38 integration checks. I tested competing requests for stock and appointments, then restored a database backup and checked that an owner could retrieve an order and an appointment.',
  ],
  [
    'Bilingual design and accessibility',
    'Switching to Arabic reverses navigation and keeps the current route. I tested focus after search, keyboard control of product layers and reduced motion. Across 112 axe scans, the selected rules flagged no violations. All 80 overflow checks passed at 200% text size. VoiceOver announced story changes in both languages on iPhone. Android TalkBack still needs a device check.',
  ],
  [
    'Mobile performance and tradeoffs',
    'I used responsive images and kept the product controls clear of the mobile purchase bar. In a cold-load mobile lab run before the last release edits, median Largest Contentful Paint was 1.116 seconds in Arabic and 1.132 seconds in English. These numbers describe the test setup. Visitor performance depends on the device and connection.',
  ],
  [
    'Development history and what reviewers can try',
    'The gallery follows the protected Coastal release from the storefront to an appointment and its reminder. Reviewers with Vercel access can try the customer flow using fictional details. Payments are simulated. The earlier public showcase lets anyone browse business profiles in either language. Source code and staff tools remain private.',
  ],
  [
    'What remains before a merchant launch',
    'A merchant deployment needs a dedicated database, protected key storage, monitoring, a restore drill on the target host, approved bilingual content, and real branch and practitioner details. The merchant also needs to confirm payment-provider eligibility, settlement, refunds, and applicable tax and invoicing requirements. Real-device accessibility and hosted performance checks are part of that final acceptance.',
  ],
] as const;
