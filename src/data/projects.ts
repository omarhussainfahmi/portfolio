import { mirfaq, mirfaqCaseSections } from './mirfaq';
import { stocklumo, stocklumoCaseSections } from './stocklumo';

export interface GalleryImage {
  kind?: 'screenshot' | 'wireframe';
  src: string;
  previewLabel?: string;
  alt: string;
  caption: string;
}
export interface Project {
  id: string;
  slug: string;
  title: string;
  description: string;
  longDescription: string;
  dates?: string;
  technologies: string[];
  cardTechnologies?: string[];
  category: string;
  image?: string;
  cardImage?: string;
  gallery: GalleryImage[];
  galleryInvite?: string;
  liveUrl?: string;
  liveUnavailable?: boolean;
  githubUrl: string;
  privateRepository?: boolean;
  videoUrl?: string;
  videoEmbedUrl?: string;
  documentationUrl?: string;
  featured: boolean;
  caseStudy?: string;
  features: string[];
  status: string;
  technical: string[];
  evidence?: { label: string; url: string }[];
  challenges?: { title: string; body: string }[];
  futureImprovements?: { title: string; body: string }[];
}
export const projects: Project[] = [
  stocklumo,
  mirfaq,
  {
    id: 'next-chapter',
    cardTechnologies: ['HTML', 'PHP', 'MySQL', 'Google Books API'],
    slug: 'next-chapter',
    title: 'Next Chapter',
    description:
      'Search Google Books, build reading lists and discover recommendations from other readers.',
    longDescription:
      'Next Chapter is a University of Jordan graduation project that brings book search, reader ratings, reviews, and personal reading lists into one website. Readers can explore titles from Google Books, choose their favorite genres, and discover suggestions from the community.',
    dates: 'Feb 2025 - Jun 2025',
    technologies: ['PHP', 'JavaScript', 'MySQL', 'Google Books API', 'Bootstrap 5', 'HTML', 'CSS'],
    category: 'Full-stack web application',
    image: '/images/next-chapter-cover.webp',
    gallery: [
      {
        src: '/images/next-chapter-welcome.webp',
        alt: 'Open book beside the sign-up and sign-in buttons',
        caption: 'Readers can create an account or sign in from the landing page.',
      },
      {
        src: '/images/next-chapter-features.webp',
        alt: 'Four cards introducing Next Chapter’s features',
        caption:
          'Readers can discover books by genre or through other readers and organize them in a digital library.',
      },
      {
        src: '/images/next-chapter-sign-in.webp',
        alt: 'Email and password fields on the left page of an open book',
        caption: 'The sign-in form and registration prompt sit on facing pages.',
      },
      {
        src: '/images/next-chapter-interests.webp',
        alt: 'Topic picker with three interests selected',
        caption: 'New readers can choose up to six topics to personalize their recommendations.',
      },
      {
        src: '/images/next-chapter-home.webp',
        alt: 'Next Chapter welcome screen with a desk lamp and bookshelves',
        caption: 'The reader’s home page links to personalized recommendations.',
      },
      {
        src: '/images/next-chapter-genres.webp',
        alt: 'Six genre tiles including science, fiction and art',
        caption: 'Readers can browse by subject without knowing a book’s title.',
      },
      {
        src: '/images/next-chapter-recommendations.webp',
        alt: 'Four recommended book covers with author names and star ratings',
        caption: 'Readers can compare suggested titles and ratings side by side.',
      },
      {
        src: '/images/next-chapter-reviews.webp',
        alt: 'A reader’s review beside the cover of Watching Game of Thrones',
        caption: 'Community reviews pair a reader’s comment with the book’s details.',
      },
      {
        src: '/images/next-chapter-search.webp',
        alt: 'Book search field over a handwritten page',
        caption: 'Readers can search the Google Books catalog directly.',
      },
      {
        src: '/images/next-chapter-profile.webp',
        alt: 'Reader profile with five reading list totals',
        caption: 'The profile shows how many books are on each of the five lists.',
      },
      {
        src: '/images/next-chapter-book.webp',
        alt: 'Oliver Twist cover, publication details, ratings and reading list controls',
        caption: 'Readers can preview a book, mark it as a favorite or add it to a reading list.',
      },
      {
        kind: 'wireframe',
        src: '/images/next-chapter-wireframe.webp',
        alt: 'Next Chapter homepage wireframe from the project repository',
        caption:
          'Original low-fidelity homepage wireframe from the project repository - not a production screenshot.',
      },
    ],
    liveUrl: 'https://nextchapter-53bl2.ondigitalocean.app',
    liveUnavailable: true,
    githubUrl: 'https://github.com/qus0i/Graduation-project',
    videoUrl: 'https://lnkd.in/p/evh-tuQV',
    videoEmbedUrl: 'https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7346077985780723713',
    documentationUrl:
      'https://omar-hussain-fahmi-portfolio.pages.dev/documents/next-chapter-documentation.docx',
    featured: true,
    caseStudy: '/case-studies/next-chapter',
    features: [
      'Book search and genre exploration',
      'Five reading lists: Favorites, Library, Open Cover, Closed Cover, and Dusty Shelves',
      'Registration, genre preferences, profile photos, and password reset',
      'Community ratings, comments, and random reader recommendations',
      'Google Books API integration',
    ],
    status: 'Graduation project',
    technical: [
      'PHP backend with HTML, CSS, and JavaScript frontend.',
      'MySQL stores account data, genre preferences, reading lists, ratings, and comments; the report describes Railway hosting.',
      'The report documents PHP sessions, account updates, and email-based password reset.',
      'Discovery combines selected genres with random suggestions drawn from books rated and reviewed by readers.',
    ],
  },
  {
    id: 'asp-net-project',
    cardTechnologies: ['C#', 'ASP.NET Core MVC', '.NET 8', 'Razor'],
    slug: 'asp-net-project',
    title: 'ASP.NET Project - Full Dummy Sample',
    description:
      'An MVC learning project with a runnable validation flow and separate data-access exercises.',
    longDescription:
      'I built a .NET 8 learning sample to trace how Razor forms reach an MVC controller. The runnable site validates fictional input. Separate exercises explore service contracts, repositories and Entity Framework Core.',
    technologies: [
      'C#',
      'ASP.NET Core MVC',
      '.NET 8',
      'Razor',
      'Entity Framework Core',
      'SQL Server',
    ],
    category: 'Backend & MVC sample',
    caseStudy: '/case-studies/asp-net-project',
    gallery: [],
    githubUrl: 'https://github.com/omarhussainfahmi/ASP.NET-project-Full-dummy-sample-',
    featured: true,
    features: [
      'MVC form validation and a confirmation page',
      'Razor views and reusable Grid ViewComponent',
      'Service and repository layers',
      'Custom action, authorization, exception, resource, and result filters',
      'JWT-related service and DTO files',
      'CRUDTests project and Rotativa PDF integration',
    ],
    status: 'Learning sample',
    technical: [
      'firstASPnet.csproj targets net8.0.',
      'The runnable demo needs no database. Separate Entity Framework exercises illustrate SQL Server data access.',
      'The README documents JWT-related components; end-to-end authentication behavior has not been verified.',
      'The UI uses Razor views with a wwwroot stylesheet.',
      'Local test run at f0289bb on .NET 8 passed all 17 tests. The country service in the tests is a stand-in.',
    ],
    challenges: [
      {
        title: 'Keeping each layer responsible for one job',
        body: 'An MVC sample becomes harder to follow when controllers validate business rules, query the database, and prepare the response in the same method. The service and repository structure creates a useful design exercise: decide where each rule belongs, then keep that boundary consistent across create, edit, and delete operations. A good result is a controller that explains the request flow without duplicating the underlying business logic.',
      },
      {
        title: 'Handling invalid input without losing the user’s work',
        body: 'CRUD screens need more than a successful save. Missing records, invalid fields, and failed updates should lead to clear feedback while preserving useful form values. The challenge is to make service validation, exceptions, and Razor validation messages agree, so the same problem does not produce different behavior depending on where it is caught.',
      },
      {
        title: 'Understanding the request pipeline',
        body: 'This sample brings several filter types together with exception middleware. That makes execution order and responsibility an important learning challenge: which component can stop a request, which can change its result, and which handles an error? Mapping one request through the pipeline helps avoid duplicated error handling and unexpected responses.',
      },
      {
        title: 'Connecting reusable components to realistic workflows',
        body: 'The grid component and PDF export introduce a consistency problem beyond basic CRUD. A filtered list on screen and an exported report should describe the same records, sorting, and field labels. Sharing a clear response model is a useful way to keep these views aligned without coupling the UI directly to database entities.',
      },
    ],
    futureImprovements: [
      {
        title: '1. Make the sample easy to run and review',
        body: 'Document the database setup, configuration keys, migrations, and a small set of fictional seed records. Add a short walkthrough showing create, edit, validation, and export. A repeatable setup would let another developer evaluate the project without guessing which local settings are required.',
      },
      {
        title: '2. Test complete workflows and failure paths',
        body: 'Build on the existing test project with integration tests that exercise requests through the application and a disposable database. Prioritize invalid submissions, missing IDs, failed updates, access-denied responses, and export consistency. Add a CI check that restores, builds, and runs these tests on each change, with the result visible in the repository.',
      },
      {
        title: '3. Define and verify access rules',
        body: 'Turn authentication-related components into a clearly documented access model: who may view, create, edit, or delete records? Add tests for anonymous requests, expired credentials, and insufficient permissions. Review secret storage and form protection as part of that work. These are proposed verification tasks, not claims that the current sample provides a complete security solution.',
      },
      {
        title: '4. Improve the experience as data grows',
        body: 'Explore server-side pagination, stable sorting, and search filters for larger lists. Measure query time and returned data before deciding whether indexing or query changes are needed. Keep filters when moving between pages and use the same selection rules for exports, so performance improvements do not change the user’s expectations.',
      },
      {
        title: '5. Prepare a maintainable demonstration release',
        body: 'Review overlapping contracts and models, document the purpose of each layer, and remove examples that no longer serve the main workflow. Add structured error logging and a repeatable deployment process. A hosted demo with fictional data, clear reset behavior, and a concise architecture walkthrough would make the sample more useful to both learners and reviewers.',
      },
    ],
  },
];
export const caseSections = [
  [
    'The project',
    'Next Chapter was built by a four-person University of Jordan team as a book discovery and review platform. The idea was to bring the browsing experience of a media catalogue to books, with search, book details, reader feedback, and personal collections in one place.',
  ],
  [
    'My contribution',
    'The project schedule assigns me responsibility for defining the objectives, designing system functionality, and testing the system with users. I also shared interface design with Malek. Development and delivery were team efforts with Qusai, Malek, and Ahmad. These responsibilities are recorded in section 1.8 of the project report.',
  ],
  [
    'The problem and planning',
    'The team wanted to make it easier for readers to choose a book and keep track of their reading. Planning compared Goodreads and LibraryThing and focused on connecting discovery, ratings, reviews, and lists through a consistent interface. The report includes stakeholder interview prompts with sample answers, questionnaires, functional requirements, wireframes, and system diagrams (chapters 2 to 4).',
  ],
  [
    'From sign-up to discovery',
    'New readers create an account, select six genres, and can upload a profile photo or keep a default image. The home page uses these preferences to organize book browsing. Readers can search by title, author, or genre, open a book for more detail, and save it to a personal list. The documented onboarding and user manual show this flow in sections 4.5 and 6.5.',
  ],
  [
    'Reading lists and community feedback',
    'Readers organize books into Favorites, Library, Open Cover, Closed Cover, and Dusty Shelves. Adding or removing a book updates the account records and the visible list state. Each book can show a Google Books rating alongside the community rating. Readers can submit or update their own rating and leave comments; the documented comment flow replaces filtered words with asterisks.',
  ],
  [
    'How recommendations work',
    'Discovery uses the reader’s chosen genres and suggestions from other readers. The random suggestion feature queries books that have community ratings and comments, selects one, and shows its cover, rating, and a highlighted comment. An arrow loads another suggestion. This is a preference-based and community-driven flow; AI recommendations based on interaction history are listed as future work, not an implemented feature.',
  ],
  [
    'Design and implementation',
    'The interface uses HTML, CSS, Bootstrap 5, and JavaScript, with Figma used for design. Blender and After Effects were used for animated page and hero transitions. PHP handles server-side validation, sessions, account functions, and database operations. JavaScript requests book data from Google Books. The team used Git and GitHub for collaboration (sections 3.1.1 and 5.1).',
  ],
  [
    'Data and API flow',
    'Google Books supplies external book metadata. Search returns a list of matching titles with summary information; opening a title retrieves its full details. MySQL, hosted on Railway during the project, holds account information and the user-specific preferences, lists, ratings, and comments. Book and user identifiers connect these interactions. The report includes ER diagrams, sequence diagrams, and database screenshots in chapter 4.',
  ],
  [
    'Account management',
    'The documented account flows cover sign-in, sign-out, profile changes, and email-based password reset. Sign-out clears the session, and password changes update the stored hash. Session-based access control and prepared database statements appear in the requirements. These are the report’s design and implementation descriptions, not an independent security assessment.',
  ],
  [
    'Testing and feedback',
    'The team reports manual unit, integration, system, and end-to-end testing, plus Postman stress testing. Two usability experts reviewed the interface using Nielsen’s ten heuristics. Their findings included inconsistent button styling, missing tooltips, and insufficient guidance. Recommended changes were shared components, clearer validation, and contextual help. Cooperative evaluation covered registration, searching and saving books, and viewing reviews (chapter 6).',
  ],
  [
    'Reported results and limits',
    'The cooperative evaluation records average task times of 30 seconds for registration and login, 2.5 minutes for searching and using the action buttons, and one minute for viewing interactions and reviews. The report does not state the participant count, so these figures describe that evaluation rather than a general benchmark. It reports desktop checks in Chrome, Firefox, and Edge and loading times below two seconds for major functions, without raw timing or load-test data. The original live demo is currently unavailable; the walkthrough, source code, and report preserve the project.',
  ],
  [
    'What comes next',
    'The report identifies dependence on one book source and the absence of native mobile apps and AI recommendations as limitations. Proposed improvements include more Arabic book sources, recommendations based on reading behavior, Android and iOS apps with offline support, dark mode and accessibility settings, and friend profiles with messaging. These are future plans. The usability evaluation also gives a practical starting point: improve consistency, validation messages, and guidance before adding more features.',
  ],
] as const;
export const sampleSections = [
  [
    'The learning goal',
    'I wanted a reviewer to be able to follow a request without configuring a database. I separated a runnable validation example from unfinished person management exercises and documented which routes work.',
  ],
  [
    'From form to response',
    'Razor renders a form for fictional project details. MVC binds the submitted fields to a model. An invalid submission returns the view with feedback. A valid submission reaches the thank-you page without sending mail or writing a record.',
  ],
  [
    'Object design and dependency injection',
    'The application registers MVC and configures services through the ASP.NET Core container. The exercises separate entities, transfer objects and interfaces. A service contract lets a test supply a stand-in instead of opening a database connection.',
  ],
  [
    'Persistence boundary',
    'The separate EF Core exercises model people and countries. A country can relate to many people. Repository interfaces separate queries from the service layer. The public form has no connection to those tables.',
  ],
  [
    'Security and verification',
    'The demo uses anti-forgery checks, HTTPS redirection and request limits. I kept unfinished CRUD endpoints out of the public flow. The test suite includes security regressions and a country service double. It cannot demonstrate a working production identity system.',
  ],
  [
    'Performance and next steps',
    'Response compression reduces transfer size for eligible responses. The validation path avoids database work entirely. I would next run integration tests against a disposable SQL Server database and measure paging with realistic record counts.',
  ],
] as const;
export function getCaseSections(slug: string) {
  if (slug === 'asp-net-project') return sampleSections;
  if (slug === mirfaq.slug) return mirfaqCaseSections;
  if (slug === stocklumo.slug) return stocklumoCaseSections;
  return slug === 'next-chapter' ? caseSections : [];
}
