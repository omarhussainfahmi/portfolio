import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Layers3, RotateCcw } from 'lucide-react';
import { arabic } from '../locale';
import { Modal, useInteractive } from './ui';
import { modelImages, modelSizes } from '../data/model';

const layers = [
  {
    id: 'interface',
    name: 'Interface',
    stack: 'Next.js · TypeScript · UI/UX',
    title: 'Two reading directions',
    body: 'Mirfaq switches between English and Arabic. The navigation, booking flow and account screens follow the reading direction, while prices and times stay legible.',
    link: '/case-studies/mirfaq#case-7',
    action: 'Explore Mirfaq’s bilingual design',
  },
  {
    id: 'logic',
    name: 'Application',
    stack: 'C# · ASP.NET Core · WebSockets',
    title: 'One stream, many screens',
    body: 'Stocklumo shares a market data connection across browsers. The server manages subscriptions and sends updates to each screen without exposing the provider key.',
    link: '/case-studies/stocklumo#case-2',
    action: 'Trace the Stocklumo data stream',
  },
  {
    id: 'data',
    name: 'Data',
    stack: 'PHP · MySQL · Google Books API',
    title: 'From a search to a shelf',
    body: 'Next Chapter looks up titles through Google Books. Our team used MySQL to connect a reader’s account to their lists, preferences, ratings and comments.',
    link: '/case-studies/next-chapter#case-7',
    action: 'Follow a book through Next Chapter',
  },
  {
    id: 'foundation',
    name: 'Testing',
    stack: 'xUnit · Playwright · GitHub Actions',
    title: 'What if the feed stops?',
    body: 'A live dashboard needs a plan for interruptions. In Stocklumo, I tested how the server and browser handle missing data, provider failures and connection changes.',
    link: '/case-studies/stocklumo#case-12',
    action: 'Review Stocklumo’s tests',
  },
] as const;

type Projection = CSSProperties & { '--spread'?: number; '--depth'?: number };

function Model({
  selected,
  spread,
  onPick,
}: {
  selected?: number;
  spread?: number;
  onPick?: (index: number) => void;
}) {
  return (
    <span
      className="assembly-model"
      aria-hidden="true"
      style={{ '--spread': spread } as Projection}
    >
      {layers.map((layer, index) => (
        <span
          key={layer.id}
          className={'component component-' + layer.id}
          data-lit={selected === undefined || selected === index}
          style={{ '--depth': 1.5 - index, zIndex: 4 - index } as Projection}
        >
          <picture>
            <source type="image/avif" srcSet={modelImages(layer.id, 'avif')} sizes={modelSizes} />
            <img
              src={'/art/' + layer.id + '-720.webp'}
              srcSet={modelImages(layer.id, 'webp')}
              sizes={modelSizes}
              width="720"
              height="720"
              fetchPriority={layer.id === 'foundation' ? 'high' : 'auto'}
              draggable={false}
              alt=""
            />
          </picture>
          {/* Direct manipulation duplicates the labeled, keyboard-accessible buttons. */}
          {onPick && <span className="layer-hit" onClick={() => onPick(index)} />}
        </span>
      ))}
    </span>
  );
}

function Explorer({ close }: { close: () => void }) {
  const [index, setIndex] = useState(0);
  const [gap, setGap] = useState(85);
  const item = layers[index];
  const step = (offset: number) => setIndex((v) => (v + offset + layers.length) % layers.length);
  return (
    <Modal title="Inside the stack" className="explorer" onClose={close}>
      <div className="explorer-layout">
        <div className="explorer-art">
          <Model selected={index} spread={gap / 100} onPick={setIndex} />
          <div className="explorer-slider">
            <label htmlFor="layer-gap">Separation</label>
            <input
              type="range"
              id="layer-gap"
              min="0"
              max="100"
              step="1"
              value={gap}
              aria-valuetext={arabic() ? gap + ' بالمئة' : gap + ' percent'}
              onChange={(event) => setGap(event.currentTarget.valueAsNumber)}
            />
            <button
              className="icon-button"
              aria-label="Reset separation"
              onClick={() => setGap(85)}
            >
              <RotateCcw size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="explorer-info">
          <div
            className="layer-options"
            role="group"
            aria-label="Software layers"
            onKeyDown={(event) => {
              const forward = arabic() ? -1 : 1;
              const offset = {
                ArrowRight: forward,
                ArrowLeft: -forward,
                ArrowDown: 2,
                ArrowUp: -2,
              }[event.key];
              if (!offset) return;
              event.preventDefault();
              const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
              const next =
                (buttons.indexOf(event.target as HTMLButtonElement) + offset + layers.length) %
                layers.length;
              buttons[next].focus({ preventScroll: true });
              setIndex(next);
            }}
          >
            {layers.map(({ id, name }, i) => (
              <button key={id} aria-pressed={index === i} onClick={() => setIndex(i)}>
                <span aria-hidden="true">0{i + 1}</span> {name}
              </button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true" className="layer-info">
            <div key={item.id}>
              <h3>{item.title}</h3>
              <span>{item.stack}</span>
              <p>{item.body}</p>
              <Link className="text-link" to={item.link} onClick={close}>
                {item.action}
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
          <div className="explorer-step">
            <button className="icon-button" aria-label="Previous layer" onClick={() => step(-1)}>
              <ChevronLeft size={20} />
            </button>
            <span dir="ltr">0{index + 1} / 04</span>
            <button className="icon-button" aria-label="Next layer" onClick={() => step(1)}>
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

// The camera is orthographic. Each plate travels along the same projected vertical axis.
// Isolating the transforms here keeps card hovers and text changes out of the animation.
export default function Assembly({ paused }: { paused: boolean }) {
  const interactive = useInteractive();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    function paint() {
      frame = 0;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const y = rect.y + scrollY;
      const start = Math.max(0, y + rect.height * 0.5 - innerHeight * 0.5);
      const progress =
        paused || reduced.matches
          ? 0
          : Math.min(1, Math.max(0, (scrollY - start) / Math.max(500, innerHeight * 0.74)));
      el.style.setProperty('--travel', progress.toFixed(4));
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    addEventListener('scroll', request, { passive: true });
    addEventListener('resize', request);
    reduced.addEventListener('change', request);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', request);
      removeEventListener('resize', request);
      reduced.removeEventListener('change', request);
    };
  }, [paused]);
  return (
    <>
      <button
        className="hero-panel"
        disabled={!interactive}
        ref={panel}
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          setOpen(true);
        }}
        onPointerMove={({ pointerType, currentTarget, clientX, clientY }) => {
          if (pointerType !== 'mouse') return;
          const r = currentTarget.getBoundingClientRect();
          currentTarget.style.setProperty('--mx', String((clientX - r.x) / r.width - 0.5));
          currentTarget.style.setProperty('--my', String((clientY - r.y) / r.height - 0.5));
        }}
        onPointerLeave={({ currentTarget }) => {
          currentTarget.style.removeProperty('--mx');
          currentTarget.style.removeProperty('--my');
        }}
      >
        <span className="orbits" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <b />
          <b />
          <b />
        </span>
        <Model />
        <span className="explode-action">
          <Layers3 size={17} strokeWidth={1.7} aria-hidden="true" /> Explode view
        </span>
      </button>
      {open && <Explorer close={() => setOpen(false)} />}
    </>
  );
}
