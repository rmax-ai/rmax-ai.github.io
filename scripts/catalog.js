// The published archive is the catalog. No second index or build step is required.
export const topics = {
  verify: {
    label: 'Verification', goal: 'Check a result', aliases: ['verification', 'verify'],
    experiment: 'Give two reviewers the same patch. Let one read the transcript and the other run a test in a clean environment. Where do their verdicts differ?',
    exercise: 'Pick one claim. What result would disprove it, and which check would catch that result?',
    path: ['the-patch-you-threw-away', 'what-is-a-failed-experiment-worth', 'agent-execution-contracts'],
    terms: 'check verify evaluation evals tests testing benchmark regression quality assurance failure reliability proof',
  },
  agents: {
    label: 'Agent systems', goal: 'Coordinate agents', aliases: ['coordination', 'handoff', 'handoffs'],
    experiment: 'Run the same task solo and in a pair. Count repeated steps and measure recovery time after one missed handoff.',
    exercise: 'Sketch one handoff. Who owns the next step, and how would they know the previous step succeeded?',
    path: ['codex-swarm-weekend', 'failure-oriented-orchestration', 'from-human-orchestrated-agent-to-autonomous-control-plane'],
    terms: 'coordinate coordination agents multi swarm handoff delegation workflow teamwork orchestration parallel',
  },
  knowledge: {
    label: 'Knowledge', goal: 'Improve memory', aliases: ['memory', 'agent memory', 'recall'],
    experiment: 'Give an agent an outdated design note and a newer test result. Ask which claim still holds and what evidence would change its answer.',
    exercise: 'Choose a fact worth remembering. Record its source and the event that should trigger a fresh check.',
    path: ['stateful-enterprise-cognition', 'docs-vs-skills-agent-context-delivery', 'human-loop-orientation'],
    terms: 'knowledge memory evidence retrieval context documents trace provenance sources citations research',
  },
};

// Keep search aliases specific to an article. A broad topic match alone
// should not make a hardware memory budget a recommendation for agent memory.
const keywords = {
  'stateful-enterprise-cognition': 'memory recall provenance',
  'knowledge-as-source-code': 'memory provenance',
  'docs-vs-skills-agent-context-delivery': 'retrieval context',
  'codex-swarm-weekend': 'coordination handoff parallel',
  'failure-oriented-orchestration': 'coordination handoff recovery',
  'the-patch-you-threw-away': 'verification testing rejection',
  'what-is-a-failed-experiment-worth': 'verification testing failure',
};

export function words(text) {
  return text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

export function matchesQuery(query) {
  const terms = words(query);
  return note => terms.every(term => note.text.includes(term));
}

export function parseNotes(source) {
  return [...source.querySelectorAll('a.note-item')].flatMap(link => {
    const meta = link.querySelector('.note-meta');
    const url = link.getAttribute('href');
    const topic = meta?.dataset.topic;
    const title = link.querySelector('.note-title')?.textContent.trim();
    const summary = link.querySelector('.note-desc')?.textContent.trim();
    const [date, length] = (meta?.textContent ?? '').split('•').map(s => s.trim());
    if (!title || !summary || !date || !/\d/.test(length ?? '') ||
        !/^\/notes\/[a-z0-9-]+\/$/.test(url) || !Object.hasOwn(topics, topic)) {
      return [];
    }
    const slug = url.split('/')[2];
    const text = words([title, summary, date, topics[topic].label, keywords[slug]].join(' ')).join(' ');
    return {
      url, slug, title, summary, date, topic, text,
      length: length.replace(/ read$/, ''),
      // Budget for the upper end of a published range.
      minutes: Math.max(...length.match(/\d+/g).map(Number)),
    };
  });
}

export function archiveSearch(search) {
  const count = document.getElementById('result-count');
  const catalog = new Map(parseNotes(document).map(note => [note.url, note]));
  const rows = [...document.querySelectorAll('.note-item')];
  function filterNotes() {
    const matches = matchesQuery(search.value);
    let total = 0;
    for (const row of rows) {
      const note = catalog.get(row.getAttribute('href'));
      row.hidden = !matches(note ?? { text: words(row.textContent).join(' ') });
      if (!row.hidden) total++;
    }
    count.textContent = total ? total + (total === 1 ? ' note' : ' notes')
      : 'No notes found. Try a different keyword.';
  }
  search.parentElement.hidden = false;
  search.addEventListener('input', filterNotes);
  window.addEventListener('pageshow', filterNotes);
  filterNotes();
}
