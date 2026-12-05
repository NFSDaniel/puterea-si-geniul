import type { SceneModule } from '../../engine/Scene';
import { gsap } from '../../engine/gsap';
import { ACTS } from '../../content/script';
import { el, svg, svgLayer, hide, revealIn, wordReveal, drawIn, makeCanvas, rand, fitTimeline } from '../../engine/helpers';
import { BRASS, PARCH, abs, frame } from './common';

interface Dot { x: number; y: number; lit: number; ember: number; row: number; px: number; py: number; }
const ROWS = [3, 5, 7, 9, 11, 12];
const GOLD: [number, number, number] = [255, 213, 138];
const DARK: [number, number, number] = [70, 52, 42];
const RED: [number, number, number] = [196, 50, 44];
const ICE: [number, number, number] = [196, 222, 245];
const mix = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

interface N {
  fr: SVGPathElement[]; kick: HTMLElement; title: HTMLElement; tbl: SVGGElement; tblDraw: SVGElement[]; chairs: SVGElement;
  caps: HTMLElement[]; counter: HTMLElement; rl: SVGGElement; quote: HTMLElement; sub: HTMLElement;
}
let n: N;
let dots: Dot[] = [];
let cv: ReturnType<typeof makeCanvas> | null = null;
const fx = { a: 0, ice: 0, s: 1, tx: 0, ty: 0 };
const count = { v: 0 };

