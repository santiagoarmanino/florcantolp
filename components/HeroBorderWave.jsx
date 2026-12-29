'use client';

import { useEffect, useRef } from 'react';

const GAP = 24;
const RADIUS_VMIN = 26;
const SPEED_IN = 0.5;
const SPEED_OUT = 0.6;
const REST_SCALE = 0.13;
const MIN_HOVER_SCALE = 1;
const MAX_HOVER_SCALE = 2.7;
const WAVE_SPEED = 1200;
const WAVE_WIDTH = 180;

const PALETTE = [
    { type: 'solid', value: '#22c55e' },
    { type: 'solid', value: '#06b6d4' },
    { type: 'solid', value: '#f97316' },
    { type: 'solid', value: '#ef4444' },
    { type: 'solid', value: '#facc15' },
    { type: 'solid', value: '#ec4899' },
    { type: 'solid', value: '#9ca3af' },
    { type: 'solid', value: '#a78bfa' },
    { type: 'solid', value: '#60a5fa' },
    { type: 'solid', value: '#34d399' },
    { type: 'gradient', stops: ['#6366f1', '#3b82f6'] },
    { type: 'gradient', stops: ['#06b6d4', '#6366f1'] },
    { type: 'gradient', stops: ['#22c55e', '#06b6d4'] },
    { type: 'gradient', stops: ['#f97316', '#ef4444'] },
    { type: 'gradient', stops: ['#8b5cf6', '#06b6d4'] },
    { type: 'gradient', stops: ['#3b82f6', '#8b5cf6'] },
    { type: 'gradient', stops: ['#34d399', '#3b82f6'] },
];

const SHAPE_TYPES = ['circle', 'pill', 'star', 'star'];

function rnd(min, max) {
    return Math.random() * (max - min) + min;
}
function rndInt(min, max) {
    return Math.floor(rnd(min, max + 1));
}
function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}
function smoothstep(t) {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
}
function durationToFactor(seconds) {
    if (seconds <= 0) return 1;
    return 1 - Math.pow(0.05, 1 / (60 * seconds));
}

function drawCircle(ctx, size) {
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();
}

function drawPill(ctx, size) {
    const w = size * 0.48;
    const h = size;
    ctx.beginPath();
    if (ctx.roundRect) {
        ctx.roundRect(-w, -h, w * 2, h * 2, w);
    } else {
        ctx.arc(0, 0, size * 0.7, 0, Math.PI * 2);
    }
    ctx.fill();
}

function drawStar(ctx, size, points, innerRatio) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
        const angle = (i * Math.PI) / points - Math.PI / 2;
        const r = i % 2 === 0 ? size : size * innerRatio;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
}

function drawShape(ctx, shape) {
    switch (shape.type) {
        case 'circle':
            return drawCircle(ctx, shape.size / 1.5);
        case 'pill':
            return drawPill(ctx, shape.size / 1.4);
        case 'star':
            return drawStar(ctx, shape.size, shape.points, shape.innerRatio);
    }
}

function resolveFill(ctx, colorDef, size) {
    if (colorDef.type === 'solid') return colorDef.value;
    const grad = ctx.createRadialGradient(0, -size * 0.3, 0, 0, size * 0.3, size * 1.5);
    grad.addColorStop(0, colorDef.stops[0]);
    grad.addColorStop(1, colorDef.stops[1]);
    return grad;
}

function randomStarProps() {
    return {
        points: rndInt(4, 10),
        innerRatio: rnd(0.1, 0.5),
    };
}

