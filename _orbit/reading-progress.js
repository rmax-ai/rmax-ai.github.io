const SETTLE_MS = 650;
const SECTION_COOLDOWN_MS = 10000;

export function trackReading(article, react) {
    const body = article.querySelector('.post-content') ?? article;
    const headings = [...body.querySelectorAll('h2, h3')].filter(
        (heading) => !heading.closest('nav, aside, footer')
    );
    const visited = new Set();
    let active = false;
    let settleTimer;
    let lastY;
    let furthestMiddleY = null;
    let lastReaction = -Infinity;
    let finished = false;

    function settled() {
        const height = window.innerHeight;
        const y = window.scrollY;
        const movedDown = y > lastY;
        lastY = y;
        if (!movedDown) return;

        const bounds = body.getBoundingClientRect();
        const nearEnd = bounds.bottom > height * 0.25 && bounds.bottom <= height;
        // A restored position or a jump straight to the end should stay quiet.
        // First see the reader settle with a substantial part of the article still below.
        if (bounds.top <= height * 0.25 && bounds.bottom > height * 1.5) {
            furthestMiddleY = Math.max(furthestMiddleY ?? y, y);
        }
        if (!finished && nearEnd && furthestMiddleY !== null && y >= furthestMiddleY + height * 0.3) {
            finished = true;
            lastReaction = performance.now();
            react('end');
            return;
        }

        // Prefer a heading near the upper reading line if several are visible.
        let current;
        let nearest = Infinity;
        for (const heading of headings) {
            const rect = heading.getBoundingClientRect();
            if (!rect.height || rect.top < height * 0.15 || rect.top > height * 0.65) continue;
            const distance = Math.abs(rect.top - height * 0.3);
            if (distance < nearest) {
                current = heading;
                nearest = distance;
            }
        }
        if (!current || visited.has(current)) return;
        visited.add(current);
        const now = performance.now();
        if (now - lastReaction < SECTION_COOLDOWN_MS) return;
        lastReaction = now;
        react('section');
    }

    function onScroll() {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(settled, SETTLE_MS);
    }

    return {
        setActive(next) {
            if (active === next) return;
            active = next;
            if (next) {
                lastY = window.scrollY;
                window.addEventListener('scroll', onScroll, { passive: true });
            } else {
                window.removeEventListener('scroll', onScroll);
                clearTimeout(settleTimer);
            }
        },
    };
}
