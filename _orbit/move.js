const margin = 12;
const threshold = 6;
const step = 24;
const directions = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
};

export function positionAt(dock, left, top) {
    const { width, height } = dock.getBoundingClientRect();
    const availableX = Math.max(1, document.documentElement.clientWidth - width - 2 * margin);
    const availableY = Math.max(1, window.innerHeight - height - 2 * margin);
    return [
        Math.min(1, Math.max(0, (left - margin) / availableX)),
        Math.min(1, Math.max(0, (top - margin) / availableY)),
    ];
}

export function paintPosition(dock, position) {
    if (!position) {
        dock.style.removeProperty('--orbit-right');
        dock.style.removeProperty('--orbit-bottom');
        return;
    }
    const { width, height } = dock.getBoundingClientRect();
    const availableX = Math.max(0, document.documentElement.clientWidth - width - 2 * margin);
    const availableY = Math.max(0, window.innerHeight - height - 2 * margin);
    dock.style.setProperty('--orbit-right', margin + (1 - position[0]) * availableX + 'px');
    dock.style.setProperty('--orbit-bottom', margin + (1 - position[1]) * availableY + 'px');
}

export function bindMovement(dock, { preview, commit, restore, greet }) {
    let drag;
    let suppressClick = false;

    function start(event) {
        if (!event.isPrimary || event.button !== 0 || drag) return;
        // Suppress native image dragging and selection under the floating button.
        event.preventDefault();
        dock.focus({ preventScroll: true });
        suppressClick = false;
        const { left, top } = dock.getBoundingClientRect();
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left, top, moved: false };
        dock.setPointerCapture(event.pointerId);
    }
    function move(event) {
        if (drag?.id !== event.pointerId) return;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < threshold) return;
        drag.moved = true;
        dock.setAttribute('data-orbit-dragging', '');
        preview(positionAt(dock, drag.left + dx, drag.top + dy));
    }
    function cancel(event) {
        if (drag?.id !== event.pointerId) return;
        const { moved } = drag;
        drag = undefined;
        dock.removeAttribute('data-orbit-dragging');
        if (moved) {
            suppressClick = true;
            restore();
        }
    }

    dock.addEventListener('dragstart', event => event.preventDefault());
    dock.addEventListener('pointerdown', start);
    dock.addEventListener('pointermove', move);
    dock.addEventListener('pointerup', event => {
        if (drag?.id !== event.pointerId) return;
        const moved = drag.moved;
        const destination = positionAt(dock, drag.left + event.clientX - drag.x, drag.top + event.clientY - drag.y);
        drag = undefined;
        dock.removeAttribute('data-orbit-dragging');
        if (moved) {
            suppressClick = true;
            commit(destination);
        }
    });
    dock.addEventListener('pointercancel', cancel);
    dock.addEventListener('lostpointercapture', cancel);
    dock.addEventListener('click', event => {
        const dragClick = suppressClick && event.detail > 0;
        suppressClick = false;
        if (!dragClick) greet();
    });
    dock.addEventListener('focus', () => {
        if (dock.matches(':focus-visible')) greet();
    });
    dock.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === 'Home') {
            event.preventDefault();
            commit(null);
            return;
        }
        const offset = Object.hasOwn(directions, event.key) && directions[event.key];
        if (!offset) return;
        event.preventDefault();
        const { left, top } = dock.getBoundingClientRect();
        commit(positionAt(dock, left + offset[0], top + offset[1]));
    });
}
