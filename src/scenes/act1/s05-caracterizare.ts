import type { SceneModule } from '../../engine/Scene';
import { gsap } from '../../engine/gsap';
import { ACTS } from '../../content/script';
import { el, svg, svgLayer, hide, revealIn, drawIn, fitTimeline } from '../../engine/helpers';
import { BRASS, PARCH, RED_HI, abs, frame, radial } from './common';

const OX = 680, OY = 230;
const SIL = 'M280 40C370 40 410 120 405 210C400 290 360 340 335 360L335 400C450 420 560 450 560 540L560 700L0 700L0 540C0 450 110 420 225 400L225 360C200 340 160 290 155 210C150 120 190 40 280 40ZM165 130C170 60 220 -10 280 -30C340 -10 390 60 395 130C340 100 220 100 165 130Z';
const V: [number, number][] = [[270, -50], [292, 90], [262, 190], [288, 300], [270, 330], [282, 450], [268, 560], [284, 760]];
const H: [number, number][] = [[-20, 320], [110, 340], [200, 318], [270, 330], [350, 345], [450, 322], [580, 338]];
const pts = (a: [number, number][]) => a.map((p) => p.join(',')).join(' ');
const FACETS = [
  { poly: [[-20, -50], V[0], V[1], V[2], V[3], V[4], H[2], H[1], H[0]] as [number, number][], off: [-14, -10], lit: '#8A6522', word: 'Viclean', c: [130, 150] },
  { poly: [V[0], [580, -50], H[6], H[5], H[4], H[3], V[4], V[3], V[2], V[1]] as [number, number][], off: [14, -10], lit: '#6F6A63', word: 'Hotărât', c: [430, 150] },
  { poly: [H[0], H[1], H[2], V[4], V[5], V[6], V[7], [-20, 760]] as [number, number][], off: [-14, 10], lit: '#5A0E0E', word: 'Disimulat', c: [130, 540] },
  { poly: [V[4], H[4], H[5], H[6], [580, 760], V[7], V[6], V[5]] as [number, number][], off: [14, 10], lit: '#B3261E', word: 'Nemilos', c: [430, 540] },
];
// fix BR polygon order (I, H3, H4, H5, corner, V7, V6, V5)
FACETS[3].poly = [V[4], H[3], H[4], H[5], H[6], [580, 760], V[7], V[6], V[5]];

interface N {
  fr: SVGPathElement[]; kick: HTMLElement; title: HTMLElement; pg: SVGGElement; outline: SVGElement; cracks: SVGElement[];
  facets: SVGGElement[]; fills: SVGElement[]; words: HTMLElement[]; links: SVGElement[]; glows: SVGElement[]; mask: SVGGElement; base: SVGElement;
  q1: HTMLElement; q2: HTMLElement; q2l: HTMLElement[];
}
let n: N;

