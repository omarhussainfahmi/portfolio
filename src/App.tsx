import { changeLanguage, arabic } from './locale';
import { openProject } from './navigation';
import { recordEvent } from './events';
import { Component, Suspense, lazy, startTransition, useEffect, useRef, useState } from 'react';
import type { ReactNode, ComponentType } from 'react';
import { Routes, Route, Link, useNavigate, useLocation, useNavigationType } from 'react-router-dom';
import {
  Mail,
  Download,
  ArrowUpRight,
  ArrowUp,
  Pause,
  Play,
  Moon,
  Sun,
  Search,
  X,
} from 'lucide-react';
import Home from './pages/Home';
import Seo from './components/Seo';
import SiteInformation from './pages/SiteInformation';
import { nav, siteConfig } from './data/siteConfig';
import { ExternalLink } from './components/ui';
import './styles.css';
const ExtendedHome = lazy(() => import('./pages/ExtendedHome'));
const Detail = lazy(() => import('./pages/Detail'));
const Blog = lazy(() => import('./pages/Blog'));
const CommandCenter = lazy(() => import('./components/CommandCenter'));
export function NotFound({ message = 'This page could not be found.' }: { message?: string }) {
  return (
    <section className="empty-page">
      <span className="eyebrow">404 / A WRONG TURN</span>
      <h1>Let’s get you back.</h1>
      <p>{message}</p>
      <Link className="button primary" to="/">
        Back to home
      </Link>
    </section>
  );
}
class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <section className="empty-page">
        <h1>Something went wrong.</h1>
        <p>Please reload the page, or contact Omar directly.</p>
        <a className="button primary" href="/">
          Reload portfolio
        </a>
        <a href={`mailto:${siteConfig.email}`}>Email Omar</a>
      </section>
    ) : (
      this.props.children
    );
  }
}
export interface ServerPages {
  ExtendedHome: ComponentType<{ recruiter: boolean }>;
  Detail: ComponentType<{ caseStudy?: boolean }>;
  Blog: ComponentType;
}
export default function App({ pages }: { pages?: ServerPages } = {}) {
  const HomeSections = pages?.ExtendedHome || ExtendedHome;
  const DetailPage = pages?.Detail || Detail;
  const BlogPage = pages?.Blog || Blog;
  const location = useLocation();
  const navigation = useNavigationType();
  const navigate = useNavigate();
  const previousPath = useRef('');
  useEffect(() => {
    const path = location.pathname.replace(/\/$/, '');
    if (path === previousPath.current) return;
    previousPath.current = path;
    const route = path.match(
      /^\/(projects|case-studies)\/(mirfaq|stocklumo|next-chapter|asp-net-project)$/,
    );
    if (route) recordEvent(route[2]);
  }, [location.pathname]);
  const [interactive, setInteractive] = useState(false);
  const [menu, setMenu] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [recruiter, setRecruiter] = useState(false);
  const [tool, setTool] = useState<'palette' | null>(null);
  const [active, setActive] = useState('');
  const [paused, setPaused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    startTransition(() => {
      setInteractive(true);
      setTheme(document.documentElement.dataset.theme || 'dark');
      setPaused(document.documentElement.dataset.motion === 'off');
      setRecruiter(document.documentElement.classList.contains('recruiter'));
    });
  }, []);
  useEffect(() => {
    // Once React has applied the same view to .app, it owns subsequent switches.
    if (recruiter) document.documentElement.classList.remove('recruiter');
  }, [recruiter]);
  useEffect(() => {
    setMenu(false);
    if (location.hash) {
      const id = location.hash.slice(1);
      const smooth =
        navigation === 'PUSH' &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        document.documentElement.dataset.motion !== 'off' &&
        !document.querySelector('.app.recruiter');
      const scroll = () => {
        const target = document.getElementById(id);
        if (!target || target.getClientRects().length === 0) return false;
        target.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant', block: 'start' });
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        return true;
      };
      const observer = new MutationObserver(() => {
        if (scroll()) observer.disconnect();
      });
      const timer = setTimeout(() => {
        if (!scroll())
          observer.observe(document.getElementById('main')!, {
            subtree: true,
            childList: true,
            attributes: true,
          });
      }, 100);
      return () => {
        clearTimeout(timer);
        observer.disconnect();
      };
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.getElementById('main')?.focus({ preventScroll: true });
    }
  }, [location, navigation]);
  useEffect(() => {
    let frame = 0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const updateScroll = () => {
      frame = 0;
      const total = document.documentElement.scrollHeight - innerHeight;
      const progress = total > 0 ? Math.max(0, Math.min(1, scrollY / total)) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
      const found = Array.from(document.querySelectorAll('main > section[id]'))
        .filter((el) => el.getBoundingClientRect().top < 180)
        .at(-1);
      const actions = document.querySelector('.hero-actions');
      const contactVisible = Boolean(actions && actions.getBoundingClientRect().bottom < 70);
      const inMotion = !reduced.matches && !paused && !recruiter;
      if (inMotion) {
        const visible = Array.from(document.querySelectorAll<HTMLElement>('main > *,footer'))
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            return rect.bottom > -100 && rect.top < innerHeight + 100;
          })
          .flatMap((el) => [
            ...(el.hasAttribute('data-scroll') ? [el] : []),
            ...el.querySelectorAll<HTMLElement>('[data-scroll]'),
          ])
          .map((element) => ({ element, rect: element.getBoundingClientRect() }))
          .filter(({ rect }) => rect.top < innerHeight + 100 && rect.bottom > -100);
        for (const { element, rect } of visible) {
          const value = Math.min(
            1,
            Math.max(0, (innerHeight - rect.top) / (innerHeight + rect.height)),
          );
          element.style.setProperty('--scene', value.toFixed(4));
        }
      }
      // Keep scroll decoration from interrupting hydration of deferred sections.
      startTransition(() => {
        setScrolled(scrollY > 32);
        setShowContact(contactVisible);
        setActive(found?.id || '');
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(updateScroll);
    };
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTool((v) => (v === 'palette' ? null : 'palette'));
      }
    };
    onScroll();
    const content = new ResizeObserver(onScroll);
    content.observe(document.body);
    reduced.addEventListener('change', onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('keydown', key);
    return () => {
      cancelAnimationFrame(frame);
      content.disconnect();
      reduced.removeEventListener('change', onScroll);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('keydown', key);
    };
  }, [location.pathname, recruiter, paused]);
  useEffect(() => {
    if (!menu) return;
    const outside = (event: Event) => {
      if (!headerRef.current?.contains(event.target as Node)) setMenu(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenu(false);
        menuRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [menu]);
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* storage is optional */
    }
  };
  const toggleMotion = () => {
    const next = paused ? 'on' : 'off';
    document.documentElement.dataset.motion = next;
    setPaused(!paused);
    try {
      localStorage.setItem('motion', next);
    } catch {
      /* optional preference */
    }
  };
  const toggleRecruiter = () => {
    const next = !recruiter;
    setMenu(false);
    setRecruiter(next);
    try {
      localStorage.setItem('recruiter', String(next));
    } catch {
      /* storage is optional */
    }
    // Always show the summary on activation, even from a deep link.
    if (next || location.pathname === '/') {
      if (location.pathname !== '/' || location.hash) {
        navigate(
          { pathname: '/', search: location.search },
          { replace: location.pathname === '/' },
        );
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    }
  };
  return (
    <ErrorBoundary>
      <Seo />
      <div
        onClickCapture={(e) => {
          const a = (e.target as Element).closest('a');
          if (a?.href === siteConfig.cv) recordEvent('cv');
          openProject(e, navigate);
        }}
        className={recruiter ? 'app recruiter' : 'app'}
      >
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <div ref={progressRef} className="scroll-progress" style={{ transform: 'scaleX(0)' }} />
        <header ref={headerRef} className={scrolled ? 'header scrolled' : 'header'}>
          <div className="header-inner">
            <Link className="brand" to="/">
              <span className="brand-mark">
                OF<span>.</span>
              </span>
              <span className="brand-name">OMAR HUSSAIN FAHMI</span>
            </Link>
            <nav aria-label="Primary" className="desktop-nav">
              {[
                ['Work', 'projects'],
                ['About', 'about'],
                ['Experience', 'experience'],
                ['Contact', 'contact'],
              ].map(([label, id]) => (
                <Link key={id} className={active === id ? 'active' : ''} to={`/#${id}`}>
                  {label}
                </Link>
              ))}
            </nav>
            <div className="header-tools">
              <button
                disabled={!interactive}
                className="recruiter-toggle"
                title="Recruiter mode"
                aria-pressed={recruiter}
                onClick={toggleRecruiter}
              >
                <span className="toggle-track" aria-hidden="true">
                  <i />
                </span>
                <span className="toggle-text">Recruiter mode</span>
              </button>
              <button
                className="icon-button"
                disabled={!interactive}
                aria-label="Open command palette"
                onClick={(event) => {
                  event.currentTarget.focus({ preventScroll: true });
                  setTool('palette');
                }}
              >
                <Search size={18} />
              </button>
              <button
                className="icon-button lang-choice"
                disabled={!interactive}
                onClick={changeLanguage}
                lang={arabic() ? 'en' : 'ar'}
                aria-label={arabic() ? 'English' : 'العربية'}
              >
                {arabic() ? 'EN' : 'ع'}
              </button>
              <button
                className="icon-button"
                disabled={!interactive}
                aria-label="Toggle theme"
                onClick={toggleTheme}
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button
                className="icon-button"
                disabled={!interactive}
                aria-label={menu ? 'Close navigation' : 'Open navigation'}
                aria-expanded={menu}
                aria-controls="full-navigation"
                ref={menuRef}
                onClick={() => setMenu((v) => !v)}
              >
                {menu ? <X size={20} /> : <span className="menu-strokes" aria-hidden="true" />}
              </button>
            </div>
          </div>
          {menu && (
            <nav id="full-navigation" className="full-nav" aria-label="All sections">
              <div className="menu-links">
                {nav.map(([label, id]) => (
                  <Link
                    onClick={() => setMenu(false)}
                    key={label}
                    to={id === 'blog' ? '/blog' : `/${id ? '#' + id : ''}`}
                  >
                    {label}
                  </Link>
                ))}
              </div>
              <button className="motion-toggle" onClick={toggleMotion}>
                {paused ? <Play size={15} /> : <Pause size={15} />}
                {paused ? 'Resume animations' : 'Pause animations'}
              </button>
            </nav>
          )}
        </header>
        <div className="recruiter-banner">
          {location.pathname === '/' ? 'RECRUITER VIEW' : <Link to="/">Recruiter overview</Link>}{' '}
          <span>
            Your 30-second introduction. Experience, projects, and a direct way to connect.
          </span>
          <a href={siteConfig.cv} download>
            Download CV <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
        <main id="main" tabIndex={-1}>
          <Suspense
            fallback={
              <div className="loading" role="status">
                Loading portfolio…
              </div>
            }
          >
            <Routes>
              <Route
                path="/"
                element={
                  <>
                    <Home recruiter={recruiter} paused={paused} />
                    <Suspense fallback={null}>
                      <HomeSections recruiter={recruiter} />
                    </Suspense>
                  </>
                }
              />
              <Route path="/projects/:slug" element={<DetailPage />} />
              <Route path="/case-studies/:slug" element={<DetailPage caseStudy />} />
              <Route path="/privacy" element={<SiteInformation />} />
              <Route path="/terms" element={<SiteInformation terms />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <footer>
          <div className="footer-grid">
            <div className="footer-person">
              <Link className="brand-mark" to="/">
                OF<span>.</span>
              </Link>
              <h2>{siteConfig.name}</h2>
              <p>
                {siteConfig.title}
                <br />
                {siteConfig.location}
              </p>
            </div>
            <nav className="footer-group" aria-label="Explore the portfolio">
              <h3>Explore</h3>
              <Link to="/#projects">Selected work</Link>
              <Link to="/#experience">Experience</Link>
              <Link to="/#certifications">Learning</Link>
            </nav>
            <div className="footer-group">
              <h3>Profiles</h3>
              <ExternalLink href={siteConfig.github}>GitHub</ExternalLink>
              <ExternalLink href={siteConfig.linkedin}>LinkedIn</ExternalLink>
              <ExternalLink href={siteConfig.instagram}>Instagram</ExternalLink>
            </div>
            <div className="footer-group">
              <h3>Get in touch</h3>
              <ExternalLink href={siteConfig.whatsapp}>WhatsApp</ExternalLink>
              <a href={siteConfig.phoneHref}>Call Omar</a>
              <a href={`mailto:${siteConfig.email}`} className="text-link">
                Email <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="footer-word" aria-hidden="true" data-scroll="">
            Omar Hussain Fahmi<span>.</span>
          </div>
          <div className="footer-legal">
            <Link to="/privacy">Privacy & cookies</Link>
            <Link to="/terms">Website terms</Link>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Omar Hussain Fahmi</span>
            <span>Built with React + TypeScript</span>
            <button
              disabled={!interactive}
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true });
                setTool('palette');
              }}
            >
              Find anything <kbd>Ctrl K</kbd>
            </button>
          </div>
        </footer>
        <nav
          className={'mobile-contact' + (showContact || location.pathname !== '/' ? ' docked' : '')}
          aria-label="Quick contact"
        >
          <a href={`mailto:${siteConfig.email}`}>
            <Mail size={18} aria-hidden="true" /> Email Omar
          </a>
          <a href={siteConfig.cv} download>
            <Download size={18} aria-hidden="true" /> CV
          </a>
        </nav>
        <button
          className={'back-top icon-button' + (scrolled ? ' visible' : '')}
          disabled={!scrolled}
          aria-label="Back to top"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior:
                paused || recruiter || matchMedia('(prefers-reduced-motion: reduce)').matches
                  ? 'instant'
                  : 'smooth',
            })
          }
        >
          <ArrowUp size={20} />
        </button>
        {tool && (
          <Suspense fallback={<div role="status">Opening tools…</div>}>
            <CommandCenter
              onClose={() => setTool(null)}
              toggleTheme={toggleTheme}
              toggleRecruiter={toggleRecruiter}
            />
          </Suspense>
        )}
      </div>
    </ErrorBoundary>
  );
}
