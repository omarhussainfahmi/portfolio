import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '../data/projects';
import '../engineering.css';

const plans: Record<string, { role: string; metric: string; proof: string }> = {
  mirfaq: {
    role: 'I built the bilingual shop, booking API and SQL workflows. The hardest part was keeping one appointment available to just one customer.',
    metric: '84 browser tests passed',
    proof:
      'Before the staff update, 12 visual checks also passed. The staff release verified two-factor sign-in and database recovery.',
  },
  stocklumo: {
    role: 'I built a shared quote stream and research tools so several browsers can follow a stock without each opening a provider connection.',
    metric: '4 release checks passed',
    proof:
      '18 November CI · Backend, frontend, browser and runtime image. The release check also observed HTTP 429 at the stream limit.',
  },
  'next-chapter': {
    role: 'In a team of four, I defined objectives and functionality, shared interface design and tested the book discovery flow with users.',
    metric: '30 seconds to register and sign in',
    proof:
      'Average in the team evaluation. Search and actions averaged 2½ minutes. Participant count was unspecified.',
  },
  'asp-net-project': {
    role: 'I isolated a validation workflow so reviewers can run an MVC example without setting up SQL Server or entering real personal data.',
    metric: '17 of 17 tests passed',
    proof:
      'Local .NET 8 run · CRUDTests at f0289bb. Includes test doubles and security regression checks.',
  },
};

export default function Engineering({ project: p }: { project: Project }) {
  const plan = plans[p.id];
  return (
    <>
      <nav className="jump-nav" aria-label="Project navigation">
        {p.gallery.length > 0 && <Link to="#gallery">Gallery</Link>}
        <Link to={locationForStudy(p)}>Case study</Link>
      </nav>
      <section id="engineering" className="lab">
        <h2>Engineering highlights</h2>
        <div className="lab-pair">
          <div>
            <h3>My role</h3>
            <p>{plan.role}</p>
          </div>
          <div>
            <h3>{plan.metric}</h3>
            <p>{plan.proof}</p>
            {p.id === 'stocklumo' && (
              <a
                className="text-link"
                href="https://github.com/omarhussainfahmi/stocklumo/actions/runs/44383902755"
              >
                Release checks <ArrowUpRight size={15} />
              </a>
            )}
            {p.documentationUrl && (
              <a className="text-link" href={p.documentationUrl} download>
                Project report <ArrowUpRight size={15} />
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
function locationForStudy(p: Project) {
  return p.caseStudy + '#story';
}
