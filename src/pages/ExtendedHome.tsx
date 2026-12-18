import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  GraduationCap,
  Code2,
  Database,
  PanelsTopLeft,
  Mail,
  Phone,
  Github,
  Linkedin,
  Instagram,
  MessageCircle,
} from 'lucide-react';
import { Section, Tags, ExternalLink, Modal, useInteractive } from '../components/ui';
import { skills, techStack, techIcons } from '../data/skills';
import { experience } from '../data/experience';
import { certificates } from '../data/certificates';
import type { Certificate } from '../data/certificates';
import { siteConfig, education } from '../data/siteConfig';
import GithubSection from '../components/GithubSection';
import { PreviewImage } from '../components/PreviewImage';
import { projects, getCaseSections } from '../data/projects';
const studySubjects: Record<string, string> = {
  'asp-net-project': 'Following an MVC request from form to response',
  stocklumo: 'How a single data feed serves multiple browsers',
  mirfaq: 'Designing a booking system in Arabic and English',
  'next-chapter': 'Turning book searches into personal reading lists',
};
const skillExamples: Record<string, { label: string; to: string }> = {
  Frontend: { label: 'How Mirfaq adapts to Arabic and English', to: '/case-studies/mirfaq#case-7' },
  Backend: {
    label: 'How Stocklumo shares a single market feed',
    to: '/case-studies/stocklumo#case-2',
  },
  Databases: {
    label: 'How Next Chapter stores reading lists',
    to: '/case-studies/next-chapter#case-7',
  },
  SAP: { label: 'My SAP Fiori and ABAP Cloud experience', to: '/#experience' },
  Mobile: { label: 'My mobile development placement', to: '/#mobile-experience' },
  Testing: {
    label: 'Testing Stocklumo when the feed fails',
    to: '/case-studies/stocklumo#case-12',
  },
  Other: { label: 'Explore the project repositories', to: '/#github' },
};
export default function ExtendedHome({ recruiter = false }: { recruiter?: boolean }) {
  const { hash } = useLocation();
  const interactive = useInteractive();
  // Reveal a requested section without dropping the saved recruiter preference.
  // The server never receives URL fragments. Match its markup during hydration.
  const collapse = (id: string) => !interactive || hash !== '#' + id;
  const compact = (id: string) => recruiter && collapse(id);
  const learning = compact('case-studies') ? 5 : 6;
  const [tech, setTech] = useState('All');
  const [category, setCategory] = useState('All');
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [copied, setCopied] = useState('');
  const shown = certificates.filter((c) => category === 'All' || c.category === category);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied('Email copied.');
    } catch {
      setCopied('Copy unavailable. Please use the email link.');
    }
  }
  return (
    <>
      <Section id="skills" number="03" title="My toolkit">
        <div className="skills-grid">
          {Object.entries(skills).map(([label, items], i) => {
            const Icon = [Code2, Database, PanelsTopLeft][i];
            return (
              <article className="skill-card" key={label}>
                <Icon size={26} />
                <h3>{label}</h3>
                <Tags items={items} />
              </article>
            );
          })}
        </div>
        <div
          id="tech-stack"
          className={collapse('tech-stack') ? 'tech-stack advanced-section' : 'tech-stack'}
        >
          <h3>Technologies I work with</h3>
          <div className="filters" role="group" aria-label="Technology categories">
            {['All', ...Object.keys(techStack)].map((t) => (
              <button
                disabled={!interactive}
                key={t}
                aria-pressed={tech === t}
                onClick={() => setTech(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="tech-items">
            {[
              ...new Set(
                Object.entries(techStack)
                  .filter(([key]) => tech === 'All' || key === tech)
                  .flatMap(([, items]) => items),
              ),
            ].map((t) => (
              <span key={t}>
                {techIcons[t] ? (
                  <img
                    src={`/icons/${techIcons[t]}.svg`}
                    width="20"
                    height="20"
                    alt=""
                    loading="lazy"
                  />
                ) : (
                  <Code2 size={17} aria-hidden="true" />
                )}
                {t}
              </span>
            ))}
          </div>
          {skillExamples[tech] && (
            <Link className="text-link skill-example" to={skillExamples[tech].to}>
              {skillExamples[tech].label} <ArrowRight size={17} aria-hidden="true" />
            </Link>
          )}
        </div>
      </Section>
      <Section id="experience" number="04" title="Experience & growth">
        <ol className="milestones" data-scroll="">
          {[
            ['2021–25', 'CIS degree', '#education'],
            ['2023', 'Mobile training', '#mobile-experience'],
            ['2025', 'Next Chapter', '/projects/next-chapter'],
            ['2026', 'SAP training', '#certifications'],
            ['2026', 'Stocklumo', '/projects/stocklumo'],
            ['2026', 'Mirfaq', '/projects/mirfaq'],
          ].map(([year, title, path]) => (
            <li key={title}>
              <Link to={path}>
                <small>{year}</small>
                {title}
              </Link>
            </li>
          ))}
        </ol>
        <div className="timeline">
          {experience.map((job, i) => (
            <article
              className="timeline-row"
              data-scroll=""
              key={job.role}
              id={
                job.role === 'Mobile Application Developer Trainee'
                  ? 'mobile-experience'
                  : undefined
              }
            >
              <div className="timeline-date">
                <span className="timeline-dot" />
                {job.dates}
                <small aria-hidden="true">0{i + 1}</small>
              </div>
              <div>
                <h3>{job.role}</h3>
                <p className="company">{job.company}</p>
                <p>{job.description}</p>
                <Tags items={job.tags} />
              </div>
            </article>
          ))}
        </div>
      </Section>
      <Section
        id="case-studies"
        number="05"
        title="Behind the build"
        className={collapse('case-studies') ? 'advanced-section' : ''}
      >
        <div className="study-index">
          {projects
            .filter((p) => p.caseStudy)
            .map((project) => (
              <Link key={project.id} to={project.caseStudy!} data-scroll="">
                <span className="study-thumb">
                  <PreviewImage
                    src={
                      project.id === 'next-chapter'
                        ? '/art/book.webp'
                        : project.gallery[0]?.src || '/art/code.webp'
                    }
                    sizes="(max-width:760px) 90px, 160px"
                    loading="lazy"
                  />
                </span>
                <div>
                  <span className="study-label">{project.title}</span>
                  <h3>{studySubjects[project.id]}</h3>
                </div>
                <span className="study-count">{getCaseSections(project.slug).length} sections</span>
                <ArrowRight size={25} strokeWidth={1.55} aria-hidden="true" />
              </Link>
            ))}
        </div>
      </Section>
      <Section id="certifications" number={`0${learning}`} title="Learning">
        <div className="filters" role="group" aria-label="Certificate categories">
          {['All', ...new Set(certificates.map((c) => c.category))].map((c) => (
            <button
              disabled={!interactive}
              key={c}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="certificate-grid">
          {shown.map((c) => (
            <button
              className="certificate-card"
              disabled={!interactive}
              key={c.title}
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true });
                setCertificate(c);
              }}
            >
              <Award size={24} />
              <span>
                <span className="eyebrow">
                  {c.category} / {c.year}
                </span>
                <strong>{c.title}</strong>
                <span className="certificate-meta">
                  {c.hours} hours{' '}
                  <span>
                    View details <ArrowUpRight size={16} aria-hidden="true" />
                  </span>
                </span>
              </span>
            </button>
          ))}
        </div>
        {shown.length === 0 && <p role="status">No selected certifications in this category.</p>}
      </Section>
      <Section id="education" number={`0${learning + 1}`} title="The foundation">
        <article className="education-card">
          <GraduationCap size={38} />
          <div>
            <span className="eyebrow">{education.dates}</span>
            <h3>{education.degree}</h3>
            <p>
              {education.school} · {education.location}
            </p>
          </div>
          <span className="education-languages">Arabic / English</span>
        </article>
      </Section>
      <Section
        id="github"
        number={`0${learning + 2}`}
        title="On GitHub"
        className={collapse('github') ? 'advanced-section' : ''}
      >
        <GithubSection />
      </Section>
      <Section
        id="contact"
        number={`0${learning + (compact('github') ? 2 : 3)}`}
        title="Let’s build something useful."
      >
        <div className="contact-layout">
          <div>
            <p className="contact-lead">
              Have a role or a project in mind?
              <br />
              I’d be glad to hear from you.
            </p>
            <a className="button primary" href={`mailto:${siteConfig.email}`}>
              <Mail size={18} /> Email me
            </a>
          </div>
          <div className="contact-list">
            <a href={`mailto:${siteConfig.email}`}>
              <Mail size={20} />
              <span>
                <small>EMAIL</small>
                {siteConfig.email}
              </span>
            </a>
            <a href={siteConfig.phoneHref}>
              <Phone size={20} />
              <span>
                <small>PHONE</small>
                {siteConfig.phone}
              </span>
            </a>
            <ExternalLink href={siteConfig.linkedin}>
              <Linkedin size={20} /> LinkedIn
            </ExternalLink>
            <ExternalLink href={siteConfig.instagram}>
              <Instagram size={20} aria-hidden="true" /> Instagram
            </ExternalLink>
            <ExternalLink href={siteConfig.whatsapp}>
              <MessageCircle size={20} aria-hidden="true" /> WhatsApp
            </ExternalLink>
            <ExternalLink href={siteConfig.github}>
              <Github size={20} /> GitHub
            </ExternalLink>
            <div>
              <button disabled={!interactive} className="text-link" onClick={copyEmail}>
                Copy email address
              </button>
              <span className="copy-status" role="status">
                {copied}
              </span>
            </div>
          </div>
        </div>
      </Section>
      {certificate && (
        <Modal title="Certification details" onClose={() => setCertificate(null)}>
          <Award className="accent" size={36} />
          <h3 className="certificate-modal-title">{certificate.title}</h3>
          <p>
            {certificate.category} · {certificate.year} · {certificate.hours} training hours
          </p>
          {certificate.credentialUrl ? (
            <>
              {certificate.credentialNote && <p>{certificate.credentialNote}</p>}
              <ExternalLink href={certificate.credentialUrl}>
                {certificate.credentialLabel || 'View credential'}
              </ExternalLink>
            </>
          ) : (
            <p>Credential link not provided. Contact Omar for supporting documentation.</p>
          )}
        </Modal>
      )}
    </>
  );
}
