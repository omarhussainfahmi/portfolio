try {
  document.documentElement.dataset.theme = localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
  if (localStorage.getItem('motion') === 'off') document.documentElement.dataset.motion='off';
} catch {
  document.documentElement.dataset.theme='dark';
}
