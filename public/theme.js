try {
  document.documentElement.dataset.theme = localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
  if (localStorage.getItem('motion') === 'off') document.documentElement.dataset.motion='off';
  // Let the prerendered page use the saved layout while the app is still downloading.
  if (localStorage.getItem('recruiter') === 'true' &&
      !/^#(github|case-studies|tech-stack|testimonials|blog)$/.test(window.location.hash)) {
    document.documentElement.classList.add('recruiter');
  }
} catch {
  document.documentElement.dataset.theme='dark';
}
