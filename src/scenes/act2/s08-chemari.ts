import type { SceneModule } from '../../engine/Scene';
import { gsap } from '../../engine/gsap';
import { el, svg, svgLayer, hide, revealIn, wordReveal, drawIn, makeCanvas, rand, clamp, lerp, fitTimeline } from '../../engine/helpers';
import { abs, hideDraw, glowDiv, defsGlow } from './common';

const N = 1100;
const CX = 960;
interface P {
  ax: number; ay: number; dx: number; dy: number; side: number; wing: number;
  ca: number[]; cd: number[]; dl: number; ox: number; oy: number; sw: number; ph: number; s: number;
  jx: number; jy: number;
}
const ANG = [[214, 230, 255], [127, 168, 255], [255, 255, 255]];
const DEM_V = [176, 74, 255], DEM_D = [110, 36, 190], DEM_G = [242, 200, 107];

// state tweened by the timelines
const st = { rise: 0, morph: 0, dual: 0, chaos: 0, cy: 400, sc: 1.2, alpha: 1 };
let parts: P[] = [];
let cv: ReturnType<typeof makeCanvas>;
let titleBox: HTMLElement, capA: HTMLElement, capB: HTMLElement, thesis: HTMLElement;
let winPaths: SVGElement[], sil: SVGGElement, winGlow: HTMLElement, angGlow: HTMLElement, demShadow: HTMLElement;
let rings1: SVGEllipseElement[], rings2: SVGEllipseElement[], gapLine: SVGLineElement, beam: SVGLineElement, gapG: SVGGElement, impact: SVGCircleElement;

function mk(): P[] {
  const out: P[] = [];
  const base = (): P => ({
    ax: 0, ay: 0, dx: 0, dy: 0, side: 0, wing: 0, ca: ANG[Math.random() < 0.55 ? 0 : Math.random() < 0.6 ? 1 : 2], cd: DEM_V,
    dl: rand(0, 0.9), ox: CX + rand(-110, 110), oy: 720 + rand(-10, 40), sw: rand(-120, 120), ph: rand(0, 6.28), s: rand(1.6, 3.2),
    jx: rand(-1, 1), jy: rand(-1, 1),
  });
  // body (170)
  for (let i = 0; i < 170; i++) {
    const p = base();
    const k = i < 110 ? 0 : i < 135 ? 1 : 2;
    if (k === 0) {
      const f = Math.random(), y = -90 + f * 260, hw = 16 + 44 * Math.pow(f, 1.2);
      p.ax = rand(-hw, hw); p.ay = y;
      const g = Math.random(), y2 = -90 + g * 240, hw2 = 14 + 20 * Math.pow(g, 0.8);
      p.dx = rand(-hw2, hw2); p.dy = y2; p.cd = Math.random() < 0.2 ? DEM_G : DEM_D;
    } else if (k === 1) {
      const a = rand(0, 6.28), r = 22 * Math.sqrt(Math.random());
      p.ax = Math.cos(a) * r; p.ay = -125 + Math.sin(a) * r;
      p.dx = p.ax; p.dy = p.ay; p.cd = DEM_D;
    } else {
      const a = rand(0, 6.28);
      p.ax = Math.cos(a) * 44; p.ay = -165 + Math.sin(a) * 12; p.ca = ANG[2];
      // demon: horns
      const t = Math.random(), sx = Math.random() < 0.5 ? -1 : 1;
      p.dx = sx * (14 + 34 * Math.sin(t * 1.1)); p.dy = -140 - 75 * t; p.cd = DEM_G;
    }
    p.side = p.ax < 0 ? 0 : 1;
    out.push(p);
  }
  const S = [24, -60], W = [190, -250], T = [[370, -110], [340, 40], [250, 150], [120, 170]], B = [24, 70];
  const tri = [[W, T[0], T[1]], [W, T[1], T[2]], [W, T[2], T[3]], [W, T[3], B], [S, W, B]];
  const spokes = [[S, W], [W, T[0]], [W, T[1]], [W, T[2]], [W, T[3]]];
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 465; i++) {
      const p = base();
      p.wing = 1; p.side = sx < 0 ? 0 : 1;
      // angel feathered wing
      const u = Math.pow(Math.random(), 0.85), v = (Math.floor(Math.random() * 7) + Math.random() * 0.4) / 7;
      const xl = 30 + 330 * u, yl = -40 - 210 * Math.sin(u * 1.5), L = 250 * (1 - 0.75 * u);
      p.ax = sx * (xl + v * 40 * u); p.ay = yl + v * L;
      // demon bat wing
      let x: number, y: number;
      if (Math.random() < 0.3) {
        const sp = spokes[Math.floor(Math.random() * spokes.length)], t = Math.random();
        x = lerp(sp[0][0], sp[1][0], t); y = lerp(sp[0][1], sp[1][1], t);
        p.cd = Math.random() < 0.55 ? DEM_G : DEM_V;
      } else {
        const tr = tri[Math.floor(Math.random() * tri.length)];
        let a = Math.random(), b = Math.random();
        if (a + b > 1) { a = 1 - a; b = 1 - b; }
        x = tr[0][0] + a * (tr[1][0] - tr[0][0]) + b * (tr[2][0] - tr[0][0]);
        y = tr[0][1] + a * (tr[1][1] - tr[0][1]) + b * (tr[2][1] - tr[0][1]);
        p.cd = Math.random() < 0.12 ? DEM_G : Math.random() < 0.5 ? DEM_V : DEM_D;
      }
      p.dx = sx * x; p.dy = y;
      out.push(p);
    }
  }
  return out;
}

