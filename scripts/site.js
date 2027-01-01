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
    const restore = document.getElementById('system-theme');
    const theme = document.querySelector('.theme-toggle');
    function updateControls() {
      const mode = root.dataset.theme === 'dark' ? 'light' : 'dark';
      theme.setAttribute('aria-label', 'Switch to ' + mode + ' mode');
      theme.title = theme.getAttribute('aria-label');
      if (restore) {
        restore.hidden = false;
        restore.textContent = preference ? 'Use system theme' : 'Using system theme';
        restore.setAttribute('aria-pressed', String(!preference));
      }
    }
    restore?.addEventListener('click', () => {
      preference = null;
      try { localStorage.removeItem(key); } catch {}
      applyTheme();
      updateControls();
    });
    theme.hidden = false;
    updateControls();
    system.addEventListener('change', updateControls);
    theme.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      updateControls();
      try { localStorage.setItem(key, preference); } catch {}
    });

    const menu = document.querySelector('.menu-toggle');
    const nav = document.getElementById('site-nav');
    menu.hidden = false;
    menu.setAttribute('aria-label', 'Navigation');
    if (document.body.classList.contains('home')) {
      for (const section of ['research', 'notes', 'projects', 'about']) {
        nav.querySelector('[data-simple-nav-item="' + section + '"]').href = '#' + section;
      }
    }
    const reading = import('/scripts/reading.js').catch(() => {
      // The static archive and its search remain usable if reading tools fail to load.
    });
    const note = /^\/notes\/[^/]+\/(?:index\.html)?$/.test(location.pathname) && document.querySelector('main article');
    if (document.body.classList.contains('home') || note) {
      const orbitStyle = document.createElement('link');
      orbitStyle.rel = 'stylesheet';
      orbitStyle.href = '/styles/orbit.css';
      orbitStyle.addEventListener('load', () => reading.then(() => import('/orbit/app.js')).catch(() => {}), { once: true });
      document.head.append(orbitStyle);
    }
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
