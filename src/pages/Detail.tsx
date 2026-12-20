import Engineering from '../components/Engineering';
import { PreviewImage } from '../components/PreviewImage';
import { Link, useParams } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, Images } from 'lucide-react';
import { projects, getCaseSections } from '../data/projects';
import type { Project } from '../data/projects';
import { Tags, ExternalLink, useInteractive } from '../components/ui';
import ProjectGallery from '../components/ProjectGallery';
import { arabic } from '../locale';
import { NotFound } from '../App';

function cover(project: Project) {
  return project.cardImage || project.image || '/art/code.webp';
}

function ProjectCover({ project }: { project: Project }) {
  const screens = project.gallery.length > 1;
  const art = (
    <>
      {screens && (
        <span className="screen-stack" aria-hidden="true">
          <PreviewImage
            src={project.gallery[project.id === 'mirfaq' ? 1 : 3].src}
            sizes="(max-width:760px) 65vw, 375px"
          />
          <PreviewImage src={project.gallery[2].src} sizes="(max-width:760px) 65vw, 375px" />
        </span>
      )}
      <span className="art-projection">
        <PreviewImage
          src={cover(project)}
          sizes="(max-width:760px) 70vw, 470px"
          fetchPriority="high"
        />
      </span>
      {screens && (
        <span className="gallery-jump">
          <Images size={16} aria-hidden="true" />
          View gallery
        </span>
      )}
    </>
  );
  return screens ? (
    <Link className="detail-cover" data-scroll="" to="#gallery">
      {art}
    </Link>
  ) : (
    <div className="detail-cover concept-cover" data-scroll="" aria-hidden="true">
      {art}
    </div>
  );
}

