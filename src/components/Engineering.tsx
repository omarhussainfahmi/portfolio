import { t } from '../locale';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Monitor,
  Tablet,
  Smartphone,
  ArrowRight,
  RotateCcw,
  Layers,
  Server,
  Database,
  Radio,
  ArrowUpRight,
} from 'lucide-react';
import type { Project } from '../data/projects';
import { useInteractive } from './ui';
import '../engineering.css';

const plans: Record<
  string,
  { role: string; metric: string; proof: string; lesson: string; steps: [string, string][] }
> = {
  mirfaq: {
    role: 'I built the bilingual shop, booking API and SQL workflows. The hardest part was keeping one appointment available to just one customer.',
    metric: '48 browser tests passed',
    proof:
      '7 December release report · 19 SQL API test groups and 38 provider checks. A restore drill compared 12 tables.',
    lesson:
      'A calendar can go stale while a customer fills in a form. A temporary hold lets them finish intake without losing their slot. The next step is to verify real provider delivery.',
    steps: [
      [
        'Next.js',
        'The interface keeps the selected service and branch when the customer switches between Arabic and English.',
      ],
      [
        'ASP.NET Core',
        'The API checks permissions, opening hours, practitioner shifts and buffers in Jeddah time.',
      ],
      [
        'SQL Server',
        'Competing requests for the same time are serialized. A reschedule replaces the original booking in one transaction.',
      ],
      [
        'Providers',
        'The demo uses simulated payments and delivery fixtures. The public showcase lets reviewers browse the flow without placing an order.',
      ],
    ],
  },
  stocklumo: {
    role: 'I built a shared quote stream and research tools so several browsers can follow a stock without each opening a provider connection.',
    metric: '4 release checks passed',
    proof:
      '18 November CI · Backend, frontend, browser and runtime image. The release check also observed HTTP 429 at the stream limit.',
    lesson:
      'A late snapshot can overwrite a fresher trade. Comparing timestamps protects the display. I would next measure recovery time after a provider outage.',
    steps: [
      [
        'Finnhub',
        'Trades arrive over a WebSocket. REST provides snapshots and company details when available.',
      ],
      [
        'ASP.NET Core',
        'The server keeps the API key private, shares subscriptions, caches repeated reads and backs off when the provider throttles requests.',
      ],
      [
        'SSE',
        'Server-sent events carry updates to browsers. The client keeps the newest observation and displays the age of the quote.',
      ],
      [
        'Browser storage',
        'Watchlists and practice holdings stay in this browser. Market prices come from the provider. There is no customer account database.',
      ],
    ],
  },
  'next-chapter': {
    role: 'In a team of four, I defined objectives and functionality, shared interface design and tested the book discovery flow with users.',
    metric: '30 seconds to register and sign in',
    proof:
      'Average in the team evaluation. Search and actions averaged 2½ minutes. Participant count was unspecified.',
    lesson:
      'The longest task combined finding a title and choosing an action. I would keep the save control beside each result and retest it separately from search.',
    steps: [
      [
        'Book search',
        'JavaScript searches by title, author or genre. The first view needs only summary details.',
      ],
      [
        'Google Books',
        'The API supplies book metadata. Opening a result requests more detail so the initial list stays small.',
      ],
      [
        'PHP',
        'The server checks input and uses sessions to associate saved books with the signed-in reader. Signing out clears the session.',
      ],
      [
        'MySQL',
        'Accounts link to preferences, lists, ratings and comments. This keeps each reader’s activity separate from shared book metadata.',
      ],
    ],
  },
  'asp-net-project': {
    role: 'I isolated a validation workflow so reviewers can run an MVC example without setting up SQL Server or entering real personal data.',
    metric: '17 of 17 tests passed',
    proof:
      'Local .NET 8 run · CRUDTests at f0289bb. Includes test doubles and security regression checks.',
    lesson:
      'Keeping validation separate from persistence makes failure paths easier to test. The next step is a database-backed integration test.',
    steps: [
      [
        'Razor',
        'A view renders the fields and anti-forgery token. Browser validation gives early feedback.',
      ],
      [
        'MVC controller',
        'Model binding converts submitted values. Server validation decides whether to show errors or continue.',
      ],
      [
        'Service contracts',
        'The exercises define interfaces for dependencies. A country service double isolates tests from database setup.',
      ],
      [
        'Confirmation',
        'A valid submission opens the thank-you page. No record is stored. EF Core and SQL Server belong to separate exercises.',
      ],
    ],
  },
};

