import * as T from 'three';
import { stage } from './stage.js';
import { model } from './orbit.mjs';
import { rig } from './animate.js';

export function create(canvas, svg) {
    const view = stage(canvas, model, 512);
    const pose = rig(T, view.m, svg);
    let angle = 0,
        start = 0,
        base = 0;
    const draw = () => view.draw(angle);
    canvas.onpointerdown = (e) => {
        canvas.setPointerCapture(e.pointerId);
        start = e.clientX;
        base = angle;
    };
    canvas.onpointermove = (e) => {
        if (!canvas.hasPointerCapture(e.pointerId)) return;
        angle = base + ((e.clientX - start) * Math.PI * 2) / canvas.clientWidth;
        draw();
    };
    canvas.onkeydown = (e) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(e.key)) return;
        e.preventDefault();
        angle = e.key === 'Home' ? 0 : angle + ((e.key === 'ArrowLeft' ? -1 : 1) * Math.PI) / 8;
        draw();
    };
    return (time, action, reset = false) => {
        if (reset) angle = 0;
        pose(time, action);
        draw();
    };
}
