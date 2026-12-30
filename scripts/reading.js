// The published archive is the catalog. No second index or build step is required.
const topics = {
  verify: {
    label: 'Verification', goal: 'Check a result',
    terms: 'check verify evaluation evals tests testing benchmark regression quality assurance failure reliability proof',
  },
  agents: {
    label: 'Agent systems', goal: 'Coordinate agents',
    terms: 'coordinate coordination agents multi swarm handoff delegation workflow teamwork orchestration parallel',
  },
  knowledge: {
    label: 'Knowledge', goal: 'Improve memory',
    terms: 'knowledge memory evidence retrieval context documents trace provenance sources citations research',
  },
};

function parseNotes(source) {
  return Array.from(source.querySelectorAll('a.note-item'), link => {
    const meta = link.querySelector('.note-meta');
    const url = link.getAttribute('href');
    if (!/^\/notes\/[a-z0-9-]+\/$/.test(url) || !Object.hasOwn(topics, meta.dataset.topic)) {
      throw new Error('Invalid archive entry');
    }
    const [date, length] = meta.textContent.split('•').map(s => s.trim());
    const title = link.querySelector('.note-title').textContent.trim();
    const summary = link.querySelector('.note-desc').textContent.trim();
    return {
      url, title, summary, date,
      topic: meta.dataset.topic, length: length.replace(/ read$/, ''),
      // Use the upper end of a published range to stay within the reader's budget.
      minutes: Math.max(...length.match(/\d+/g).map(Number)),
      text: (title + ' ' + summary).toLowerCase(),
    };
  });
}

let catalog;
async function loadNotes() {
  if (document.body.classList.contains('archive')) return parseNotes(document);
  const response = await fetch('/notes/');
  if (!response.ok) throw new Error('Archive unavailable');
  const template = document.createElement('template');
  template.innerHTML = await response.text();
  const notes = parseNotes(template.content);
  if (!notes.length) throw new Error('Empty archive');
  return notes;
}
function getNotes() {
  return catalog ??= loadNotes().catch(error => {
    catalog = null;
    throw error;
  });
}

function stored(key) {
  try {
    const values = JSON.parse(localStorage.getItem('rmax:' + key));
    if (Array.isArray(values)) return new Set(values);
  } catch {}
  return new Set();
}
let saved = stored('saved');
let read = stored('read');
// Refresh a cached page after returning from an article or editing another tab.
function refreshState() {
  saved = stored('saved');
  read = stored('read');
  syncState();
}
window.addEventListener('pageshow', event => { if (event.persisted) refreshState(); });
window.addEventListener('storage', event => {
  if (event.key === null || ['rmax:saved', 'rmax:read'].includes(event.key)) refreshState();
});
function toggle(key, items, url) {
  if (items.has(url)) items.delete(url);
  else items.add(url);
  try { localStorage.setItem('rmax:' + key, JSON.stringify([...items])); } catch {}
  syncState();
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}
function button(label, className, action) {
  const control = element('button', className, label);
  control.type = 'button';
  control.addEventListener('click', action);
  return control;
}
const marks = {
  bookmark: '<path d="M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
};
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = marks[name];
  return svg;
}
function tool(name, label, action) {
  const control = button('', 'reading-icon', action);
  control.setAttribute('aria-label', label);
  control.title = label;
  control.append(icon(name));
  return control;
}
function bookmark(note) {
  const control = tool('bookmark', 'Save', () => {
    toggle('saved', saved, note.url);
    if (currentPanel === 'saved') showSaved();
  });
  control.dataset.save = note.url;
  control.dataset.title = note.title;
  return control;
}
function readButton(note) {
  const control = button('', 'primary', () => toggle('read', read, note.url));
  control.dataset.mark = note.url;
  return control;
}
function syncState() {
  listButton.classList.toggle('has-saved', saved.size > 0);
  for (const b of document.querySelectorAll('[data-save]')) {
    const on = saved.has(b.dataset.save);
    b.setAttribute('aria-pressed', String(on));
    b.title = (on ? 'Unsave ' : 'Save ') + b.dataset.title;
    b.setAttribute('aria-label', b.title);
  }
  for (const b of document.querySelectorAll('[data-mark]')) {
    const done = read.has(b.dataset.mark);
    b.textContent = done ? 'Read · Undo' : 'Mark as read';
    b.setAttribute('aria-pressed', String(done));
  }
  for (const time of document.querySelectorAll('[data-duration]')) {
    time.replaceChildren();
    if (read.has(time.dataset.duration)) time.textContent = '✓ Read';
    else time.append(icon('clock'), time.dataset.label);
  }
}

