import { createIdle } from './idle.js';
import { trackReading } from './reading-progress.js';

const key = 'rmax:orbit';
const controls = 'a[href], button, input, select, textarea, summary, audio[controls], video[controls], iframe';

export function createCompanion(art, motion, preference, opener) {
    let choice = null;
    const dock = document.createElement('button');
    dock.type = 'button';
    dock.dataset.orbitCompanion = '';
    dock.hidden = true;
    dock.setAttribute('aria-label', 'Say hello to Orbit');
    dock.innerHTML = art;
    const drawing = dock.querySelector('svg');
    drawing.setAttribute('aria-hidden', 'true');
    drawing.removeAttribute('aria-labelledby');
    for (const node of drawing.querySelectorAll('[id]')) node.removeAttribute('id');
    document.body.append(dock);

    const idle = createIdle(drawing, motion);
    const article = document.querySelector('main article');
    const reading = article && trackReading(article, idle.react);
    let frame = null;
    const menu = document.querySelector('.menu-toggle');
    const compact = matchMedia('(max-width: 740px)');

    const home = document.body.classList.contains('home');
    let lift = 0;

    function placeDock() {
        const { left, right, bottom, height } = dock.getBoundingClientRect();
        const restingBottom = bottom + lift;
        const obstructions = [];
        for (const control of document.querySelectorAll(controls)) {
            if (control === dock) continue;
            const rect = control.getBoundingClientRect();
            if (rect.height && rect.right > left && rect.left < right &&
                rect.top < restingBottom && rect.bottom > restingBottom - window.innerHeight * 0.3 - height &&
                getComputedStyle(control).visibility === 'visible') obstructions.push(rect);
        }

        // If a large homepage card occupies the corner, look for a nearby gap above it.
        // On articles the companion stays in one position or tucks away.
        const maxLift = home && compact.matches ? window.innerHeight * 0.28 : 0;
        let nextBottom = restingBottom;
        for (const rect of obstructions.sort((a, b) => b.bottom - a.bottom)) {
            if (rect.top < nextBottom && rect.bottom > nextBottom - height) nextBottom = rect.top - 8;
        }
        const offset = Math.ceil(restingBottom - nextBottom);
        const covered = offset > maxLift;
        const nextLift = covered ? 0 : offset;
        if (nextLift !== lift) {
            lift = nextLift;
            dock.style.setProperty('--orbit-lift', lift + 'px');
        }
        return !covered;
    }

    function update() {
        const show = choice === 'shown' && !document.hidden &&
            !document.querySelector('dialog[open]') &&
            !(compact.matches && menu?.getAttribute('aria-expanded') === 'true');
        const hadFocus = document.activeElement === dock;
        dock.hidden = !show;
        const covered = show && !placeDock();
        dock.toggleAttribute('data-obstructed', covered);
        const active = show && !covered;
        if (!active && hadFocus && !document.querySelector('dialog[open]')) opener.focus({ preventScroll: true });
        idle.setActive(active);
        reading?.setActive(active);
    }
    function schedule() {
        if (choice === 'shown' && frame === null) {
            frame = requestAnimationFrame(() => {
                frame = null;
                update();
            });
        }
    }
    function refreshPreference() {
        preference.textContent = choice === 'hidden' ? 'Show companion' : 'Hide companion';
        update();
    }
    function restoreChoice() {
        try {
            choice = localStorage.getItem(key) ?? choice;
        } catch {}
        refreshPreference();
    }
    function select(next) {
        choice = next;
        try {
            localStorage.setItem(key, next);
        } catch {}
        refreshPreference();
    }

    preference.onclick = () => select(choice === 'shown' ? 'hidden' : 'shown');
    dock.onclick = () => idle.react('touch');
    window.addEventListener('scroll', schedule, { passive: true, capture: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', restoreChoice);
    window.addEventListener('storage', event => {
        if (event.storageArea === localStorage && (event.key === key || event.key === null)) {
            choice = event.newValue;
            refreshPreference();
        }
    });
    document.addEventListener('visibilitychange', update);
    motion.addEventListener('change', idle.reset);
    new MutationObserver(schedule).observe(document.body, {
        subtree: true, attributes: true, attributeFilter: ['open', 'aria-expanded'],
    });
    if (typeof ResizeObserver === 'function') new ResizeObserver(schedule).observe(document.body);
    restoreChoice();

    return {
        enableOnFirstOpen() {
            if (choice === null) select('shown');
            else update();
        },
    };
}
