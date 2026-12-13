export interface Article {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  publishedAt: string;
  paragraphs: string[];
  image?: string;
}
export const articles: Article[] = [];
export const readingTime = (article: Article) =>
  Math.max(1, Math.ceil(article.paragraphs.join(' ').split(/\s+/).length / 200));

// These are entry points to the original case studies, separate from standalone articles.
export const studyNotes = [
  {
    project: 'Stocklumo',
    question: 'What if an older quote arrives last?',
    answer:
      'A delayed price snapshot can arrive after a newer trade. Stocklumo checks the timestamps before updating the quote. A test deliberately reverses the arrival order to catch regressions.',
    to: '/case-studies/stocklumo#case-3',
  },
  {
    project: 'Mirfaq',
    question: 'Can two people book the same slot?',
    answer:
      'The time a customer sees can disappear while they fill in a form. Mirfaq temporarily holds the slot and checks competing requests in SQL. If the slot is taken, the customer can pick another time without starting over.',
    to: '/case-studies/mirfaq#case-3',
  },
  {
    project: 'Next Chapter',
    question: 'How do you recommend a book to a new reader?',
    answer:
      'Our team started with the genres readers choose at sign-up. We also built a way to discover a book through another reader’s comment, so there’s a reason to open an unfamiliar title.',
    to: '/case-studies/next-chapter#case-5',
  },
];
