import { installArabic, arabic } from './locale';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
const root = document.getElementById('root')!;
function mount() {
  const app = (
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  );
  if (!arabic() && root.dataset.path === (window.location.pathname.replace(/\/$/, '') || '/'))
    ReactDOM.hydrateRoot(root, app);
  else ReactDOM.createRoot(root).render(app);
}
let lang = new URLSearchParams(location.search).get('lang');
try {
  if (lang === 'en' || lang === 'ar') localStorage.setItem('language', lang);
  else lang = localStorage.getItem('language');
} catch {
  /* Storage is optional. */
}
if (lang === 'ar') {
  import('./locale/ar.json')
    .then(({ default: entries }) => installArabic(entries))
    .catch(() => {})
    .finally(mount);
} else mount();