const dialog = element('dialog', 'reading-panel');
dialog.setAttribute('aria-labelledby', 'reading-heading');
document.body.append(dialog);
let currentPanel;
let returnTo;
function panel(id, title, back) {
  currentPanel = id;
  const top = element('div', 'section-title');
  top.append(back ? button('Back', 'plain', back) : element('span', 'kicker', 'RMax.ai'),
    tool('close', 'Close dialog', () => dialog.close()));
  const heading = element('h2', '', title);
  heading.id = 'reading-heading';
  heading.tabIndex = -1;
  const sheet = element('div', 'sheet');
  sheet.append(top, heading);
  dialog.replaceChildren(sheet);
  if (!dialog.open) dialog.showModal();
  heading.focus({preventScroll: true});
  dialog.scrollTop = 0;
  return sheet;
}
dialog.addEventListener('keydown', event => {
  // A populated search input would otherwise consume Escape to clear its text.
  if (event.key === 'Escape') {
    event.preventDefault();
    dialog.close();
  }
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  currentPanel = null;
  returnTo = null;
  dialog.replaceChildren();
});
function link(label, url, className = '') {
  const a = element('a', className, label);
  a.href = url;
  return a;
}
function preview(note, back) {
  const sheet = panel('preview', note.title, back);
  const tools = element('div', 'actions');
  tools.append(link('Read full note', note.url, 'primary'), readButton(note), bookmark(note));
  sheet.append(element('span', 'topic ' + note.topic, topics[note.topic].label),
    element('p', 'date', note.date + ' · ' + note.length),
    element('p', '', note.summary), tools);
  syncState();
}
function renderNotes(container, notes, compact = true) {
  container.replaceChildren();
  for (const note of notes) {
    const row = element('div', 'reading-row ' + note.topic);
    const open = link('', note.url, 'read-note');
    const copy = element('span', 'note-copy');
    copy.append(element('strong', '', note.title));
    if (!compact) {
      const meta = element('span', 'note-info');
      meta.append(element('span', 'topic', topics[note.topic].label), element('span', '', note.date));
      open.append(meta);
      copy.append(element('span', '', note.summary));
    } else {
      open.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        preview(note, returnTo);
      });
    }
    const time = element('span', 'duration');
    time.dataset.duration = note.url;
    time.dataset.label = note.length;
    open.append(copy, time);
    row.append(open, bookmark(note));
    container.append(row);
  }
  syncState();
}
function choices(items, selected, action) {
  const group = element('div', 'choices');
  for (const [value, label] of items) {
    const b = button(label, '', () => {
      for (const item of group.children) item.setAttribute('aria-pressed', String(item === b));
      action(value);
    });
    b.setAttribute('aria-pressed', String(value === selected));
    group.append(b);
  }
  return group;
}
function browse(sheet, notes) {
  const results = element('div', 'compact');
  sheet.append(results);
  renderNotes(results, notes);
  return results;
}
let notes = [];
function showSaved() {
  returnTo = showSaved;
  const sheet = panel('saved', 'Reading list');
  const items = notes.filter(n => saved.has(n.url));
  if (items.length) browse(sheet, items);
  else sheet.append(element('p', '', 'Bookmark a note to keep it here on this device.'),
    link('Browse notes', '/notes/', 'primary'));
}
function showSearch(value = '') {
  const sheet = panel('search', 'Search notes');
  const input = element('input', '');
  input.type = 'search';
  input.placeholder = 'Try “handoff” or “memory”';
  input.setAttribute('aria-label', 'Search notes');
  input.value = value;
  sheet.append(input);
  const results = browse(sheet, []);
  const search = () => {
    const terms = input.value.toLowerCase().trim().split(/\s+/);
    const matches = notes.filter(n => terms.every(t =>
      n.text.includes(t) || topics[n.topic].label.toLowerCase().includes(t)));
    renderNotes(results, matches);
    if (!matches.length) results.append(element('p', '', 'No matches. Try a different keyword.'));
  };
  returnTo = () => showSearch(input.value);
  input.addEventListener('input', search);
  search();
  input.focus();
}

