// Transforms use the drawing's 512-unit viewBox.
const rest = 'translate(0, 0) scaleY(1)';
const blink = 'translate(0, 0) scaleY(0.13)';
const motions = {
    blink: {
        duration: 210,
        eyes: [rest, blink, rest],
    },
    left: {
        duration: 950,
        eyes: [rest, 'translate(-24px, 5px) scaleY(.93)', rest],
    },
    right: {
        duration: 1030,
        eyes: [rest, 'translate(22px, -6px) scaleY(.97)', rest],
    },
    touch: {
        duration: 680,
        eyes: [rest, 'translate(0, -13px) scaleY(1.13)', rest],
        body: ['none', 'translateY(-21px) rotate(4deg)', 'none'],
    },
    section: {
        duration: 1320,
        eyes: [rest, 'translate(-24px, 12px) scaleY(.88)', rest],
        body: ['none', 'rotate(-4deg)', 'none'],
    },
    end: {
        duration: 800,
        eyes: [rest, 'translate(0, 12px) scaleY(.57)', rest],
        body: ['none', 'translateY(12px) rotate(5deg)', 'none'],
    },
};

const idle = [
    { delay: 4100, kind: 'blink' },
    { delay: 5700, kind: 'left' },
    { delay: 4700, kind: 'blink' },
    { delay: 7300, kind: 'right' },
    { delay: 5800, kind: 'blink' },
];

export function createIdle(svg, motion) {
    const eyes = svg.querySelector('[data-eyes]');
    const body = svg.querySelector('[data-hover]');
    for (const element of [eyes, body]) {
        element.style.transformBox = 'fill-box';
        element.style.transformOrigin = 'center';
    }

    let active = false;
    let timer;
    let animations = [];
    let idleIndex = 0;
    const canAnimate = () => !motion.matches && typeof eyes.animate === 'function';

    function clear() {
        clearTimeout(timer);
        for (const animation of animations) animation.cancel();
        animations = [];
        eyes.style.removeProperty('transform');
        body.style.removeProperty('transform');
    }

    function schedule(after = 0) {
        if (!active || !canAnimate()) return;
        const next = idle[idleIndex];
        timer = setTimeout(() => {
            idleIndex = (idleIndex + 1) % idle.length;
            react(next.kind);
        }, after + next.delay);
    }

    function react(kind) {
        if (!active || !Object.hasOwn(motions, kind)) return;
        clear();
        const pose = motions[kind];
        if (!canAnimate()) {
            eyes.style.transform = pose.eyes[1];
            if (pose.body) body.style.transform = pose.body[1];
            return;
        }

        const options = { duration: pose.duration, easing: 'ease-in-out' };
        animations.push(eyes.animate({ transform: pose.eyes }, options));
        if (pose.body) animations.push(body.animate({ transform: pose.body }, options));
        schedule(pose.duration);
    }

    function reset() {
        clear();
        schedule();
    }

    return {
        react,
        reset,
        setActive(visible) {
            if (active === visible) return;
            active = visible;
            reset();
        },
    };
}