export const scene: SceneModule = {
  id: 4,
  title: 'Secvența 2 – Ospățul și piramida de capete (Cap. III)',
  mount({ root, data }) {
    fx.a = 0; fx.ice = 0; fx.s = 1; fx.tx = 0; fx.ty = 0; count.v = 0;
    const f = frame(root);
    const kick = el('div', 'kicker', root, ACTS[1].work);
    abs(kick, 'left:120px;top:78px;font-size:24px');
    const title = el('h1', 'title', root, data.title);
    abs(title, 'left:120px;top:112px;font-size:60px;text-transform:none;font-style:italic;font-weight:500;letter-spacing:.01em;white-space:nowrap');

    const sv = svgLayer(root);
    const tbl = svg('g', {}, sv);
    const tblDraw = [
      svg('rect', { x: 250, y: 420, width: 1420, height: 180, rx: 26, fill: 'rgba(42,28,20,.65)', stroke: BRASS, 'stroke-width': 3 }, tbl),
      svg('path', { d: 'M310 510H1610', stroke: BRASS, 'stroke-width': 1.5, opacity: 0.4, fill: 'none', 'stroke-dasharray': '2 14', 'stroke-linecap': 'round' }, tbl),
    ];
    const chairs = svg('g', { fill: 'rgba(42,28,20,.8)', stroke: BRASS, 'stroke-width': 1.5, opacity: 0.5 }, tbl);
    for (let i = 0; i < 12; i++) {
      svg('rect', { x: 330 + i * 110, y: 380, width: 46, height: 26, rx: 6 }, chairs);
      svg('rect', { x: 330 + i * 110, y: 614, width: 46, height: 26, rx: 6 }, chairs);
    }

    // dots: table layout (24 top + 23 bottom) and pyramid layout
    dots = [];
    for (let i = 0; i < 24; i++) dots.push({ x: 330 + i * 54.8, y: 458, lit: 0, ember: 0, row: 0, px: 0, py: 0 });
    for (let i = 0; i < 23; i++) dots.push({ x: 330 + i * 57.3, y: 562, lit: 0, ember: 0, row: 0, px: 0, py: 0 });
    const cells: { x: number; y: number; row: number }[] = [];
    ROWS.forEach((c, r) => { for (let k = 0; k < c; k++) cells.push({ x: 960 + (k - (c - 1) / 2) * 64, y: 330 + r * 78, row: r }); });
    const byX = [...dots].sort((a, b) => a.x - b.x);
    cells.sort((a, b) => a.x - b.x || a.y - b.y);
    byX.forEach((d, i) => { d.px = cells[i].x; d.py = cells[i].y; d.row = cells[i].row; });
    cv = makeCanvas(root);

    // rank labels
    const sv2 = svgLayer(root);
    const rl = svg('g', {}, sv2);
    ROWS.forEach((c, r) => {
      const t = svg('text', { x: 960 - (c - 1) * 32 - 56, y: 330 + r * 78 + 9, 'text-anchor': 'middle', fill: PARCH, opacity: 0.5, style: 'font-family:var(--font-ui);font-size:24px;letter-spacing:.1em' }, rl);
      t.textContent = ['I', 'II', 'III', 'IV', 'V', 'VI'][r];
    });
    gsap.set(rl, { svgOrigin: '960 530' });

    const counter = el('div', '', root, '0');
    abs(counter, 'right:150px;top:56px;font-family:var(--font-display);font-size:190px;font-weight:600;line-height:1;color:var(--accent2);font-variant-numeric:tabular-nums');
    const caps = [0, 1, 2].map((i) => {
      const c = el('div', 'body-text', root, data.bullets[i]);
      abs(c, 'left:260px;top:872px;width:1400px;text-align:center;font-size:40px;font-weight:300');
      return c;
    });
    const quote = el('p', 'quote', root, data.quotes[0]);
    abs(quote, 'left:900px;top:400px;width:900px;font-size:124px;white-space:nowrap');
    const sub = el('div', 'kicker', root, 'cruzime rece · putere absolută');
    abs(sub, 'left:906px;top:572px;font-size:30px;letter-spacing:.2em;white-space:nowrap;color:#BFD8F0');

    n = { fr: f.paths, kick, title, tbl, tblDraw, chairs, caps, counter, rl, quote, sub };
    hide(kick, title, tbl, counter, ...caps, rl, quote, sub);
    gsap.set(f.paths, { autoAlpha: 0 });
  },
  tick(_dt, t) {
    if (!cv) return;
    const { ctx } = cv;
    ctx.clearRect(0, 0, 1920, 1080);
    if (fx.a <= 0.001) return;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      const I = Math.max(d.lit, d.ember * 0.85);
      if (I < 0.01 && d.lit < 0.01) { /* dead ember core still drawn dimly */ }
      let c = mix(DARK, GOLD, d.lit);
      if (d.ember > 0) c = mix(c, mix([150, 120, 60], RED, d.row / 5), d.ember);
      c = mix(c, ICE, fx.ice);
      const X = 960 + (d.x - 960) * fx.s + fx.tx, Y = 530 + (d.y - 530) * fx.s + fx.ty;
      const fl = 0.82 + 0.18 * Math.sin(t * 9 + i * 1.7) * Math.sin(t * 3.1 + i);
      const R = 46 * fx.s * (0.8 + 0.4 * I);
      if (I > 0.02) {
        const g = ctx.createRadialGradient(X, Y, 0, X, Y, R);
        const col = `${c[0] | 0},${c[1] | 0},${c[2] | 0}`;
        g.addColorStop(0, `rgba(${col},${(0.75 * I * fl * fx.a).toFixed(3)})`);
        g.addColorStop(0.4, `rgba(${col},${(0.25 * I * fl * fx.a).toFixed(3)})`);
        g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(X, Y, R, 0, 6.2832); ctx.fill();
      }
      ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${((0.45 + 0.55 * I) * fx.a).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(X, Y, 10 * fx.s * (0.9 + 0.2 * I), 0, 6.2832); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  },
  unmount() { cv = null; dots = []; },
  steps: [
    () => {
      const tl = gsap.timeline();
      tl.set(n.fr, { autoAlpha: 1 }, 0);
      tl.add(drawIn(n.fr, { duration: 2, stagger: 0.15 }), 0);
      tl.add(revealIn(n.kick), 0.3);
      tl.add(revealIn(n.title, { duration: 1.1, blur: 12 }), 0.5);
      tl.set(n.tbl, { autoAlpha: 1 }, 0.9);
      tl.add(drawIn(n.tblDraw, { duration: 1.6, stagger: 0.2 }), 0.9);
      tl.fromTo(n.chairs, { autoAlpha: 0 }, { autoAlpha: 0.5, duration: 1 }, 1.6);
      // candles light one by one
      tl.fromTo(fx, { a: 0 }, { a: 1, duration: 0.4 }, 1.5);
      dots.forEach((d, i) => tl.fromTo(d, { lit: 0 }, { lit: 1, duration: 0.6, ease: 'power2.out' }, 1.6 + i * 0.022));
      tl.add(revealIn(n.caps[0], { duration: 1 }), 2.2);
      // extinguish
      tl.to(n.caps[0], { autoAlpha: 0, y: -14, duration: 0.7 }, 3.6);
      tl.add(revealIn(n.caps[1], { duration: 1 }), 3.9);
      tl.add(revealIn(n.counter, { duration: 0.8, y: 10 }), 3.4);
      const order = dots.map((_, i) => i).sort(() => rand(-1, 1));
      order.forEach((di, k) => tl.fromTo(dots[di], { lit: 1 }, { lit: 0, duration: 0.35, ease: 'power2.in', immediateRender: false }, 4.0 + k * 0.058));
      tl.fromTo(count, { v: 0 }, { v: 47, duration: 47 * 0.058 + 0.3, ease: 'none', immediateRender: false, onUpdate: () => { n.counter.textContent = String(Math.round(count.v)); } }, 4.0);
      // pyramid by rank
      const T = 7.1;
      tl.to(n.caps[1], { autoAlpha: 0, y: -14, duration: 0.7 }, T - 0.2);
      tl.add(revealIn(n.caps[2], { duration: 1 }), T + 1.2);
      tl.to(n.tbl, { opacity: 0.12, duration: 1.4 }, T);
      dots.forEach((d) => {
        tl.to(d, { x: d.px, y: d.py, duration: 1.9, ease: 'power3.inOut' }, T + rand(0, 0.5));
      });
      [...dots].sort((a, b) => a.row - b.row).forEach((d, k) => tl.fromTo(d, { ember: 0 }, { ember: 1, duration: 0.8, ease: 'power2.out', immediateRender: false }, T + 1.6 + k * 0.045));
      tl.fromTo(n.rl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, T + 2.4);
      return fitTimeline(tl);
    },
    (ctx) => {
      const tl = gsap.timeline();
      tl.to(n.caps[2], { autoAlpha: 0, duration: 0.6 }, 0);
      tl.to(fx, { s: 0.78, tx: -470, ty: 10, duration: 1.6, ease: 'power3.inOut' }, 0);
      tl.to(n.rl, { scale: 0.78, x: -470, y: 10, svgOrigin: '960 530', duration: 1.6, ease: 'power3.inOut' }, 0);
      tl.to(ctx.ambient.params, { glacial: 1, duration: 2.4, ease: 'power2.inOut' }, 0.4);
      tl.to(fx, { ice: 1, duration: 2.4, ease: 'power2.inOut' }, 0.4);
      tl.add(wordReveal(n.quote, { stagger: 0.14, duration: 1.1, y: 36, blur: 14 }), 1.0);
      tl.add(revealIn(n.sub, { duration: 1.2, y: 14 }), 2.5);
      tl.to(n.quote, { color: '#DCEBFA', duration: 1.4 }, 3.0);
      return fitTimeline(tl);
    },
  ],
};