export default function HeroBorderWave() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        let grid = null;
        let rafId = null;
        let pointer = null;
        let activity = 0;
        let waves = [];
        let innerBox = null;

        function measureInnerBox(canvasRect) {
            const heroEl = document.querySelector('.video-hero');
            if (!heroEl) return null;
            const r = heroEl.getBoundingClientRect();
            return {
                left: r.left - canvasRect.left,
                top: r.top - canvasRect.top,
                right: r.right - canvasRect.left,
                bottom: r.bottom - canvasRect.top,
            };
        }

        function buildGrid(W, H, box) {
            const cols = Math.floor(W / GAP);
            const rows = Math.floor(H / GAP);
            const offsetX = (W - (cols - 1) * GAP) / 2;
            const offsetY = (H - (rows - 1) * GAP) / 2;
            const shapes = [];
            const pad = 6;

            for (let row = 0; row < rows; row++) {
                for (let col = 0; col < cols; col++) {
                    const x = offsetX + col * GAP;
                    const y = offsetY + row * GAP;

                    // Keep only dots located in the white border around .video-hero
                    if (
                        box &&
                        x > box.left - pad &&
                        x < box.right + pad &&
                        y > box.top - pad &&
                        y < box.bottom + pad
                    ) {
                        continue;
                    }

                    const type = pick(SHAPE_TYPES);
                    const shape = {
                        x,
                        y,
                        type,
                        color: pick(PALETTE),
                        angle: rnd(0, Math.PI * 2),
                        size: GAP * 0.44,
                        scale: REST_SCALE,
                        maxScale: rnd(MIN_HOVER_SCALE, MAX_HOVER_SCALE),
                        hovered: false,
                    };
                    if (type === 'star') Object.assign(shape, randomStarProps());
                    shapes.push(shape);
                }
            }

            return { shapes, width: W, height: H };
        }

        function init() {
            const parent = canvas.parentElement;
            const W = parent ? parent.clientWidth : window.innerWidth;
            const H = parent ? parent.clientHeight : window.innerHeight;
            const dpr = window.devicePixelRatio || 1;

            canvas.width = W * dpr;
            canvas.height = H * dpr;
            canvas.style.width = `${W}px`;
            canvas.style.height = `${H}px`;
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.scale(dpr, dpr);

            const canvasRect = canvas.getBoundingClientRect();
            innerBox = measureInnerBox(canvasRect);
            grid = buildGrid(W, H, innerBox);
        }

        function tick() {
            if (!grid) {
                rafId = requestAnimationFrame(tick);
                return;
            }

            const { shapes, width, height } = grid;
            const radius = Math.min(width, height) * (RADIUS_VMIN / 100);
            const now = performance.now();

            ctx.clearRect(0, 0, width, height);

            activity *= 0.93;

            const maxDist = Math.sqrt(width * width + height * height);
            waves = waves.filter(
                (w) => ((now - w.startTime) / 1000) * WAVE_SPEED < maxDist + WAVE_WIDTH
            );

            for (let i = 0; i < shapes.length; i++) {
                const shape = shapes[i];

                let pointerInfluence = 0;
                if (pointer && activity > 0.001) {
                    const dx = shape.x - pointer.x;
                    const dy = shape.y - pointer.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    pointerInfluence = smoothstep(1 - dist / radius) * activity;

                    if (pointerInfluence > 0.05 && !shape.hovered) {
                        shape.hovered = true;
                        shape.maxScale = rnd(MIN_HOVER_SCALE, MAX_HOVER_SCALE);
                        shape.angle = rnd(0, Math.PI * 2);
                        if (shape.type === 'star') Object.assign(shape, randomStarProps());
                    } else if (pointerInfluence <= 0.05) {
                        shape.hovered = false;
                    }
                } else {
                    shape.hovered = false;
                }

                let waveInfluence = 0;
                for (let j = 0; j < waves.length; j++) {
                    const wave = waves[j];
                    const waveRadius = ((now - wave.startTime) / 1000) * WAVE_SPEED;
                    const wdx = shape.x - wave.x;
                    const wdy = shape.y - wave.y;
                    const wdist = Math.sqrt(wdx * wdx + wdy * wdy);
                    const t = 1 - Math.abs(wdist - waveRadius) / WAVE_WIDTH;
                    if (t > 0) waveInfluence = Math.max(waveInfluence, Math.sin(Math.PI * t));
                }

                const pointerTarget =
                    REST_SCALE + pointerInfluence * (shape.maxScale - REST_SCALE);
                const waveTarget =
                    REST_SCALE + waveInfluence * (shape.maxScale - REST_SCALE);
                const target = Math.max(pointerTarget, waveTarget);

                const factor =
                    target > shape.scale
                        ? durationToFactor(SPEED_IN)
                        : durationToFactor(SPEED_OUT);
                shape.scale += (target - shape.scale) * factor;

                if (shape.scale < REST_SCALE * 0.15) continue;

                ctx.save();
                ctx.translate(shape.x, shape.y);
                ctx.rotate(shape.angle);
                ctx.scale(shape.scale, shape.scale);
                ctx.fillStyle = resolveFill(ctx, shape.color, shape.size);
                drawShape(ctx, shape);
                ctx.restore();
            }

            rafId = requestAnimationFrame(tick);
        }

        function onMove(e) {
            const rect = canvas.getBoundingClientRect();
            const localX = e.clientX - rect.left;
            const localY = e.clientY - rect.top;

            // Only excite the border dots when the cursor is near or over the border area
            if (localY < -40 || localY > rect.height + 40) return;

            if (innerBox) {
                const margin = 35;
                const insideDeepHero =
                    localX > innerBox.left + margin &&
                    localX < innerBox.right - margin &&
                    localY > innerBox.top + margin &&
                    localY < innerBox.bottom - margin;

                if (insideDeepHero) {
                    return;
                }
            }

            pointer = { x: localX, y: localY };
            activity = 1;
        }

        function onClick(e) {
            const rect = canvas.getBoundingClientRect();
            const localX = e.clientX - rect.left;
            const localY = e.clientY - rect.top;
            if (localY < 0 || localY > rect.height) return;
            if (
                innerBox &&
                localX > innerBox.left &&
                localX < innerBox.right &&
                localY > innerBox.top &&
                localY < innerBox.bottom
            ) {
                return;
            }
            waves.push({ x: localX, y: localY, startTime: performance.now() });
        }

        init();
        rafId = requestAnimationFrame(tick);

        window.addEventListener('resize', init);
        window.addEventListener('pointermove', onMove);
        window.addEventListener('click', onClick);

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            window.removeEventListener('resize', init);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('click', onClick);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="hero-border-wave-canvas"
            aria-hidden="true"
        />
    );
}
