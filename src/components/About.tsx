import { arabic as inArabic } from '../locale';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, LocateFixed } from 'lucide-react';
import { useInteractive } from './ui';
import { siteConfig } from '../data/siteConfig';

type Turn = (degrees: number | null) => void;
function Globe({ paused, arabic }: { paused: boolean; arabic: boolean }) {
  const el = useRef<HTMLCanvasElement>(null);
  const pin = useRef<HTMLSpanElement>(null);
  const controls = useRef<Turn>(() => {});
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const canvas = el.current,
      label = pin.current;
    if (!canvas || !label) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let alive = true,
      inView = false,
      frame = 0,
      loading = false;
    let selected = false,
      target = 0,
      angle = 0,
      pointer: number | null = null,
      previousX = 0;
    let renderer: typeof import('./globe').drawGlobe | undefined;
    function schedule() {
      if (alive && inView && renderer && !frame) frame = requestAnimationFrame(draw);
    }
    function draw() {
      frame = 0;
      if (!renderer || !canvas || !label || !inView) return;
      const box = canvas.getBoundingClientRect();
      if (!box.width) return;
      const size = Math.min(1400, Math.round(box.width * Math.min(devicePixelRatio, 2.5)));
      if (canvas.width !== size) {
        canvas.width = size;
        canvas.height = Math.round((size * 484) / 620);
      }
      const motion = !paused && !reduced.matches;
      if (!selected)
        target = motion
          ? Math.max(
              -38,
              Math.min(38, ((innerHeight / 2 - box.top - box.height / 2) / innerHeight) * 66),
            )
          : 0;
      const diff = target - angle;
      if (!motion || pointer !== null || Math.abs(diff) < 0.16) angle = target;
      else {
        angle += diff * 0.18;
        schedule();
      }
      renderer(canvas, label, angle, document.documentElement.dataset.theme === 'light');
    }
    controls.current = (delta) => {
      selected = true;
      if (delta === null) target = 360 * Math.round(angle / 360);
      else target += delta;
      schedule();
    };
    function down(e: PointerEvent) {
      if (!canvas || !renderer || !e.isPrimary || e.button !== 0) return;
      canvas.setPointerCapture(e.pointerId);
      pointer = e.pointerId;
      selected = true;
      previousX = e.clientX;
      target = angle;
    }
    function move(e: PointerEvent) {
      if (e.pointerId !== pointer || !canvas) return;
      target -= ((e.clientX - previousX) / canvas.clientWidth) * 218;
      previousX = e.clientX;
      schedule();
    }
    function release(e: PointerEvent) {
      if (e.pointerId === pointer) pointer = null;
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(canvas);
    const theme = new MutationObserver(schedule);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const visibility = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (!inView) return;
        if (!loading) {
          loading = true;
          void import('./globe')
            .then((module) => {
              if (!alive) return;
              renderer = module.drawGlobe;
              setReady(true);
              schedule();
            })
            .catch(() => {
              loading = false;
            });
        } else schedule();
      },
      { rootMargin: '200px' },
    );
    visibility.observe(canvas);
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('lostpointercapture', release);
    const scroll = () => {
      if (!selected && !paused && !reduced.matches) schedule();
    };
    window.addEventListener('scroll', scroll, { passive: true });
    reduced.addEventListener('change', schedule);
    return () => {
      alive = false;
      resize.disconnect();
      theme.disconnect();
      visibility.disconnect();
      window.removeEventListener('scroll', scroll);
      reduced.removeEventListener('change', schedule);
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('lostpointercapture', release);
      cancelAnimationFrame(frame);
    };
  }, [paused]);
  return (
    <div className="city-scene" data-ready={ready}>
      <div className="globe" aria-hidden="true">
        <canvas width={620} height={484} ref={el} />
        <span ref={pin} className="city-pin" lang={arabic ? 'ar' : 'en'}>
          {arabic ? 'جدة' : 'Jeddah'}
        </span>
      </div>
      <div className="globe-controls" dir="ltr" role="group" aria-label="Explore the globe">
        <button
          className="icon-button"
          disabled={!ready}
          onClick={() => controls.current(-42)}
          aria-label="Rotate globe west"
        >
          <ChevronLeft size={18} />
        </button>
        <button className="recenter" disabled={!ready} onClick={() => controls.current(null)}>
          <LocateFixed size={15} aria-hidden="true" />
          Center on Jeddah
        </button>
        <button
          className="icon-button"
          disabled={!ready}
          onClick={() => controls.current(42)}
          aria-label="Rotate globe east"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

export default function About({ paused }: { paused: boolean }) {
  const interactive = useInteractive();
  const [arabic, setArabic] = useState(inArabic);
  return (
    <div className="about-layout">
      <div className="about-copy">
        {!inArabic() && (
          <div className="language-switch" role="group" aria-label="About me language">
            <button
              disabled={!interactive}
              lang="en"
              aria-pressed={!arabic}
              onClick={() => setArabic(false)}
            >
              English
            </button>
            <button
              disabled={!interactive}
              lang="ar"
              aria-pressed={arabic}
              onClick={() => setArabic(true)}
            >
              العربية
            </button>
          </div>
        )}
        <div lang={arabic ? 'ar' : 'en'} dir={arabic ? 'rtl' : 'ltr'} aria-live="polite">
          <h3>{arabic ? 'من جدة، بلغتين.' : 'From Jeddah, in two languages.'}</h3>
          <p>
            {arabic
              ? 'أنا مطوّر ويب متكامل مبتدئ، أقيم في جدة وأحمل بكالوريوس في نظم المعلومات الحاسوبية. بدأت بتطوير الألعاب وتطبيقات فلاتر، ثم اتجهت إلى تصميم واجهات المستخدم وتجربة الاستخدام وتطوير تطبيقات الويب وحلول ساب. أكثر ما يشغلني اليوم هو ما يراه المستخدم عندما يتأخّر تحديث سعر سهم أو يتغيّر موعد حجز في آخر لحظة.'
              : siteConfig.about}
          </p>
          <p className="subtle">
            {arabic ? 'أعمل باللغتين العربية والإنجليزية.' : 'I work in Arabic and English.'}
          </p>
          <Link className="text-link" to="/case-studies/mirfaq#case-7">
            {arabic ? 'كيف صمّمت تجربة مِرفق باللغتين' : 'See how I design for both'}{' '}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <section className="technical-summary" aria-labelledby="technical-title">
            <h4 id="technical-title">{arabic ? 'ملخص تقني' : 'Technical summary'}</h4>
            <p>
              {arabic
                ? 'مطوّر ويب متكامل مبتدئ · SAP Fiori · ABAP Cloud'
                : 'Junior Full-Stack Developer · SAP Fiori · ABAP Cloud'}
            </p>
            <p>
              <bdi dir="ltr">
                C# · ASP.NET Core · REST APIs · OOP · React · TypeScript · PHP · SQL Server · MySQL
              </bdi>
            </p>
            <p>
              {arabic
                ? 'جدة · متاح للانتقال داخل الخليج وللعمل عن بُعد'
                : 'Jeddah · Open to GCC relocation and remote work'}
            </p>
            <div className="summary-links">
              <Link to="/#education">
                {arabic
                  ? 'بكالوريوس نظم المعلومات الحاسوبية'
                  : 'BSc in Computer Information Systems'}
              </Link>
              <Link to="/#certifications">
                {arabic ? 'تدريب SAP والحوسبة السحابية' : 'SAP & cloud training'}
              </Link>
              <Link to="/#contact">{arabic ? 'تواصل معي' : 'Contact me'}</Link>
            </div>
          </section>
        </div>
      </div>
      <Globe paused={paused} arabic={arabic} />
    </div>
  );
}
