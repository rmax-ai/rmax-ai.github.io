import { topics, words, matchesQuery, parseNotes } from './catalog.js';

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
const exercises = {
  'beyond-the-slop-manifesto': 'Time a replay of two candidate patches. Include time spent maintaining the replay and checking the rejected patch.',
  'one-browser-at-a-time-on-a-small-arm64-host': 'Compare two browser runs. Check which process owns each memory measurement before comparing the peaks.',
  'ai-native-software-engineering-2027': 'Take the last change you shipped. Compare time spent writing code with time spent establishing that it works.',
  'codex-swarm-weekend': 'Sketch what happens if a worker finishes but its reply never arrives. Which evidence would let you recover without repeating the work?',
  'the-patch-you-threw-away': 'Replay one rejected patch with an independent test. Would the same patch win today?',
  'stateful-enterprise-cognition': 'Find two conflicting versions of one fact. Record when each became valid and which source can settle the conflict.',
  'human-loop-orientation': 'Write down what a reviewer would need to remember to resume an interrupted task tomorrow.',
};
function preview(note, back) {
  const sheet = panel('preview', note.title, back);
  const topic = topics[note.topic];
  const tools = element('div', 'actions');
  tools.append(link('Read full note', note.url, 'primary'), readButton(note), bookmark(note));
  sheet.append(element('span', 'topic ' + note.topic, topic.label),
    element('p', 'date', note.date + ' · ' + note.length),
    element('p', '', note.summary), tools,
    element('h3', '', 'Try it'), element('p', '', exercises[note.slug] ?? topic.exercise));
  const related = topic.path.map(slug => notes.find(n => n.slug === slug && n !== note))
    .find(Boolean) ?? notes.find(n => n.topic === note.topic && n !== note);
  if (related) {
    sheet.append(element('h3', '', 'Related reading'), link(related.title, related.url));
  }
  syncState();
}

// The four static links provide short editorial copy and work without JavaScript.
const teasers = new Map([...document.querySelectorAll('#notes .note-item')].map(a =>
  [a.getAttribute('href'), {
    title: a.querySelector('.note-title').textContent,
    summary: a.querySelector('.note-desc').textContent,
  }]));
// The newest four in each topic can differ from the homepage selection.
const topicTeasers = {
  'what-an-agent-grader-can-prove': ['What an agent grader can prove', 'Twelve runs test the limits of partial evidence.'],
  'what-is-a-failed-experiment-worth': ['What is a failed test worth?', 'A pagination bug points to the next experiment.'],
  'rmax-ai-year-one-from-agents-to-verified-work': ['RMax.ai, year one', 'What could we verify across 1,078 delegated tasks?'],
  'system-one-decision-models-agent-infrastructure': ['Fast decisions for agents', 'Where does a small decision model fit?'],
  'personality-and-ai-adoption-in-specialized-work': ['When do experts trust AI?', 'What brings specialists back after a first trial?'],
  'read-the-whole-paper-ai-research-pipelines': ['Read the whole paper', 'What evidence disappears in a handoff?'],
  'bm25-machine-queries-and-agent-workspaces': ['How machines search', 'Why agent queries change the case for BM25.'],
  'fde-intake-like-a-technical-leader': ['From intake to a decision', 'How engineers clarify an ambiguous request.'],
};
for (const [slug, [title, summary]] of Object.entries(topicTeasers)) {
  teasers.set('/notes/' + slug + '/', { title, summary });
}
function shortDate(date) {
  return date.replace(/^([A-Za-z]{3})[A-Za-z]* (\d+), \d{4}$/, '$1 $2');
}
function renderNotes(container, notes, compact = true) {
  container.replaceChildren();
  for (const note of notes) {
    const row = element('div', 'reading-row ' + note.topic);
    const open = link('', note.url, 'read-note');
    const copy = element('span', 'note-copy');
    const teaser = !compact && teasers.get(note.url);
    copy.append(element('strong', '', teaser ? teaser.title : note.title));
    if (!compact) {
      const meta = element('span', 'note-info');
      const date = element('span', '', shortDate(note.date));
      date.title = note.date;
      meta.append(element('span', 'topic', topics[note.topic].label), date);
      open.append(meta);
      copy.append(element('span', '', teaser ? teaser.summary : note.summary));
    }
    open.setAttribute('aria-haspopup', 'dialog');
    open.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      preview(note, compact ? returnTo : undefined);
    });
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
    const matches = notes.filter(matchesQuery(input.value));
    renderNotes(results, matches);
    if (!matches.length) results.append(element('p', '', 'No matches. Try a different keyword.'));
  };
  returnTo = () => showSearch(input.value);
  input.addEventListener('input', search);
  search();
  input.focus();
}

