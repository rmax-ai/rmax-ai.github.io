import { createIdle } from './idle.js';
import { trackReading } from './reading-progress.js';
import { bindMovement, paintPosition } from './move.js';

const key = 'rmax:orbit';
const positionKey = 'rmax:orbit:position';
const controls = 'a[href], button, input, select, textarea, summary, audio[controls], video[controls], iframe';

export function createCompanion(art, motion, preference, opener) {
    let choice = null;
    let position = null;
    const dock = document.createElement('button');
    dock.type = 'button';
    dock.draggable = false;
    dock.dataset.orbitCompanion = '';
    dock.hidden = true;
    dock.setAttribute('aria-label', 'Say hello to Orbit');
    dock.setAttribute('aria-describedby', 'orbit-move-help');
    const moveHelp = document.createElement('span');
    moveHelp.id = 'orbit-move-help';
    moveHelp.hidden = true;
    moveHelp.textContent = 'Drag Orbit to move it. Use the arrow keys to move it with the keyboard. Home resets the position.';
    document.body.append(moveHelp);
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
        const maxLift = !position && home && compact.matches ? window.innerHeight * 0.28 : 0;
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
        const dragging = dock.hasAttribute('data-orbit-dragging');
        if (show && !dragging) paintPosition(dock, position);
        const covered = show && !dragging && !placeDock();
        dock.toggleAttribute('data-obstructed', covered);
        const active = show && !covered;
        if (!active && hadFocus && !document.querySelector('dialog[open]')) opener.focus({ preventScroll: true });
        idle.setActive(active);
        reading?.setActive(active && !dragging);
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
            const saved = localStorage.getItem(positionKey);
            if (saved !== null) {
                const point = JSON.parse(saved);
                if (Array.isArray(point) && point.length === 2 &&
                    point.every(value => Number.isFinite(value) && value >= 0 && value <= 1)) position = point;
            }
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
    bindMovement(dock, {
        preview(next) {
            if (lift) {
                lift = 0;
                dock.style.removeProperty('--orbit-lift');
            }
            paintPosition(dock, next);
            idle.setActive(false);
            reading?.setActive(false);
        },
        commit(next) {
            const previous = position;
            position = next;
            paintPosition(dock, next);
            if (next && !placeDock()) position = previous;
            update();
            try {
                if (position) localStorage.setItem(positionKey, JSON.stringify(position));
                else localStorage.removeItem(positionKey);
            } catch {}
        },
        restore: update,
        greet: () => idle.react('touch'),
    });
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
