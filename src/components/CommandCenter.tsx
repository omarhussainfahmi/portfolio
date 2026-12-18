import { t } from '../locale';
import { recordEvent } from '../events';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import { projects } from '../data/projects';
import { Modal } from './ui';
interface Props {
  onClose: () => void;
  toggleTheme: () => void;
}
// Match Arabic names with or without vowel marks, shadda, and tatweel.
function searchKey(value: string) {
  return value
    .normalize('NFC')
    .replace(/\u0640|[\u064b-\u0652]|\u0670/gu, '')
    .trim()
    .toLowerCase();
}
const sections: Record<string, string> = {
  about: 'about',
  skills: 'skills',
  experience: 'experience',
  projects: 'projects',
  'case-studies': 'case-studies',
  certificates: 'certifications',
  education: 'education',
  contact: 'contact',
  'tech-stack': 'tech-stack',
  sap: 'skills',
};
export default function CommandCenter({ onClose, toggleTheme }: Props) {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const navigate = useNavigate();
  const items = [
    ...Object.entries(sections)
      .filter(([key]) => key !== 'sap')
      .map(([name, id]) => ({
        name:
          name === 'certificates'
            ? 'Certifications'
            : name.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()),
        run: () => navigate(`/#${id}`),
      })),
    ...projects.map(({ title, slug }) => ({
      name: title,
      run: () => navigate(`/projects/${slug}`),
    })),
    { name: 'GitHub', run: () => navigate('/#github') },
    { name: 'Engineering Notes', alias: 'Blog', run: () => navigate('/blog') },
    { name: 'Toggle Theme', run: toggleTheme },
    {
      name: 'Download CV',
      run: () => {
        const a = document.createElement('a');
        a.href = siteConfig.cv;
        a.download = 'OmarHussainCV.pdf';
        recordEvent('cv');
        a.click();
      },
    },
  ];
  const term = searchKey(query);
  const filtered = items.filter((item) => {
    const labels = 'alias' in item ? [item.name, item.alias] : [item.name];
    return labels.some(
      (label) => searchKey(label).includes(term) || searchKey(t(label)).includes(term),
    );
  });
  useEffect(() => {
    document
      .getElementById(`command-${index}`)
      ?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [index, query]);
  const choose = (i: number) => {
    const item = filtered[i];
    if (!item) return;
    onClose();
    item.run();
  };
  return (
    <Modal title="Go anywhere" onClose={onClose}>
      <label className="sr-only" htmlFor="command-search">
        Search commands
      </label>
      <input
        id="command-search"
        autoFocus
        className="command-input"
        role="combobox"
        aria-expanded={filtered.length > 0}
        aria-controls="command-results"
        aria-autocomplete="list"
        aria-activedescendant={filtered[index] ? `command-${index}` : undefined}
        value={query}
        placeholder="Search the portfolio…"
        onChange={(e) => {
          setQuery(e.target.value);
          setIndex(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setIndex((i) => Math.max(0, Math.min(i + 1, filtered.length - 1)));
          }
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            setIndex((i) => Math.max(0, i - 1));
          }
          if (e.key === 'Home' || e.key === 'End') {
            e.preventDefault();
            setIndex(e.key === 'Home' ? 0 : Math.max(0, filtered.length - 1));
          }
          if (e.key === 'Enter') {
            e.preventDefault();
            choose(index);
          }
        }}
      />
      <div className="command-results" id="command-results" role="listbox" aria-label="Commands">
        {filtered.map((item, i) => (
          <button
            id={`command-${i}`}
            key={item.name}
            role="option"
            aria-selected={i === index}
            tabIndex={-1}
            onMouseEnter={() => setIndex(i)}
            onClick={() => choose(i)}
          >
            {item.name}
            <ArrowUpRight size={16} />
          </button>
        ))}
      </div>
      {filtered.length === 0 && <p role="status">No commands found.</p>}
      <p className="command-hint">Up / Down or Home / End · Enter Select · Esc Close</p>
    </Modal>
  );
}
