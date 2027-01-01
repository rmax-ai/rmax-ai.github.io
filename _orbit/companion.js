import { rig } from './animate.js';
import { createCompanion } from './dock.js';
import art from '../orbit/orbit.svg' with { type: 'text' };
const themeToggle = document.querySelector('.theme-toggle');
if (themeToggle && typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal)
    mount();

function mount() {
    const opener = document.createElement('button');
    opener.type = 'button';
    opener.dataset.orbitOpen = '';
    opener.setAttribute('aria-haspopup', 'dialog');
    opener.setAttribute('aria-controls', 'orbit-panel');
    opener.setAttribute('aria-label', 'Meet Orbit');
    opener.title = 'Meet Orbit';
    opener.innerHTML = '<img src="/orbit/orbit.svg" width="31" height="31" alt="">';
    themeToggle.before(opener);
    opener.closest('.toolbar').classList.add('has-orbit');
    const panel = document.createElement('dialog');
    panel.className = 'reading-panel';
    panel.id = 'orbit-panel';
    panel.setAttribute('aria-labelledby', 'orbit-title');
    panel.innerHTML = `
    <div class="orbit-head">
      <h2 id="orbit-title">Meet <em>Orbit</em></h2>
      <button data-orbit-close aria-label="Close Orbit" autofocus><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 5L19 19M5 19L19 5"/></svg></button>
    </div>
    <div class="orbit-stage">
      <div data-orbit-art>${art}</div>
      <canvas hidden tabindex="0" aria-label="Drag Orbit or use the arrow keys to rotate. Home resets the view."></canvas>
      <button data-orbit-mode>View in 3D</button>
      <button data-orbit-pause hidden>Pause</button>
    </div>
    <p data-orbit-fallback role="status" hidden>3D is unavailable. You can still try the 2D reactions.</p>
    <div class="orbit-reactions" role="group" aria-label="Try a reaction">
      <button data-reaction="curious">Curious</button>
      <button data-reaction="thinking">Thinking</button>
      <button data-reaction="joy">Joyful</button>
    </div>
    <p class="orbit-line" aria-live="polite"></p>
    <button class="primary" data-orbit-guide>Find a reading path</button>
    <button data-orbit-preference>Hide companion</button>`;
    document.body.append(panel);
    const $ = (s) => panel.querySelector(s);
    const svg = $('[data-orbit-art] svg'),
        canvas = $('canvas'),
        mode = $('[data-orbit-mode]'),
        pause = $('[data-orbit-pause]');
    const guide = document.getElementById('reading-path');
    const label = $('.orbit-line');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const companion = createCompanion(art, motion, $('[data-orbit-preference]'), opener);
    const flat = rig(null, null, svg);
    let solid,
        model = false,
        playing = false,
        time = 0,
        reaction = 'curious',
        frame,
        last = null;
    const draw = (reset = false) => (model ? solid(time, reaction, reset) : flat(time, reaction));
    const actions = panel.querySelectorAll('[data-reaction]');
    function stop() {
        playing = false;
        cancelAnimationFrame(frame);
        pause.textContent = 'Resume';
    }
    function tick(now) {
        if (!playing) return;
        if (last === null) last = now;
        if (now - last >= 1000 / 31) {
            time = Math.min(6, time + (now - last) / 1000);
            last = now;
            draw();
            if (time === 6) {
                stop();
                pause.hidden = true;
                return;
            }
        }
        frame = requestAnimationFrame(tick);
    }
    function start() {
        stop();
        last = null;
        playing = true;
        pause.hidden = false;
        pause.textContent = 'Pause';
        frame = requestAnimationFrame(tick);
    }
    function react(key) {
        stop();
        reaction = key;
        for (const action of actions)
            action.setAttribute('aria-pressed', String(action.dataset.reaction === key));
        time = motion.matches ? { curious: 2.5, thinking: 1.9, joy: 1.2 }[key] : 0;
        label.textContent = {
            curious: 'What would you like to explore?',
            thinking: 'How much time do you have to read?',
            joy: 'Let’s find your next read.',
        }[key];
        draw(true);
        if (!motion.matches) start();
        else pause.hidden = true;
    }
    function showModel(enabled) {
        model = enabled;
        canvas.hidden = !enabled;
        $('[data-orbit-art]').hidden = enabled;
        mode.textContent = enabled ? 'View in 2D' : 'View in 3D';
        draw(true);
    }
    function fallback() {
        showModel(false);
        mode.hidden = true;
        $('[data-orbit-fallback]').hidden = false;
    }
    canvas.addEventListener('webglcontextlost', fallback);
    mode.onclick = async () => {
        if (model) return showModel(false);
        mode.disabled = true;
        mode.textContent = 'Loading…';
        try {
            if (!solid) {
                const { create } = await import('/orbit/model.js');
                if (!panel.open) return;
                solid = create(canvas, svg);
            }
            showModel(true);
        } catch {
            fallback();
        } finally {
            mode.disabled = false;
            if (!model) mode.textContent = 'View in 3D';
        }
    };
    opener.onclick = () => {
        label.textContent = 'I’m Orbit, your guide to the lab.';
        for (const b of actions) b.setAttribute('aria-pressed', 'false');
        time = 0;
        reaction = 'curious';
        pause.hidden = true;
        showModel(false);
        $('[data-orbit-guide]').hidden = !guide || guide.hidden;
        panel.showModal();
        companion.enableOnFirstOpen();
        panel.scrollTop = 0;
    };
    for (const b of actions) b.onclick = () => react(b.dataset.reaction);
    pause.onclick = () => (playing ? stop() : start());
    $('[data-orbit-close]').onclick = () => panel.close();
    panel.onclose = () => {
        if (panel.open) return;
        stop();
        if (!document.querySelector('dialog[open]')) opener.focus({ preventScroll: true });
    };
    $('[data-orbit-guide]').onclick = () => {
        panel.close();
        guide.click();
    };
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop();
    });
    motion.onchange = () => {
        if (motion.matches && panel.open) {
            stop();
            pause.hidden = true;
        }
    };
}