// Consider sets of up to three notes, rewarding topic matches, saved work and variety.
function plan(goal, budget) {
  const phrase = goal.trim().toLowerCase();
  const preset = Object.keys(topics).find(key => topics[key].goal.toLowerCase() === phrase);
  const words = [...new Set(phrase.match(/[a-z0-9]{3,}/g))].filter(w =>
    !'the for and can how that what have want about are with from'.split(' ').includes(w));
  const rated = notes.map(note => {
    const vocabulary = topics[note.topic].terms.split(' ');
    const score = preset ? Number(preset === note.topic) : words.reduce((sum, word) =>
      sum + (note.text.includes(word) ? 4 : 0) + (vocabulary.includes(word) ? 3 : 0), 0);
    return { note, score };
  });
  const matched = rated.some(item => item.score);
  const pool = rated.filter(({note, score}) => (!matched || score) && note.minutes <= budget);
  let best = { value: 0, picks: [], minutes: 0, matched };
  function choose(start, picks, minutes, value) {
    if (value > best.value) best = { value, picks, minutes, matched };
    if (picks.length === 3) return;
    for (let i = start; i < pool.length; i++) {
      const { note, score } = pool[i];
      if (minutes + note.minutes > budget) continue;
      const bonus = (read.has(note.url) ? 0 : 6) + (saved.has(note.url) ? 3 : 0)
        + (!matched && !picks.some(n => n.topic === note.topic) ? 4 : 0);
      choose(i + 1, [...picks, note], minutes + note.minutes, value + score * 6 + bonus + 1);
    }
  }
  choose(0, [], 0, 0);
  return best;
}
function showGuide(goal = '', budget = 10) {
  const sheet = panel('guide', 'Find a reading path');
  const label = element('label', '', 'What are you working on?');
  const input = element('input', '');
  label.htmlFor = input.id = 'reading-goal';
  input.placeholder = 'e.g. testing a handoff';
  input.maxLength = 200;
  input.value = goal;
  const prompts = Object.values(topics).map(t => [t.goal, t.goal]);
  const presets = choices(prompts, goal, prompt => {
    input.value = input.value === prompt ? '' : prompt;
    update();
  });
  const duration = element('div', 'budget');
  duration.append(element('strong', '', 'Time available'),
    choices([5, 10, 20].map(t => [t, t + ' min']), budget, t => { budget = t; update(); }));
  const status = element('div', 'topic');
  status.setAttribute('role', 'status');
  const why = element('p', 'why');
  sheet.append(label, input, presets, duration, status, why);
  const results = browse(sheet, []);
  sheet.append(element('p', 'fine', 'Keyword matching runs in this tab. Time estimates use the upper end of each reading range.'));
  function update() {
    for (const b of presets.children) b.setAttribute('aria-pressed', String(b.textContent === input.value));
    const path = plan(input.value, budget);
    status.textContent = path.picks.length ? 'Your path · ' + path.minutes + ' min' : 'No match within this time';
    why.textContent = !path.picks.length ? 'Try a longer time or another topic.'
      : path.matched ? 'Ranked by topic, with a preference for saved and unread notes.'
      : input.value.trim() ? 'No exact topic match. Here’s a sampler across the programs.'
      : 'Choose a goal to narrow down this selection.';
    renderNotes(results, path.picks);
  }
  returnTo = () => showGuide(input.value, budget);
  input.addEventListener('input', update);
  update();
}
async function openTool(show) {
  document.querySelector('.menu-toggle').setAttribute('aria-expanded', 'false');
  if (!notes.length) {
    const loading = panel('loading', 'Loading notes…');
    try { notes = await getNotes(); }
    catch {
      if (loading.isConnected) panel('error', 'Couldn’t load notes').append(link('Open archive', '/notes/'));
      return;
    }
    if (!loading.isConnected) return;
  }
  show();
}