export const scene: SceneModule = {
  id: 8, title: 'Secvența 1 – Chemările Cătălinei',
  mount({ root, data }) {
    Object.assign(st, { rise: 0, morph: 0, dual: 0, chaos: 0, cy: 400, sc: 1.2, alpha: 1 });
    parts = mk();
    demShadow = glowDiv(root, CX, 400, 560, '60,10,110', 0.85);
    angGlow = glowDiv(root, CX, 400, 520, '127,168,255', 0.38);
    winGlow = glowDiv(root, CX, 860, 360, '255,170,80', 0.5);
    hide(demShadow, angGlow, winGlow);

    const s = svgLayer(root);
    defsGlow(s, 'g8', '255,200,110');
    // window with Cătălina
    const wg = svg('g', { fill: 'none', stroke: '#E8A857', 'stroke-width': 4, 'stroke-linejoin': 'round' }, s);
    const frame = svg('path', { d: 'M850 1010 V790 Q850 695 960 695 Q1070 695 1070 790 V1010 Z' }, wg);
    const bars = svg('path', { d: 'M960 695 V1010 M850 860 H1070', 'stroke-width': 2.5, opacity: 0.6 }, wg);
    winPaths = [frame, bars];
    hideDraw(winPaths);
    const fillW = svg('path', { d: 'M852 1008 V790 Q852 697 960 697 Q1068 697 1068 790 V1008 Z', fill: 'rgba(255,170,80,.28)', stroke: 'none' }, wg);
    winPaths.push(fillW);
    gsap.set(fillW, { opacity: 0 });
    sil = svg('g', { fill: '#07040C' }, s) as SVGGElement;
    svg('circle', { cx: 958, cy: 818, r: 26 }, sil);
    svg('path', { d: 'M890 1010 Q890 884 958 868 Q1026 884 1026 1010Z' }, sil);
    svg('path', { d: 'M1008 905 Q1050 850 1040 770', fill: 'none', stroke: '#07040C', 'stroke-width': 15, 'stroke-linecap': 'round' }, sil);
    gsap.set(sil, { opacity: 0 });
    const mkRings = (col: string) => [0, 1, 2].map(() => {
      const e = svg('ellipse', { cx: CX, cy: 700, rx: 110, ry: 26, fill: 'none', stroke: col, 'stroke-width': 3 }, s);
      gsap.set(e, { opacity: 0 });
      return e;
    });
    rings1 = mkRings('#9FC0FF'); rings2 = mkRings('#B04AFF');
    gapG = svg('g', {}, s) as SVGGElement;
    gapLine = svg('line', { x1: 480, y1: 622, x2: 1440, y2: 622, stroke: '#E6ECFF', 'stroke-width': 2, 'stroke-dasharray': '4 14', opacity: 0.8 }, gapG);
    svg('line', { x1: 480, y1: 608, x2: 480, y2: 636, stroke: '#E6ECFF', 'stroke-width': 2 }, gapG);
    svg('line', { x1: 1440, y1: 608, x2: 1440, y2: 636, stroke: '#E6ECFF', 'stroke-width': 2 }, gapG);
    beam = svg('line', { x1: CX, y1: 690, x2: CX, y2: 640, stroke: '#FFE3A8', 'stroke-width': 4, 'stroke-linecap': 'round' }, s);
    impact = svg('circle', { cx: CX, cy: 632, r: 14, fill: 'none', stroke: '#FFE3A8', 'stroke-width': 2 }, s);
    hideDraw([gapLine, beam]);
    gsap.set(gapG.children[1], { opacity: 0 }); gsap.set(gapG.children[2], { opacity: 0 });
    gsap.set(impact, { opacity: 0 });

    cv = makeCanvas(root);

    titleBox = el('div', '', root);
    abs(titleBox, 'left:120px;top:56px;width:1300px');
    el('h1', 'title', titleBox, data.title).style.fontSize = '76px';
    const sub = el('p', 'body-text', titleBox, data.bullets[0]);
    sub.style.cssText += ';font-size:38px;margin-top:14px;color:#BFD4FF';
    capA = el('p', 'body-text', root, data.bullets[1]);
    capB = el('p', 'body-text', root, data.bullets[2]);
    abs(capA, 'left:120px;top:780px;width:620px;font-size:42px;color:#9FC0FF');
    abs(capB, 'left:120px;top:780px;width:620px;font-size:42px;color:#D9A8FF');
    thesis = el('p', 'thesis', root, data.thesis);
    abs(thesis, 'left:210px;top:60px;width:1500px;text-align:center;font-size:62px;line-height:1.1');
    hide(titleBox, capA, capB, thesis);
  },

  steps: [
    (ctx) => {
      const tl = gsap.timeline();
      const P = ctx.ambient.params;
      tl.add(revealIn(titleBox, { duration: 1.2, y: 24 }), 0);
      tl.add(drawIn(winPaths.slice(0, 2), { duration: 1.6, stagger: 0.3 }), 0.5);
      tl.to(winPaths[2], { opacity: 1, duration: 1.4 }, 1.0);
      tl.to(winGlow, { autoAlpha: 1, duration: 1.6 }, 1.0);
      tl.to(sil, { opacity: 1, duration: 1.4 }, 1.4);
      // 1st invocation: wave of light + angel
      tl.add(revealIn(capA, { duration: 1.0, y: 16 }), 2.2);
      rings1.forEach((r, i) => {
        tl.fromTo(r, { y: 0, scaleX: 1, opacity: 0.9 }, { y: -380, scaleX: 3, opacity: 0, duration: 1.8, ease: 'power1.out', immediateRender: false }, 2.4 + i * 0.4);
      });
      tl.to(st, { rise: 1, duration: 3.4, ease: 'power2.inOut' }, 2.8);
      tl.to(angGlow, { autoAlpha: 1, duration: 2.2 }, 4.4);
      // 2nd invocation: demon
      tl.to(capA, { autoAlpha: 0, y: -14, duration: 0.6 }, 6.6);
      tl.add(revealIn(capB, { duration: 1.0, y: 16 }), 7.0);
      tl.call(() => ctx.shake(5), [], 7.5);
      rings2.forEach((r, i) => {
        tl.fromTo(r, { y: 0, scaleX: 1, opacity: 0.9 }, { y: -380, scaleX: 3, opacity: 0, duration: 1.6, ease: 'power1.out', immediateRender: false }, 6.9 + i * 0.3);
      });
      tl.to(st, { chaos: 1, duration: 0.7, ease: 'power2.out' }, 7.3);
      tl.to(st, { chaos: 0, duration: 1.2, ease: 'power2.inOut' }, 8.0);
      tl.to(st, { morph: 1, duration: 1.6, ease: 'power2.inOut' }, 7.6);
      tl.to(P, { demon: 1, duration: 1.8, ease: 'sine.inOut' }, 7.3);
      tl.to(angGlow, { autoAlpha: 0, duration: 1.4 }, 7.4);
      tl.to(demShadow, { autoAlpha: 1, duration: 1.8 }, 7.6);
      return fitTimeline(tl);
    },
    (ctx) => {
      const tl = gsap.timeline();
      tl.to([titleBox, capB], { autoAlpha: 0, y: -16, duration: 0.8, ease: 'power2.in' }, 0);
      tl.to(st, { dual: 1, duration: 2.2, ease: 'sine.inOut' }, 0.3);
      tl.to(st, { cy: 360, sc: 0.8, duration: 2.2, ease: 'power3.inOut' }, 0.3);
      tl.to(ctx.ambient.params, { luceafar: 0, duration: 1.6, ease: 'power2.inOut' }, 0.3);
      tl.to(ctx.ambient.params, { demon: 0.5, duration: 2.2 }, 0.3);
      tl.to(demShadow, { autoAlpha: 0.5, duration: 2 }, 0.3);
      tl.to(angGlow, { autoAlpha: 0.7, duration: 2 }, 0.3);
      tl.add(drawIn(gapLine, { duration: 1.6, ease: 'power2.inOut' }), 1.8);
      tl.to([gapG.children[1], gapG.children[2]], { opacity: 1, duration: 0.6 }, 3.0);
      tl.add(wordReveal(thesis, { stagger: 0.1, duration: 1.0 }), 2.2);
      // the beam from the window tries to cross and is stopped
      tl.add(drawIn(beam, { duration: 0.9, ease: 'power2.out' }), 3.4);
      tl.fromTo(impact, { attr: { r: 8 }, opacity: 0.9 }, { attr: { r: 60 }, opacity: 0, duration: 1.1, ease: 'power2.out', immediateRender: false }, 4.2);
      tl.to(beam, { opacity: 0.25, duration: 0.6 }, 4.5);
      return fitTimeline(tl);
    },
  ],

  tick(_dt, t) {
    const c = cv.ctx;
    c.clearRect(0, 0, 1920, 1080);
    c.globalCompositeOperation = 'lighter';
    const Y = st.cy, S = st.sc;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const rp = clamp((st.rise * 1.6 - p.dl) / 0.6);
      if (rp <= 0) continue;
      const m = lerp(st.morph, p.side, st.dual);
      let tx = lerp(p.ax, p.dx, m), ty = lerp(p.ay, p.dy, m);
      if (p.wing) ty += Math.sin(t * 1.5 - Math.abs(tx) * 0.012) * 14 * (Math.abs(tx) / 340);
      tx *= S; ty *= S;
      const e = 1 - Math.pow(1 - rp, 3);
      const x0 = CX + tx + Math.sin(t * 0.9 + p.ph) * 3 + p.jx * st.chaos * 150;
      const y0 = Y + ty + Math.cos(t * 1.1 + p.ph) * 3 + p.jy * st.chaos * 110;
      const x = lerp(p.ox, x0, e) + Math.sin(e * Math.PI) * p.sw;
      const y = lerp(p.oy, y0, e);
      const ca = p.ca, cd = p.cd;
      const r = Math.round(lerp(ca[0], cd[0], m)), g = Math.round(lerp(ca[1], cd[1], m)), b = Math.round(lerp(ca[2], cd[2], m));
      c.globalAlpha = Math.min(1, rp * 3) * (0.8 + 0.2 * Math.sin(t * 2 + p.ph * 3));
      c.fillStyle = `rgb(${r},${g},${b})`;
      const sz = p.s * 1.5 * (0.6 + 0.4 * e);
      c.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    winGlow.style.transform = `scale(${1 + 0.05 * Math.sin(t * 1.6)})`;
  },

};
