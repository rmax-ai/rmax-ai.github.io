// Set the palette before first paint. The page and all links also work without JS.
(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const key = 'rmax:theme';
  let preference;
  try { preference = localStorage.getItem(key); } catch {}
  function applyTheme() {
    root.dataset.theme = ['light', 'dark'].includes(preference)
      ? preference : system.matches ? 'dark' : 'light';
  }
  applyTheme();
  system.addEventListener('change', applyTheme);

  document.addEventListener('DOMContentLoaded', () => {
    const theme = document.querySelector('.theme-toggle');
    theme.hidden = false;
    theme.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      try { localStorage.setItem(key, preference); } catch {}
    });

    const menu = document.querySelector('.menu-toggle');
    const nav = document.getElementById('site-nav');
    menu.hidden = false;
    const setOpen = open => menu.setAttribute('aria-expanded', String(open));
    menu.addEventListener('click', () => setOpen(menu.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('click', event => {
      if (!menu.contains(event.target)) setOpen(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        menu.focus();
      }
    });
    document.addEventListener('focusin', event => {
      if (!nav.contains(event.target) && event.target !== menu) setOpen(false);
    });
    for (const link of nav.querySelectorAll('a')) {
      if (!link.hash && link.pathname === location.pathname) link.setAttribute('aria-current', 'page');
    }

    const search = document.getElementById('note-search');
    if (!search) return;
    const count = document.getElementById('result-count');
    const notes = [...document.querySelectorAll('.note-item')];
    function filterNotes() {
      const query = search.value.trim().toLowerCase();
      let matches = 0;
      for (const note of notes) {
        note.hidden = !note.textContent.toLowerCase().includes(query);
        if (!note.hidden) matches++;
      }
      count.textContent = matches ? matches + (matches === 1 ? ' note' : ' notes')
        : 'No notes found. Try a different keyword.';
    }
    search.parentElement.hidden = false;
    search.addEventListener('input', filterNotes);
    window.addEventListener('pageshow', filterNotes);
    filterNotes();
  });
})();
