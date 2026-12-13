import { useId, useState } from 'react';
import { Play, X } from 'lucide-react';
import type { Project } from '../data/projects';
import { ExternalLink, useInteractive } from './ui';
import { PreviewImage } from './PreviewImage';

export default function ProjectVideo({ project }: { project: Project }) {
  const [loaded, setLoaded] = useState(false);
  const interactive = useInteractive();
  const description = useId();
  if (!project.videoUrl || !project.videoEmbedUrl) return null;
  return (
    <div className="video-showcase">
      {loaded ? (
        <>
          <iframe
            src={project.videoEmbedUrl}
            title={project.title + ' website walkthrough on LinkedIn'}
            allow="fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
          <button
            className="video-close icon-button"
            aria-label="Close walkthrough"
            onClick={() => setLoaded(false)}
          >
            <X size={18} />
          </button>
        </>
      ) : (
        <button
          className="video-launch"
          disabled={!interactive}
          onClick={() => setLoaded(true)}
          aria-describedby={description}
        >
          <span className="art-projection">
            <PreviewImage
              src="/art/book.webp"
              sizes="(max-width:760px) 49vw, (max-width:1600px) 22vw, 360px"
              loading="lazy"
            />
          </span>
          <span className="sr-only">{project.title} in action </span>
          <span className="video-play">
            <Play size={15} fill="currentColor" aria-hidden="true" />
            Watch the website walkthrough
          </span>
        </button>
      )}
      <div className="video-caption">
        <span id={description}>
          {loaded
            ? 'If the player is unavailable, use this link.'
            : 'LinkedIn video may use cookies.'}
        </span>
        <ExternalLink href={project.videoUrl}>Watch on LinkedIn</ExternalLink>
      </div>
    </div>
  );
}
