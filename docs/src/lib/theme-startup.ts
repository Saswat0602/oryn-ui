// This script runs before first paint and uses the same storage keys as ThemeProvider.
export const docsThemeStartup = `(() => {
  let theme = 'dark';
  let style = 'monochrome';
  try {
    const preference = localStorage.getItem('oryn-ui-theme');
    if (preference === 'light' || preference === 'dark') theme = preference;
    if (preference === 'system') theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    if (localStorage.getItem('oryn-ui-style') === 'normal') style = 'normal';
  } catch {}
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
  root.style.colorScheme = theme;
  root.setAttribute('data-style', style);
})();`;