// Prefer the most relevant article even when several weak matches would fit.
function plan(goal, budget) {
  const phrase = goal.trim().toLowerCase();
  const preset = Object.values(topics).find(t =>
    t.goal.toLowerCase() === phrase || t.aliases.includes(phrase));
  const terms = [...new Set(words(phrase))].filter(w => w.length >= 3 &&
    !'the for and can how that what have want about are with from'.split(' ').includes(w));
  function relevance(note) {
    if (preset) {
      const rank = preset.path.indexOf(note.slug);
      return rank < 0 ? 0 : preset.path.length - rank;
    }
    const label = words(note.title);
    const vocabulary = topics[note.topic].terms.split(' ');
    return terms.reduce((sum, term) => sum + (label.includes(term) ? 8 :
      note.text.includes(term) ? 5 : vocabulary.includes(term) ? 1 : 0), 0);
  }
  const rated = notes.map(note => ({
    note, score: relevance(note),
    preference: Number(saved.has(note.url)) + 2 * Number(!read.has(note.url)),
  }));
  const matched = rated.some(item => item.score > 0);
  const picks = [];
  let minutes = 0;
  rated.sort((a, b) => b.score - a.score || b.preference - a.preference);
  for (const { note, score } of rated) {
    if (minutes + note.minutes > budget) continue;
    if (matched ? !score : picks.some(n => n.topic === note.topic)) continue;
    picks.push(note);
    minutes += note.minutes;
    if (picks.length === 3) break;
  }
  return { picks, minutes, matched, preset };
}

// Keep the reader's free text in memory only, even when storage is available.
let guideGoal = '';
let guideBudget = 10;
function showGuide() {
  let budget = guideBudget;
  const goal = guideGoal;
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
    guideGoal = input.value;
    guideBudget = budget;
    const path = plan(input.value, budget);
    status.textContent = path.picks.length ? 'Your path · ' + path.minutes + ' min' : 'No match within this time';
    why.textContent = !path.picks.length ? 'Try a longer time or another topic.'
      : path.preset ? 'Selected for this goal, in suggested reading order.'
      : path.matched ? 'Ranked by keyword and topic, with a preference for saved and unread notes.'
      : input.value.trim() ? 'No exact topic match. Here’s a sampler across the programs.'
      : 'Choose a goal to narrow down this selection.';
    renderNotes(results, path.picks);
  }
  returnTo = showGuide;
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
    if (expanded) {
      listing.querySelectorAll('.read-note')[4]?.focus();
    } else {
      section.scrollIntoView();
    }
  });
  const filters = [['all', 'All'], ...Object.entries(topics).map(([id, t]) => [id, t.label])];
  section.querySelector('.section-title').append(choices(filters, filter, id => {
    filter = id;
    update();
  }));
  const listing = section.querySelector('.note-list');
  const archive = section.querySelector('.archive-link');
  listing.before(archive);
  listing.after(reveal);
  function update() {
    const items = notes.filter(n => filter === 'all' || n.topic === filter);
    reveal.hidden = items.length <= 4;
    archive.hidden = !expanded && !reveal.hidden;
    reveal.setAttribute('aria-expanded', String(expanded));
    reveal.textContent = expanded ? 'Show fewer ↑' : 'View all ' + items.length + ' notes ↓';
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
          element('h3', '', 'Sample experiment'), element('p', '', topics[topic].experiment),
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
      element('h3', '', 'Define success before the run'),
      element('p', '', 'Choose an observable outcome and name the person responsible for accepting it.'),
      element('h3', '', 'Test a failure case'),
      element('p', '', 'Try a plausible shortcut. If the test still passes, narrow the claim or improve the test.'),
      element('h3', '', 'Leave a reproducible record'),
      element('p', '', 'Share the setup, limits and evidence another team would need to repeat the work.'),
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
