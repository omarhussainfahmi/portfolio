import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Project } from '../data/projects';
import { ExternalLink, Tags, useInteractive } from './ui';
import { arabic } from '../locale';
import { PreviewImage } from './PreviewImage';

const highlights: Record<string, string> = {
  stocklumo: 'Shared market feed and stream recovery',
  mirfaq: 'Bilingual booking and SQL transactions',
  'next-chapter': 'Team design and usability testing',
  'asp-net-project': 'MVC validation and dependency injection',
};

function ScreenPreview({ project }: { project: Project }) {
  const interactive = useInteractive();
  const [selected, select] = useState(0);
  const screens = [
    { src: project.cardImage, previewLabel: 'Home', alt: project.title + ' homepage' },
    ...project.gallery.filter((item) => item.previewLabel),
  ];
  const active = screens[selected];
  return (
    <div className="project-art project-art-preview screen-preview">
      <Link
        to={'/projects/' + project.slug}
        className="preview-link"
        data-cover={selected === 0}
        aria-label={'View ' + project.title + ' project'}
      >
        <span className="art-projection">
          <PreviewImage
            key={active.src}
            src={active.src!}
            sizes="(max-width:760px) 78vw, (max-width:1600px) 42vw, 660px"
            loading="lazy"
            alt={active.alt}
          />
        </span>
        <ArrowUpRight size={21} strokeWidth={1.6} aria-hidden="true" />
      </Link>
      <div className="preview-selector" role="group" aria-label={project.title + ' screens'}>
        {screens.map((screen, i) => (
          <button
            type="button"
            disabled={!interactive}
            key={screen.src}
            aria-pressed={selected === i}
            onClick={() => select(i)}
          >
            {screen.previewLabel}
          </button>
        ))}
      </div>
      <span className="sr-only" aria-live="polite">
        {active.alt}
      </span>
    </div>
  );
}

export default function ProjectCard({ project, index = 0 }: { project: Project; index?: number }) {
  return (
    <article
      data-scroll=""
      data-project={project.id}
      className={project.cardImage ? 'project-card project-card-preview' : 'project-card'}
    >
      {project.cardImage ? (
        <ScreenPreview project={project} />
      ) : (
        <Link
          to={'/projects/' + project.slug}
          className={project.image ? 'project-art project-screenshot' : 'project-art code-art'}
          aria-label={'View ' + project.title + ' project'}
        >
          <span className="art-projection">
            <PreviewImage
              src={project.image || '/art/code.webp'}
              sizes="(max-width:760px) 72vw, (max-width:1600px) 34vw, 570px"
              loading="lazy"
            />
          </span>
          <ArrowUpRight size={21} strokeWidth={1.6} aria-hidden="true" />
        </Link>
      )}
      <div className="project-body">
        <div className="project-category">
          <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span> {project.category}
        </div>
        <h3>
          <Link to={'/projects/' + project.slug}>
            {project.id === 'asp-net-project' ? (
              <>
                ASP.NET Project<span> - Full Dummy Sample</span>
              </>
            ) : (
              project.title
            )}
          </Link>
        </h3>
        <p>{project.description}</p>
        <Tags items={project.cardTechnologies ?? project.technologies.slice(0, 4)} />
        <Link className="engineering-link" to={'/projects/' + project.slug + '#engineering'}>
          <span>{highlights[project.id]}</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <div className="project-links">
          <Link className="project-link" to={'/projects/' + project.slug}>
            View details <ArrowRight size={17} aria-hidden="true" />
          </Link>
          {!project.privateRepository && (
            <ExternalLink href={project.githubUrl}>GitHub</ExternalLink>
          )}
          {project.liveUrl && !project.liveUnavailable && (
            <ExternalLink
              href={arabic() && project.liveUrlAr ? project.liveUrlAr : project.liveUrl}
            >
              {project.liveLabel ?? 'Live demo'}
            </ExternalLink>
          )}
          {project.caseStudy && project.privateRepository && (
            <Link to={project.caseStudy}>
              Case study <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
