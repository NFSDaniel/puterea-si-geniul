import type { SceneModule } from '../../engine/Scene';
import { gsap } from '../../engine/gsap';
import { ACTS } from '../../content/script';
import { el, svg, svgLayer, hide, revealIn, wordReveal, drawIn, fitTimeline } from '../../engine/helpers';
import { BRASS, PARCH, RED_HI, abs, frame, radial } from './common';

const DISPLAY = 'font-family:var(--font-display)';
const NODES: [number, number][] = [[400, 700], [960, 700], [1520, 700]];

interface N {
  fr: SVGPathElement[]; kick: HTMLElement; title: HTMLElement; dg: SVGGElement;
  crownParts: SVGElement[]; crownCracks: SVGElement[]; glow: SVGElement; roots: SVGElement[]; branches: SVGElement[];
  nodes: SVGElement[]; labels: SVGElement[]; thesis: HTMLElement;
  wheel: SVGGElement; spin: SVGGElement; wLabels: SVGElement[]; wArrow: SVGElement;
}
let n: N;

export const scene: SceneModule = {
  id: 2,
  title: 'Tema și viziunea despre lume',
  mount({ root, data }) {
    const f = frame(root);
    const kick = el('div', 'kicker', root, ACTS[1].work);
    abs(kick, 'left:120px;top:78px;font-size:24px');
    const title = el('h1', 'title', root, data.title);
    abs(title, 'left:120px;top:114px;font-size:66px;white-space:nowrap');

    const sv = svgLayer(root);
    const defs = svg('defs', {}, sv);
    radial(defs, 's2-glow', '#C8913A', 0.5, 0);
    const dg = svg('g', {}, sv);
    gsap.set(dg, { svgOrigin: '960 470' });

    const glow = svg('circle', { cx: 960, cy: 310, r: 300, fill: 'url(#s2-glow)' }, dg);
    const crownParts: SVGElement[] = [];
    const base = { fill: 'rgba(11,6,5,0)', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
    const crownA = svg('path', { d: 'M790 392L766 232L868 304L960 186L1052 304L1154 232L1130 392Z', 'stroke-width': 6, ...base }, dg);
    const crownB = svg('path', { d: 'M796 424H1124M790 392H1130', 'stroke-width': 6, ...base }, dg);
    const jewels = [840, 960, 1080].map((x) => svg('circle', { cx: x, cy: 408, r: 8, 'stroke-width': 3, ...base }, dg));
    const orbs = [[766, 222], [960, 174], [1154, 222]].map(([x, y]) => svg('circle', { cx: x, cy: y, r: 13, 'stroke-width': 4, ...base }, dg));
    crownParts.push(crownA, crownB, ...jewels, ...orbs);
    gsap.set(crownParts, { stroke: BRASS });

    const crackAttr = { fill: 'none', stroke: RED_HI, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    const crownCracks = [
      svg('path', { d: 'M960 186L948 248L976 300L952 352L970 392', 'stroke-width': 3.5, ...crackAttr }, dg),
      svg('path', { d: 'M868 304L890 340L874 392', 'stroke-width': 3, ...crackAttr }, dg),
      svg('path', { d: 'M1052 304L1032 346L1048 392', 'stroke-width': 3, ...crackAttr }, dg),
    ];

    const rootPaths = [
      'M958 424C930 520 700 500 600 580S420 640 400 690',
      'M960 424C962 520 956 600 960 690',
      'M962 424C990 520 1220 500 1320 580S1500 640 1520 690',
    ];
    const roots = rootPaths.map((d) => svg('path', { d, 'stroke-width': 6, ...crackAttr }, dg));
    const branches = [
      'M790 530C760 560 700 548 676 600', 'M600 580C570 540 520 548 480 520', 'M520 640C470 650 440 630 420 600',
      'M958 520C920 540 910 580 890 620', 'M958 560C996 580 1010 620 1030 650',
      'M1130 530C1160 560 1220 548 1244 600', 'M1320 580C1350 540 1400 548 1440 520', 'M1400 640C1450 650 1480 630 1500 600',
    ].map((d) => svg('path', { d, 'stroke-width': 3, ...crackAttr, opacity: 0.8 }, dg));

    const nodes: SVGElement[] = [];
    const labels: SVGElement[] = [];
    NODES.forEach(([x, y], i) => {
      const g = svg('g', {}, dg);
      svg('circle', { cx: x, cy: y + 16, r: 40, fill: 'rgba(158,27,27,.28)' }, g);
      svg('circle', { cx: x, cy: y + 16, r: 24, fill: '#1a0d0a', stroke: RED_HI, 'stroke-width': 4 }, g);
      svg('circle', { cx: x, cy: y + 16, r: 8, fill: RED_HI }, g);
      nodes.push(g);
      const t = svg('text', { x, y: y + 112, 'text-anchor': 'middle', fill: PARCH, style: `${DISPLAY};font-size:54px;font-weight:600` }, dg);
      t.textContent = data.bullets[i];
      labels.push(t);
    });

    // wheel of fate
    const WX = 1500, WY = 450;
    const wheel = svg('g', {}, sv);
    const spin = svg('g', {}, wheel);
    const st = { fill: 'none', stroke: BRASS, 'stroke-linecap': 'round' };
    svg('circle', { cx: WX, cy: WY, r: 200, 'stroke-width': 7, ...st }, spin);
    svg('circle', { cx: WX, cy: WY, r: 170, 'stroke-width': 2, ...st, opacity: 0.6 }, spin);
    svg('circle', { cx: WX, cy: WY, r: 36, 'stroke-width': 5, ...st, fill: '#2A1C14' }, spin);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      svg('path', { d: `M${WX + Math.cos(a) * 36} ${WY + Math.sin(a) * 36}L${WX + Math.cos(a) * 200} ${WY + Math.sin(a) * 200}`, 'stroke-width': 4, ...st }, spin);
      svg('circle', { cx: WX + Math.cos(a + 0.39) * 200, cy: WY + Math.sin(a + 0.39) * 200, r: 10, fill: i % 2 ? RED_HI : BRASS }, spin);
    }
    const wArrow = svg('path', { d: `M${WX - 16} ${WY - 232}L${WX + 16} ${WY - 232}L${WX} ${WY - 202}Z`, fill: RED_HI }, wheel);
    const w1 = svg('text', { x: WX - 160, y: 720, 'text-anchor': 'middle', fill: PARCH, style: `${DISPLAY};font-size:58px;font-style:italic;font-weight:500` }, wheel);
    w1.textContent = 'violență';
    const w2 = svg('text', { x: WX, y: 720, 'text-anchor': 'middle', fill: BRASS, style: `${DISPLAY};font-size:58px` }, wheel);
    w2.textContent = '→';
    const w3 = svg('text', { x: WX + 160, y: 720, 'text-anchor': 'middle', fill: RED_HI, style: `${DISPLAY};font-size:58px;font-style:italic;font-weight:600` }, wheel);
    w3.textContent = 'pedeapsă';

    const thesis = el('p', 'thesis', root);
    thesis.innerHTML = data.thesis
      .replace('corupe', '<span style="color:#D8473A;text-shadow:0 0 18px rgba(216,71,58,.55)">corupe</span>')
      .replace('pedeapsa', '<span style="color:#D8473A;text-shadow:0 0 18px rgba(216,71,58,.55)">pedeapsa</span>');
    abs(thesis, 'left:140px;top:790px;width:1640px;text-align:center;font-size:56px;line-height:1.16');

    n = { fr: f.paths, kick, title, dg, crownParts, crownCracks, glow, roots, branches, nodes, labels, thesis, wheel, spin, wLabels: [w1, w2, w3], wArrow };
    hide(kick, title, thesis, wheel, glow, ...crownParts, ...crownCracks, ...roots, ...branches, ...nodes, ...labels);
    gsap.set(f.paths, { autoAlpha: 0 });
  },
  steps: [
    () => {
      const tl = gsap.timeline();
      tl.set(n.fr, { autoAlpha: 1 }, 0);
      tl.add(drawIn(n.fr, { duration: 2, stagger: 0.15 }), 0);
      tl.add(revealIn(n.kick), 0.3);
      tl.add(revealIn(n.title, { duration: 1.1, blur: 12 }), 0.5);
      tl.fromTo(n.glow, { autoAlpha: 0, scale: 0.6, transformOrigin: '960px 310px' }, { autoAlpha: 1, scale: 1, duration: 2, ease: 'power2.out' }, 0.8);
      tl.set(n.crownParts, { autoAlpha: 1 }, 1.0);
      tl.add(drawIn(n.crownParts, { duration: 1.9, stagger: 0.07 }), 1.0);
      // corruption begins: cracks in the crown, roots spread
      tl.set(n.crownCracks, { autoAlpha: 1 }, 2.7);
      tl.add(drawIn(n.crownCracks, { duration: 1, stagger: 0.2 }), 2.7);
      tl.set(n.roots, { autoAlpha: 1 }, 3.2);
      tl.add(drawIn(n.roots, { duration: 2, stagger: 0.25, ease: 'power2.in' }), 3.2);
      tl.set(n.branches, { autoAlpha: 0.8 }, 3.8);
      tl.add(drawIn(n.branches, { duration: 1.4, stagger: 0.12 }), 3.8);
      n.nodes.forEach((nd, i) => {
        tl.fromTo(nd, { autoAlpha: 0, scale: 0.2, transformOrigin: `${NODES[i][0]}px ${NODES[i][1] + 16}px` }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: 'back.out(2.2)' }, 4.9 + i * 0.35);
      });
      tl.add(revealIn(n.labels, { duration: 1, stagger: 0.35, y: 16 }), 5.1);
      // the crown darkens
      tl.to(n.crownParts, { stroke: '#3b2a22', fill: 'rgba(11,6,5,1)', duration: 3.5, ease: 'power1.inOut' }, 3.0);
      tl.to(n.glow, { opacity: 0.12, duration: 3.5, ease: 'power1.inOut' }, 3.0);
      return fitTimeline(tl);
    },
    () => {
      const tl = gsap.timeline();
      tl.to(n.dg, { scale: 0.62, x: -380, y: -10, svgOrigin: '960 470', duration: 1.5, ease: 'power3.inOut' }, 0);
      tl.fromTo(n.wheel, { autoAlpha: 0, scale: 0.85, transformOrigin: '1500px 450px' }, { autoAlpha: 1, scale: 1, duration: 1.1, ease: 'power3.out' }, 0.9);
      tl.fromTo(n.spin, { rotation: 0, svgOrigin: '1500 450' }, { rotation: 300, svgOrigin: '1500 450', duration: 3.2, ease: 'power2.inOut' }, 1.2);
      tl.fromTo(n.wLabels[2], { opacity: 0.25 }, { opacity: 1, duration: 1.2, ease: 'power2.in' }, 2.6);
      tl.fromTo(n.wLabels[0], { opacity: 0.4 }, { opacity: 1, duration: 0.8 }, 1.4);
      tl.add(wordReveal(n.thesis, { stagger: 0.045 }), 1.1);
      return fitTimeline(tl);
    },
  ],
};