function Simulation({ id }: { id: string }) {
  const [step, set] = useState(0);
  const [input, change] = useState('');
  const [saved, save] = useState<string[]>([]);
  const titles = ['Pride and Prejudice', 'The Secret Garden', 'Treasure Island'];
  const results = titles.filter((book) =>
    (book + ' ' + t(book)).toLowerCase().includes(input.trim().toLowerCase()),
  );
  const booking = id === 'mirfaq';
  const messages = booking
    ? [
        '10:30 · Available',
        '10:30 · Held for visitor A',
        'Visitor B must choose another time. The hold is still active.',
        '10:30 · Confirmed for visitor A',
      ]
    : [
        '10:30 · $120.00',
        '10:32 · $122.00',
        '10:32 · $122.00 · Older snapshot ignored',
        '10:33 · $121.50 · Stream resumed',
      ];
  const actions = booking
    ? ['Hold for visitor A', 'Try the same slot as B', 'Confirm for A']
    : ['Receive a trade', 'Send a late $119 snapshot', 'Reconnect'];
  return (
    <div className="simulation">
      <span className="eyebrow">Interactive demo · Sample data only</span>
      {id === 'next-chapter' ? (
        <>
          <h3>Build a reading list</h3>
          <label>
            Search by title
            <input type="search" value={input} onChange={(e) => change(e.target.value)} />
          </label>
          {!results.length && <p>No matching books</p>}
          {results.map((book) => (
            <div className="book-result" key={book}>
              <span>{book}</span>
              <button
                type="button"
                aria-pressed={saved.includes(book)}
                onClick={() =>
                  save(saved.includes(book) ? saved.filter((b) => b !== book) : [...saved, book])
                }
              >
                {saved.includes(book) ? 'Remove' : 'Save'}
              </button>
            </div>
          ))}
          <p role="status">Reading list · {saved.length}</p>
        </>
      ) : id === 'asp-net-project' ? (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            set(input.trim().length >= 3 ? 2 : 1);
          }}
        >
          <h3>Try form validation</h3>
          <label>
            Fictional project name
            <input
              maxLength={50}
              aria-invalid={step === 1}
              aria-describedby="feedback"
              value={input}
              onChange={(e) => {
                change(e.target.value);
                set(0);
              }}
            />
          </label>
          <p role="status" id="feedback">
            {step === 1
              ? 'Enter at least three characters.'
              : step === 2
                ? 'Valid input. Nothing was sent or saved.'
                : 'Submit an empty field to see the error.'}
          </p>
          <button type="submit">Validate</button>
        </form>
      ) : (
        <>
          <h3>{booking ? 'Can two customers book one slot?' : 'What happens to a late quote?'}</h3>
          <div className="sim-progress" aria-hidden="true">
            {messages.map((_, i) => (
              <i key={i} data-on={i <= step} />
            ))}
          </div>
          <p role="status">{messages[step]}</p>
          {step < 3 && (
            <button type="button" onClick={() => set(step + 1)}>
              {actions[step]}
            </button>
          )}
        </>
      )}
      <button
        type="button"
        className="restart"
        onClick={() => {
          set(0);
          change('');
          save([]);
        }}
      >
        <RotateCcw size={15} /> Reset
      </button>
    </div>
  );
}
const devices = ['Desktop', 'Tablet', 'Mobile'];
const icons = [Monitor, Tablet, Smartphone];
export default function Engineering({ project: p }: { project: Project }) {
  const plan = plans[p.id];
  const [device, choose] = useState(0);
  const [index, select] = useState(0);
  const ready = useInteractive();
  const image = '/devices/' + p.id + '-' + device + '.webp';
  const controls =
    p.id === 'stocklumo'
      ? [Radio, Server, Layers, Database]
      : p.id === 'next-chapter'
        ? [Monitor, Radio, Server, Database]
        : p.id === 'mirfaq'
          ? [Monitor, Server, Database, Radio]
          : [Monitor, Server, Layers, Monitor];
  return (
    <>
      <nav className="jump-nav" aria-label="Project navigation">
        <Link to="#architecture">Architecture</Link>
        <Link to="#demo">Try the demo</Link>
        <Link to="#devices">Device previews</Link>
        {p.gallery.length > 0 && <Link to="#gallery">Gallery</Link>}
        <Link to={locationForStudy(p)}>Case study</Link>
      </nav>
      <section className="lab">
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
        <div id="architecture">
          <h3>Explore the architecture</h3>
          <div className="flow" role="group" aria-label="Architecture layers">
            {plan.steps.map(([title], i) => {
              const Icon = controls[i];
              return (
                <button
                  key={title}
                  disabled={!ready}
                  aria-pressed={index === i}
                  onClick={() => select(i)}
                  aria-controls="flow-detail"
                >
                  <span>
                    <Icon size={21} />
                    <small>0{i + 1}</small>
                  </span>
                  {title}
                  {i < 3 && <ArrowRight className="flow-arrow" size={18} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          <p aria-live="polite" id="flow-detail">
            <strong>{plan.steps[index][0]}</strong> {plan.steps[index][1]}
          </p>
        </div>
        <div id="demo" className="lab-pair">
          <Simulation id={p.id} />
          <div>
            <h3>What I learned</h3>
            <p>{plan.lesson}</p>
            <Link className="text-link" to={locationForStudy(p)}>
              Read the engineering decisions <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <div id="devices">
          <div className="device-header">
            <h3>Device previews</h3>
            <div role="group" aria-label="Preview size">
              {devices.map((label, i) => {
                const Icon = icons[i];
                return (
                  <button
                    key={label}
                    disabled={!ready}
                    aria-pressed={device === i}
                    onClick={() => choose(i)}
                  >
                    <Icon size={17} />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
          <p>
            {p.id === 'next-chapter'
              ? 'Responsive reconstruction of the reading-list demo. The original walkthrough is available below.'
              : 'Select a screen to open the full capture.'}
          </p>
          <a className="device-stage" href={image} target="_blank" rel="noopener noreferrer">
            <img
              key={image}
              src={image}
              loading="lazy"
              decoding="async"
              alt={p.title + ' · ' + devices[device]}
            />
          </a>
        </div>
      </section>
    </>
  );
}
function locationForStudy(p: Project) {
  return p.caseStudy + '#story';
}