export const scene: SceneModule = {
  id: 5,
  title: 'Caracterizarea lui Lăpușneanul',
  mount({ root, data }) {
    const f = frame(root);
    const kick = el('div', 'kicker', root, ACTS[1].work);
    abs(kick, 'left:120px;top:78px;font-size:24px');
    const title = el('h1', 'title', root, data.title);
    abs(title, 'left:120px;top:112px;font-size:62px;white-space:nowrap');

    const sv = svgLayer(root);
    const defs = svg('defs', {}, sv);
    radial(defs, 's5-glow', '#D1453B', 0.45, 0);
    svg('clipPath', { id: 's5-sil' }, defs).appendChild(svg('path', { d: SIL }));
    FACETS.forEach((fc, i) => svg('clipPath', { id: 's5-f' + i }, defs).appendChild(svg('polygon', { points: pts(fc.poly) })));

    const pg = svg('g', { transform: `translate(${OX} ${OY})` }, sv);
    const base = svg('path', { d: SIL, fill: '#150c09' }, pg);
    const facets: SVGGElement[] = [], fills: SVGElement[] = [];
    FACETS.forEach((fc, i) => {
      const g = svg('g', { 'clip-path': `url(#s5-f${i})` }, pg);
      fills.push(svg('path', { d: SIL, fill: '#1b110d' }, g));
      facets.push(g);
    });
    const outline = svg('path', { d: SIL, fill: 'none', stroke: BRASS, 'stroke-width': 3, 'stroke-linejoin': 'round' }, pg);
    const cg = svg('g', { 'clip-path': 'url(#s5-sil)' }, pg);
    const cracks = [
      svg('polyline', { points: pts(V), fill: 'none', stroke: BRASS, 'stroke-width': 2.5, opacity: 0.85 }, cg),
      svg('polyline', { points: pts(H), fill: 'none', stroke: BRASS, 'stroke-width': 2.5, opacity: 0.85 }, cg),
    ];

    // mask (disimulare)
    const mask = svg('g', {}, pg);
    svg('path', { d: 'M280 52C352 52 390 120 388 205C384 280 340 345 280 352C220 345 176 280 172 205C170 120 208 52 280 52Z', fill: PARCH, opacity: 0.94, stroke: BRASS, 'stroke-width': 4 }, mask);
    svg('path', { d: 'M208 190Q235 176 258 192M302 192Q325 176 352 190', stroke: '#1a0f0a', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, mask);
    svg('path', { d: 'M280 205V262M244 300Q280 318 316 300', stroke: '#1a0f0a', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', opacity: 0.7 }, mask);

    // words + connectors + glows
    const words: HTMLElement[] = [], links: SVGElement[] = [], glows: SVGElement[] = [];
    FACETS.forEach((fc, i) => {
      const left = i % 2 === 0, top = i < 2;
      const w = el('div', '', root, data.bullets[i]);
      const y = top ? 310 : 650;
      abs(w, `top:${y}px;${left ? `right:${1920 - 650}px;text-align:right` : 'left:1270px'};font-family:var(--font-display);font-size:104px;font-weight:600;font-style:italic;line-height:1.1;white-space:nowrap;color:${PARCH}`);
      words.push(w);
      const ax = OX + fc.c[0], ay = OY + fc.c[1];
      const wy = y + 58;
      const lx = left ? 670 : 1250;
      links.push(svg('path', { d: `M${lx} ${wy}L${left ? ax - 70 : ax + 70} ${ay}`, stroke: BRASS, 'stroke-width': 2, fill: 'none', opacity: 0.8 }, sv));
      glows.push(svg('circle', { cx: ax, cy: ay, r: 210, fill: 'url(#s5-glow)' }, sv));
    });
    pg.parentNode!.insertBefore(pg, glows[0]);
    glows.forEach((g) => pg.parentNode!.insertBefore(g, pg));

    // quotes
    const q1 = el('p', 'quote', root, data.quotes[0]);
    abs(q1, 'left:160px;top:230px;width:1600px;text-align:center;font-size:112px;color:#BCD3E8;letter-spacing:.03em');
    const q2 = el('p', 'quote', root);
    const t2 = data.quotes[1];
    const cut = t2.indexOf('am să') + 3;
    const q2l = [t2.slice(0, cut).trim(), t2.slice(cut).trim()].map((s) => {
      const d = el('span', '', q2, s);
      d.style.cssText = 'display:block;width:fit-content;margin:0 auto;white-space:nowrap';
      return d;
    });
    abs(q2, `left:160px;top:490px;width:1600px;text-align:center;font-size:116px;color:#D23A2E;line-height:1.2;font-weight:600`);

    n = { fr: f.paths, kick, title, pg, outline, cracks, facets, fills, words, links, glows, mask, base, q1, q2, q2l };
    hide(kick, title, q1, q2, ...words, ...links, ...glows, pg);
    gsap.set(mask, { x: 820 });
    gsap.set(f.paths, { autoAlpha: 0 });
    gsap.set([...cracks, outline], { autoAlpha: 0 });
  },
  steps: [
    () => {
      const tl = gsap.timeline();
      tl.set(n.fr, { autoAlpha: 1 }, 0);
      tl.add(drawIn(n.fr, { duration: 2, stagger: 0.15 }), 0);
      tl.add(revealIn(n.kick), 0.3);
      tl.add(revealIn(n.title, { duration: 1.1, blur: 12 }), 0.5);
      tl.set(n.pg, { autoAlpha: 1 }, 0.8);
      tl.set(n.outline, { autoAlpha: 1 }, 0.8).add(drawIn(n.outline, { duration: 2.2 }), 0.8);
      tl.fromTo(n.base, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.8 }, 1.2);
      // fragment into 4 facets
      tl.set(n.cracks, { autoAlpha: 0.85 }, 2.6).add(drawIn(n.cracks, { duration: 1, stagger: 0.2 }), 2.6);
      FACETS.forEach((fc, i) => {
        tl.fromTo(n.facets[i], { x: 0, y: 0 }, { x: fc.off[0], y: fc.off[1], duration: 0.9, ease: 'power3.inOut' }, 3.3);
      });
      tl.to(n.base, { autoAlpha: 0, duration: 0.5 }, 3.3);
      // light each facet
      const light = (i: number, t: number) => {
        tl.to(n.fills[i], { fill: FACETS[i].lit, duration: 0.9, ease: 'power2.out' }, t);
        tl.fromTo(n.glows[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9 }, t);
        tl.set(n.links[i], { autoAlpha: 0.8 }, t).add(drawIn(n.links[i], { duration: 0.6 }), t);
        tl.add(revealIn(n.words[i], { duration: 1, x: i % 2 ? 40 : -40, y: 0, blur: 12 }), t + 0.3);
      };
      light(0, 4.4);
      light(1, 5.5);
      light(2, 6.6);
      // dissimulation: mask slides over the face and retracts
      tl.to(n.mask, { x: 0, duration: 0.9, ease: 'power3.inOut' }, 7.3);
      tl.to(n.mask, { x: 820, duration: 0.9, ease: 'power3.inOut' }, 8.6);
      light(3, 9.0);
      return fitTimeline(tl);
    },
    (ctx) => {
      const tl = gsap.timeline();
      tl.to(n.words, { autoAlpha: 0, duration: 0.7, stagger: 0.05 }, 0);
      tl.to(n.links, { autoAlpha: 0, duration: 0.5 }, 0);
      tl.to(n.glows, { autoAlpha: 0, duration: 0.7 }, 0);
      tl.to(n.pg, { opacity: 0.12, duration: 1.2, ease: 'power2.inOut' }, 0);
      // quote 1: cold, whispered
      tl.to(ctx.ambient.params, { glacial: 0.7, duration: 1.6, ease: 'power2.inOut' }, 0.4);
      tl.fromTo(n.q1, { autoAlpha: 0, filter: 'blur(14px)', letterSpacing: '0.18em', y: 10 }, { autoAlpha: 0.88, filter: 'blur(0px)', letterSpacing: '0.03em', y: 0, duration: 2.6, ease: 'power2.out' }, 0.8);
      // quote 2: red ink handwriting
      tl.to(ctx.ambient.params, { glacial: 0, duration: 1.2, ease: 'power2.inOut' }, 3.6);
      tl.set(n.q2, { autoAlpha: 1 }, 3.9);
      tl.fromTo(n.q2l[0], { clipPath: 'inset(-10% 100% -10% 0%)', textShadow: '0 0 0px rgba(200,40,30,0)' }, { clipPath: 'inset(-10% -2% -10% 0%)', textShadow: '0 0 22px rgba(200,40,30,.55)', duration: 2.4, ease: 'power1.inOut' }, 3.9);
      tl.fromTo(n.q2l[1], { clipPath: 'inset(-10% 100% -10% 0%)', textShadow: '0 0 0px rgba(200,40,30,0)' }, { clipPath: 'inset(-10% -2% -10% 0%)', textShadow: '0 0 22px rgba(200,40,30,.55)', duration: 1.8, ease: 'power1.inOut' }, 6.1);
      return fitTimeline(tl);
    },
  ],
};
