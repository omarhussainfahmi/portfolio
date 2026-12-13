import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, BookOpen } from 'lucide-react';
import { articles, readingTime, studyNotes } from '../data/blog';
import { Tags } from '../components/ui';
import { NotFound } from '../App';
export default function Blog() {
  const { slug } = useParams();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  if (slug) {
    const a = articles.find((a) => a.slug === slug);
    if (!a) return <NotFound message="This article is not available." />;
    return (
      <article className="article-page">
        <Link className="text-link" to="/blog">
          <ArrowLeft size={18} /> All articles
        </Link>
        <p className="eyebrow">
          {a.category} / {a.publishedAt} / {readingTime(a)} MIN READ
        </p>
        <h1>{a.title}</h1>
        <Tags items={a.tags} />
        {a.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <h2>Related articles</h2>
        {articles
          .filter((b) => b.slug !== slug && b.category === a.category)
          .map((b) => (
            <Link key={b.slug} className="text-link" to={`/blog/${b.slug}`}>
              {b.title}
            </Link>
          ))}
      </article>
    );
  }
  const filtered = articles.filter(
    (a) =>
      (category === 'All' || a.category === category) &&
      `${a.title} ${a.description} ${a.tags.join(' ')}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <section className="blog-page">
      <Link className="text-link" to="/">
        <ArrowLeft size={18} /> Back to portfolio
      </Link>
      <header className="detail-hero">
        <p className="eyebrow">NOTES / LEARNING / IDEAS</p>
        <h1>
          Things worth
          <br />
          writing down.
        </h1>
        <p>
          {articles.length
            ? 'Development, SAP, and lessons from the work.'
            : 'Three engineering decisions from my project case studies.'}
        </p>
      </header>
      {articles.length ? (
        <>
          <label className="search-label">
            Search articles
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Title or tag…"
            />
          </label>
          <div className="filters">
            {['All', ...new Set(articles.map((a) => a.category))].map((c) => (
              <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
          <div className="article-grid">
            {filtered.map((a) => (
              <article key={a.slug}>
                <span className="eyebrow">
                  {a.category} / {readingTime(a)} MIN READ
                </span>
                <h2>
                  <Link to={`/blog/${a.slug}`}>{a.title}</Link>
                </h2>
                <p>{a.description}</p>
                <time dateTime={a.publishedAt}>{a.publishedAt}</time>
                <Tags items={a.tags} />
              </article>
            ))}
          </div>
          {!filtered.length && <p role="status">No articles match your search.</p>}
        </>
      ) : (
        <>
          <div className="study-notes">
            {studyNotes.map((note) => (
              <Link key={note.to} to={note.to}>
                <span className="eyebrow">{note.project}</span>
                <h2>{note.question}</h2>
                <p>{note.answer}</p>
                <span className="text-link">
                  Read the case study <ArrowUpRight size={18} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
          <div className="blog-empty">
            <BookOpen size={20} aria-hidden="true" />
            <h2>Articles Coming Soon</h2>
            <Link className="text-link" to="/#projects">
              View projects <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
