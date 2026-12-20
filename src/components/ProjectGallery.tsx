import { arabic } from '../locale';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, ZoomIn, ZoomOut } from 'lucide-react';
import { ExternalLink, Modal, SafeImage, useInteractive } from './ui';
import type { Project } from '../data/projects';

export default function ProjectGallery({ project }: { project: Project }) {
  const interactive = useInteractive();
  const [index, setIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const photos = project.gallery;
  const current = index === null ? undefined : photos[index];
  const touch = useRef<{ x: number; y: number } | null>(null);
  const move = (delta: number) =>
    setIndex((i) => (i === null ? null : (i + delta + photos.length) % photos.length));
  const length = photos.length;
  useEffect(() => {
    setZoomed(false);
    drag.current = null;
    touch.current = null;
  }, [index]);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    el.scrollTo({ left: 0, top: 0, behavior: 'instant' });
    if (zoomed) el.focus({ preventScroll: true });
  }, [zoomed]);
  useEffect(() => {
    if (index === null || length < 2) return;
    function key(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target === stage.current) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const delta = e.key === (arabic() ? 'ArrowLeft' : 'ArrowRight') ? 1 : -1;
        setIndex((i) => (i === null ? null : (i + delta + length) % length));
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [index, length]);
  if (!length) return null;
  return (
    <>
      <section className="project-gallery" id="gallery">
        <div className="gallery-heading">
          <h2>Project gallery</h2>
          <span>{length === 1 ? 'Wireframe' : length + ' images'}</span>
        </div>
        <div className={length > 1 ? 'project-gallery-grid' : 'project-gallery-single'}>
          {photos.map((item, i) => (
            <figure key={item.src}>
              <button
                disabled={!interactive}
                onClick={(event) => {
                  event.currentTarget.focus({ preventScroll: true });
                  setIndex(i);
                }}
                aria-label={'Enlarge: ' + item.alt}
                aria-haspopup="dialog"
              >
                <SafeImage src={item.src} alt={item.alt} />
                <span className="enlarge">
                  <Expand size={17} aria-hidden="true" />
                </span>
              </button>
              <figcaption>
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>
        {project.galleryInvite && project.liveUrl && !project.liveUnavailable && (
          <div className="gallery-invite">
            <p>{project.galleryInvite}</p>
            <ExternalLink
              className="button primary"
              href={arabic() && project.liveUrlAr ? project.liveUrlAr : project.liveUrl}
            >
              {project.liveLabel ?? 'Visit ' + project.title}
            </ExternalLink>
          </div>
        )}
      </section>
      {current && index !== null && (
        <Modal
          title={current.kind === 'wireframe' ? 'Project wireframe' : 'Project screenshot'}
          onClose={() => setIndex(null)}
          className="lightbox"
        >
          <figure
            onTouchStart={(e) => {
              const first = e.touches[0];
              touch.current =
                !zoomed && e.touches.length === 1 ? { x: first.clientX, y: first.clientY } : null;
            }}
            onTouchCancel={() => {
              touch.current = null;
            }}
            onTouchEnd={(e) => {
              const start = touch.current;
              touch.current = null;
              if (!start || length < 2 || e.touches.length) return;
              const dx = e.changedTouches[0].clientX - start.x;
              const dy = e.changedTouches[0].clientY - start.y;
              if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.7)
                move((arabic() ? dx > 0 : dx < 0) ? 1 : -1);
            }}
          >
            <div
              ref={stage}
              className="image-stage"
              id="image-stage"
              data-zoomed={zoomed}
              data-tall={current.kind === 'wireframe'}
              tabIndex={zoomed ? 0 : undefined}
              role="group"
              aria-label={
                zoomed
                  ? 'Enlarged image. Scroll, drag or use the arrow keys to pan.'
                  : 'Image preview'
              }
              onPointerDown={(event) => {
                if (!zoomed || event.pointerType !== 'mouse' || event.button !== 0) return;
                const el = event.currentTarget;
                drag.current = {
                  id: event.pointerId,
                  x: el.scrollLeft + event.clientX,
                  y: el.scrollTop + event.clientY,
                };
                el.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                const start = drag.current;
                if (start?.id !== event.pointerId) return;
                event.currentTarget.scrollLeft = start.x - event.clientX;
                event.currentTarget.scrollTop = start.y - event.clientY;
              }}
              onLostPointerCapture={() => {
                drag.current = null;
              }}
              onDragStart={(event) => event.preventDefault()}
            >
              <SafeImage key={current.src} src={current.src} alt={current.alt} />
            </div>
            <figcaption aria-live="polite" aria-atomic="true">
              {length > 1 && (
                <span className="sr-only">
                  Image {index + 1} of {length}.{' '}
                </span>
              )}
              {current.caption}
            </figcaption>
          </figure>
          <div className="lightbox-actions">
            <a className="text-link" href={current.src} target="_blank" rel="noopener noreferrer">
              Open full-size image <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <button
              className="zoom-button"
              aria-controls="image-stage"
              onClick={() => setZoomed((current) => !current)}
            >
              {zoomed ? (
                <>
                  <ZoomOut size={17} aria-hidden="true" />
                  Fit image
                </>
              ) : (
                <>
                  <ZoomIn size={17} aria-hidden="true" />
                  Zoom in
                </>
              )}
            </button>
            {length > 1 && (
              <>
                <button
                  className="icon-button"
                  onClick={() => move(-1)}
                  aria-label="Previous image"
                >
                  <ChevronLeft size={21} />
                </button>
                <span dir="ltr">
                  {index + 1} / {length}
                </span>
                <button className="icon-button" onClick={() => move(1)} aria-label="Next image">
                  <ChevronRight size={21} />
                </button>
              </>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
