import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Globe2,
  Github,
  Linkedin,
  Code2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { siteConfig } from '../data/siteConfig';
import { projects } from '../data/projects';
import ProjectCard from '../components/ProjectCard';
import Assembly from '../components/Assembly';
import About from '../components/About';
import { Section } from '../components/ui';

export default function Home({
  recruiter = false,
  paused = false,
}: {
  recruiter?: boolean;
  paused?: boolean;
}) {
  return (
    <>
      <section className="hero" id="home">
        <div className="hero-stage">
          <div className="hero-copy">
            <div className="availability">
              <span aria-hidden="true" />
              {siteConfig.available ? 'Open to opportunities' : 'Let’s connect'}
            </div>
            <h1>
              <span className="sr-only">Hello, I’m </span>
              <span className="name-line">Omar Hussain</span>{' '}
              <span className="name-line">
                Fahmi<span className="name-stop">.</span>
              </span>
            </h1>
            <RotatingRole recruiter={recruiter || paused} />
            <p className="hero-description">
              <span className="standard-summary">
                I build web applications and SAP solutions, from the interface people use to the
                systems behind it.
              </span>
              <span className="recruiter-summary">{siteConfig.recruiterSummary}</span>
            </p>
            <div className="hero-actions">
              <Link to="/#projects" className="button primary">
                View projects <ArrowDownRight size={19} aria-hidden="true" />
              </Link>
              <a href={siteConfig.cv} download className="button secondary">
                Download CV <Download size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
          {!recruiter && <Assembly paused={paused} />}
        </div>
        <aside className="brief" aria-label="Technical summary">
          <div>
            <h2>Technical summary</h2>
            <p>Jeddah · Open to GCC relocation and remote work</p>
            <p>Junior Full-Stack Developer · SAP Fiori · ABAP Cloud</p>
            <p className="brief-stack">
              <bdi dir="ltr">C# / ASP.NET Core · React · TypeScript · PHP · SQL Server · MySQL</bdi>
            </p>
            <div className="brief-links">
              <Link to="/#education">BSc in Computer Information Systems</Link>
              <Link to="/#certifications">SAP &amp; cloud training</Link>
              <a href={'mailto:' + siteConfig.email}>Email Omar</a>
              <a href={siteConfig.phoneHref}>Call Omar</a>
            </div>
          </div>
          <div>
            <h2>Engineering highlights</h2>
            {projects.map((p, i) => (
              <Link key={p.id} to={'/projects/' + p.slug + '#architecture'}>
                <strong>{p.id === 'asp-net-project' ? 'ASP.NET' : p.title}</strong>
                <span>
                  {
                    [
                      'Shared market feed and stream recovery',
                      'Bilingual booking and SQL transactions',
                      'Team design and usability testing',
                      'MVC validation and dependency injection',
                    ][i]
                  }
                </span>
                <ArrowUpRight size={16} />
              </Link>
            ))}
          </div>
        </aside>
        <div className="hero-rail">
          <Link className="scroll-cue" to="/#projects">
            <span>
              <ArrowDown size={16} aria-hidden="true" />
            </span>{' '}
            Scroll to explore
          </Link>
          <div className="hero-meta">
            <span className="location">
              <Globe2 size={16} aria-hidden="true" /> {siteConfig.location} <LocalClock />
            </span>
            <a
              href={siteConfig.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub (opens in new tab)"
            >
              <Github size={19} aria-hidden="true" /> <span>GitHub</span>{' '}
              <ArrowUpRight aria-hidden="true" size={15} />
            </a>
            <a
              href={siteConfig.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn (opens in new tab)"
            >
              <Linkedin size={18} aria-hidden="true" /> <span>LinkedIn</span>{' '}
              <ArrowUpRight aria-hidden="true" size={15} />
            </a>
          </div>
        </div>
      </section>
      <Section id="projects" number="01" title="Selected work">
        <div className="project-grid">
          {projects.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} compact={recruiter} />
          ))}
        </div>
      </Section>
      <Section id="about" number="02" title="A little about me">
        <About recruiter={recruiter} paused={paused} />
      </Section>
    </>
  );
}

function LocalClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const clock = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Riyadh',
    });
    const tick = () => setTime(clock.format(new Date()));
    tick();
    const handle = setInterval(tick, 15000);
    return () => clearInterval(handle);
  }, []);
  return <time dateTime={time || undefined}>{time}</time>;
}

function RotatingRole({ recruiter }: { recruiter: boolean }) {
  const [role, setRole] = useState(0);
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;
    const update = () => {
      clearInterval(timer);
      if (recruiter || reduced.matches || document.hidden) {
        if (!document.hidden) setRole(0);
        return;
      }
      timer = window.setInterval(
        () => setRole((value) => (value + 1) % siteConfig.roles.length),
        4000,
      );
    };
    update();
    reduced.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      clearInterval(timer);
      reduced.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, [recruiter]);
  return (
    <div className="role-line">
      <Code2 size={25} aria-hidden="true" />
      <span className="role-rotator">
        {siteConfig.roles.map((label, index) => (
          <span
            key={label}
            className={index === role ? 'role-active' : undefined}
            aria-hidden={index !== role}
          >
            {label}
          </span>
        ))}
      </span>
    </div>
  );
}