const searchButton = tool('search', 'Search notes', () => openTool(showSearch));
searchButton.classList.add('search-tool');
searchButton.append(element('span', '', 'Search'), element('kbd', '', /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'));
const listButton = tool('bookmark', 'Reading list', () => openTool(showSaved));
const theme = document.querySelector('.theme-toggle');
theme.before(searchButton, listButton, element('span', 'separator'));
document.querySelector('.toolbar').classList.add('enhanced');
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    openTool(showSearch);
  }
});
syncState();

async function homepage() {
  const section = document.getElementById('notes');
  const guide = document.getElementById('reading-path');
  guide.hidden = false;
  guide.addEventListener('click', () => openTool(showGuide));
  // Leave the HTML links in place if the archive is unavailable.
  try { notes = await getNotes(); } catch { return; }
  let filter = 'all';
  let expanded = false;
  const reveal = button('View all notes', 'plain', () => {
    expanded = !expanded;
    update();
    if (!expanded) section.scrollIntoView();
  });
  const filters = [['all', 'All'], ...Object.entries(topics).map(([id, t]) => [id, t.label])];
  section.querySelector('.section-title').append(choices(filters, filter, id => {
    filter = id;
    expanded = false;
    update();
  }));
  const listing = section.querySelector('.note-list');
  listing.after(reveal);
  function update() {
    const items = notes.filter(n => filter === 'all' || n.topic === filter);
    reveal.hidden = items.length <= 4;
    reveal.setAttribute('aria-expanded', String(expanded));
    reveal.textContent = expanded ? 'Show fewer ↑' : 'View all notes ↓';
    renderNotes(listing, expanded ? items : items.slice(0, 4), false);
  }
  update();
  for (const card of document.querySelectorAll('.program')) {
    card.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const topic = Object.keys(topics).find(id => card.classList.contains(id));
      function showProgram() {
        returnTo = showProgram;
        const sheet = panel(topic, card.querySelector('h3').textContent);
        sheet.append(element('p', '', card.querySelector('p').textContent),
          link('Explore program', card.href, 'primary'), element('h3', '', 'From the notebook'));
        browse(sheet, notes.filter(n => n.topic === topic).slice(0, 3));
      }
      showProgram();
    });
  }
  const charter = document.querySelector('#research .section-title a');
  charter.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const sheet = panel('charter', 'Research charter');
    sheet.append(element('p', '', 'Which methods for verifying, coordinating and updating agent systems remain useful as tasks, models and evidence change?'),
      element('p', '', 'The charter sets out our three research programs, evidence standards and proposed experimental roadmap for 2027.'),
      link('Read the charter', charter.href, 'primary'));
  });
}
if (document.body.classList.contains('home')) homepage();
const articlePath = location.pathname.replace(/index\.html$/, '');
if (document.body.classList.contains('reader') && /^\/notes\/[^/]+\/$/.test(articlePath)) {
  const meta = document.querySelector('.post-meta') ?? document.querySelector('article h1');
  if (meta) {
    const note = { url: articlePath, title: document.querySelector('h1').textContent.trim() };
    const tools = element('div', 'actions article-tools');
    tools.append(readButton(note), bookmark(note));
    meta.after(tools);
    syncState();
  }
}