function CaseStory({ slug }: { slug: string }) {
  const sections = getCaseSections(slug);
  const [active, setActive] = useState(0);
  const interactive = useInteractive();
  const [expanded, setExpanded] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const parts = Array.from(container.current?.querySelectorAll<HTMLElement>('section') || []);
    let frame = 0;
    function track() {
      frame = 0;
      const boundary = innerHeight * 0.32;
      const current = parts.filter((el) => el.getBoundingClientRect().top <= boundary).length - 1;
      setActive(Math.max(0, current));
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(track);
    };
    track();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
    };
  }, [slug]);
  useEffect(() => {
    const root = list.current;
    const entry = root?.children[active] as HTMLElement | undefined;
    if (!root || !entry || !root.clientHeight) return;
    const start = entry.offsetTop - root.offsetTop;
    if (start < root.scrollTop || start + entry.offsetHeight > root.scrollTop + root.clientHeight)
      root.scrollTop = Math.max(0, start - root.clientHeight * 0.33);
  }, [active]);
  return (
    <div id="story" className="case-layout">
      <nav className="case-toc" aria-label="Case study contents">
        <span className="eyebrow">In this case study</span>
        <button
          className="outline-toggle"
          disabled={!interactive}
          aria-expanded={expanded}
          aria-controls="study-sections"
          onClick={() => setExpanded((v) => !v)}
        >
          {sections.length} sections <ChevronDown size={17} aria-hidden="true" />
        </button>
        <div id="study-sections" ref={list} data-expanded={expanded}>
          {sections.map(([title], i) => (
            <Link
              key={title}
              to={'#case-' + i}
              aria-current={active === i ? 'location' : undefined}
              onClick={() => setExpanded(false)}
            >
              <span>{String(i + 1).padStart(2, '0')}</span> {title}
            </Link>
          ))}
        </div>
      </nav>
      <div className="case-content" ref={container}>
        {sections.map(([title, body], i) => (
          <section id={'case-' + i} key={title}>
            <span className="section-number" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

function TechnicalDetails({ project }: { project: Project }) {
  return (
    <>
      <div className="detail-columns">
        <section>
          <h2>What’s inside</h2>
          <ul className="feature-list">
            {project.features.map((f) => (
              <li key={f}>
                <Check size={18} aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Technical notes</h2>
          {project.technical.map((t) => (
            <p key={t}>{t}</p>
          ))}
          {!project.evidence && (
            <p className="data-note">
              {project.documentationUrl
                ? 'The original Next Chapter report and repository document the team’s graduation project.'
                : 'These notes reflect the repository reviewed on 16 December 2026. They describe the code available at the time.'}
            </p>
          )}
        </section>
      </div>
      {project.challenges && (
        <div className="detail-columns">
          <section>
            <h2>Challenges</h2>
            <p className="data-note">
              My assessment of the design decisions this sample brings into focus.
            </p>
            {project.challenges.map((item) => (
              <div key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            ))}
          </section>
          <section>
            <h2>Future improvements</h2>
            <p className="data-note">
              Changes I would explore in a future iteration of the sample.
            </p>
            {project.futureImprovements?.map((item) => (
              <div key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            ))}
          </section>
        </div>
      )}
    </>
  );
}

export default function Detail({ caseStudy = false }: { caseStudy?: boolean }) {
  const { slug } = useParams();
  const project = projects.find((p) => p.slug === slug);
  if (!project || (caseStudy && (!project.caseStudy || !getCaseSections(project.slug).length)))
    return (
      <NotFound
        message={caseStudy ? 'This case study is not available.' : 'This project is not available.'}
      />
    );
  return (
    <article className="detail-page" data-project={project.id} key={project.id + String(caseStudy)}>
      <Link className="text-link back-link" to="/#projects">
        <ArrowLeft size={17} aria-hidden="true" /> All projects
      </Link>
      <header className="detail-hero">
        <div className="detail-intro">
          <div className="eyebrow">{caseStudy ? 'Case study' : project.category}</div>
          <h1>
            {project.id === 'asp-net-project' ? (
              <>
                ASP.NET Project<span>Full Dummy Sample</span>
              </>
            ) : (
              project.title
            )}
            {caseStudy && <span>Behind the build.</span>}
          </h1>
          <p>{project.longDescription}</p>
          <p className="detail-date">
            {project.dates ? project.dates + ' · University of Jordan' : project.status}
          </p>
          <Tags items={project.technologies} />
        </div>
        <ProjectCover project={project} />
        <div className="detail-actions">
          {!caseStudy && project.caseStudy && (
            <Link className="button primary" to={project.caseStudy}>
              View case study <ArrowRight size={17} aria-hidden="true" />
            </Link>
          )}
          {project.liveUrl && !project.liveUnavailable && (
            <ExternalLink
              className={'button ' + (caseStudy ? 'primary' : 'secondary')}
              href={arabic() && project.liveUrlAr ? project.liveUrlAr : project.liveUrl}
            >
              {project.liveLabel ?? 'Live demo'}
            </ExternalLink>
          )}
          {project.privateRepository ? (
            <Link className="button secondary" to="/#contact">
              Request a source walkthrough
            </Link>
          ) : (
            <ExternalLink
              className={'button ' + (!project.caseStudy ? 'primary' : 'secondary')}
              href={project.githubUrl}
            >
              GitHub repository
            </ExternalLink>
          )}
          {!caseStudy && project.videoUrl && (
            <Link className="button secondary" to="#walkthrough">
              Watch walkthrough
            </Link>
          )}
          {project.documentationUrl && (
            <a className="button secondary" href={project.documentationUrl} download>
              Download project report (DOCX, 15.6 MB)
            </a>
          )}
          {caseStudy && (
            <Link className="text-link" to={'/projects/' + project.slug}>
              Project overview <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </header>
      <Engineering project={project} />
      {caseStudy && project.documentationUrl && (
        <p className="data-note">
          Based on the team’s original graduation report. Download it for the full requirements,
          diagrams, evaluation, and user manual.
        </p>
      )}
      {!caseStudy && project.videoUrl && (
        <section id="walkthrough" className="detail-video">
          <div>
            <h2>See Next Chapter in action</h2>
            <p>Watch our team’s walkthrough of the book discovery platform.</p>
          </div>
          <video
            controls
            playsInline
            preload="none"
            poster={project.image}
            src={project.videoUrl}
            aria-label="Next Chapter walkthrough"
          >
            <a href={project.videoUrl}>Watch walkthrough</a>
          </video>
        </section>
      )}
      {project.evidence && (
        <section className="evidence-section">
          <h2>{project.privateRepository ? 'Explore Mirfaq' : 'Explore the work on GitHub'}</h2>
          <ul className="evidence-links">
            {project.evidence.map(({ label, url }) => (
              <li key={url}>
                <ExternalLink className="text-link" href={url}>
                  {label}
                </ExternalLink>
              </li>
            ))}
          </ul>
        </section>
      )}
      {caseStudy ? <CaseStory slug={project.slug} /> : <TechnicalDetails project={project} />}
      <ProjectGallery project={project} />
      <section className="related-projects">
        <h2>Keep exploring</h2>
        <div>
          {projects
            .filter((p) => p.id !== project.id)
            .map((p) => (
              <Link key={p.id} to={'/projects/' + p.slug}>
                <span data-project={p.id}>
                  <PreviewImage
                    src={cover(p)}
                    sizes="(max-width:760px) 72vw, 320px"
                    loading="lazy"
                  />
                </span>
                <h3>{p.title}</h3>
                <ArrowRight size={19} aria-hidden="true" />
              </Link>
            ))}
        </div>
      </section>
    </article>
  );
}
