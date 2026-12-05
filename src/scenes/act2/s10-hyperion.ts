import type { SceneModule } from '../../engine/Scene';
import { gsap } from '../../engine/gsap';
import { el, svg, svgLayer, hide, revealIn, wordReveal, drawIn, rand, fitTimeline } from '../../engine/helpers';
import { abs, hideDraw, defsGlow, makeStar, pulseStars, GOLD, BLUE, type Star } from './common';

// portrait constellation (design px)
const PORTRAIT: [number, number][] = [
  [960, 215], // 0 crown (superior)
  [960, 300], [1040, 330], [1068, 410], [1045, 495], [990, 550], [930, 550], [875, 495], [852, 410], [880, 330], // 1..9 head
  [945, 395], [1005, 395], [960, 470], // 10..12 eyes + mouth line point
  [960, 580], [960, 625], // 13,14 neck
  [830, 690], [700, 745], [1090, 690], [1220, 745], // 15..18 shoulders
  [975, 700], // 19 heart
];
const LINES: string[] = [
  'M960 300 L1040 330 L1068 410 L1045 495 L990 550 L930 550 L875 495 L852 410 L880 330 Z',
  'M960 215 L960 300', 'M945 395 L1005 395 L960 470 Z', 'M930 550 L960 580 L990 550', 'M960 580 L960 625',
  'M700 745 L830 690 L960 625 L1090 690 L1220 745', 'M960 625 L975 700',
];
// attributes: [label x, y, align, star index, leader end]
const ATTR: { x: number; y: number; al: string; star: number; lx: number; ly: number }[] = [
  { x: 100, y: 190, al: 'right', star: 0, lx: 730, ly: 235 },
  { x: 100, y: 420, al: 'right', star: 8, lx: 730, ly: 462 },
  { x: 1280, y: 800, al: "left", star: 19, lx: 1260, ly: 845 },
  { x: 1280, y: 370, al: 'left', star: 3, lx: 1255, ly: 412 },
];
const ORDER = [0, 1, 2, 3]; // superior, nemuritor, capabil de sacrificiu, solitar -> bullets order

let cam: HTMLElement, titleEl: HTMLElement, portraitG: SVGGElement, lineEls: SVGPathElement[], stars: Star[], leaders: SVGLineElement[];
let attrs: HTMLElement[], field: SVGCircleElement[], q1: HTMLElement, l1: HTMLElement, l2: HTMLElement, svgRoot: SVGSVGElement;

export const scene: SceneModule = {
  id: 10, title: 'Caracterizarea lui Hyperion',
  mount({ root, data }) {
    cam = el('div', '', root);
    abs(cam, 'left:0;top:0;width:1920px;height:1080px');
    titleEl = el('h1', 'title', cam, data.title);
    abs(titleEl, 'left:100px;top:56px;font-size:76px');
    svgRoot = svgLayer(cam);
    defsGlow(svgRoot, 'g10', '242,200,107');
    defsGlow(svgRoot, 'g10b', '191,212,255');

    // field of surrounding stars (they die out on the last attribute)
    field = [];
    const bad = (x: number, y: number) =>
      (x > 620 && x < 1320 && y > 180 && y < 840) || (x < 760 && y > 160 && y < 520) || (x > 1240 && y > 330 && y < 740) || (x < 1100 && y < 200);
    let g = 0;
    while (field.length < 34 && g++ < 5000) {
      const x = rand(50, 1870), y = rand(50, 1040);
      if (bad(x, y)) continue;
      const c = svg('circle', { cx: x, cy: y, r: rand(2, 4.2), fill: Math.random() < 0.4 ? GOLD : '#CFE0FF' }, svgRoot);
      gsap.set(c, { opacity: 0 });
      field.push(c);
    }

    portraitG = svg('g', {}, svgRoot) as SVGGElement;
    const lg = svg('g', { fill: 'none', stroke: BLUE, 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.85 }, portraitG);
    lineEls = LINES.map((d) => svg('path', { d }, lg));
    hideDraw(lineEls);
    stars = PORTRAIT.map(([x, y], i) => makeStar(portraitG, i === 0 ? 'g10' : 'g10b', x, y, i === 0 ? 8 : i === 19 ? 6.5 : 4.2, i === 0 ? GOLD : '#CFE0FF'));
    leaders = ATTR.map((a) => {
      const [sx, sy] = PORTRAIT[a.star];
      const l = svg('line', { x1: sx, y1: sy, x2: a.lx, y2: a.ly, stroke: GOLD, 'stroke-width': 1.5, opacity: 0.7 }, svgRoot);
      hideDraw(l);
      return l;
    });

    attrs = ORDER.map((i) => {
      const a = ATTR[i];
      const d = el('div', 'quote', cam, data.bullets[i]);
      abs(d, `left:${a.x}px;top:${a.y}px;width:${a.al === 'right' ? 620 : 560}px;text-align:${a.al};font-size:64px;font-weight:400;white-space:nowrap`);
      if (a.al === 'left') d.style.width = '560px';
      return d;
    });

    // step 1 text: kept in `cam` so the pull-back scales everything
    q1 = el('p', 'quote', cam, data.quotes[0]);
    abs(q1, 'left:60px;top:150px;width:1800px;text-align:center;font-size:104px;line-height:1.1');
    const [a, b] = data.quotes[1].split(' / ');
    l1 = el('p', 'quote', cam, a);
    abs(l1, 'left:60px;top:400px;width:1800px;text-align:center;font-size:134px;line-height:1.1');
    l2 = el('p', 'quote', cam, b);
    abs(l2, 'left:60px;top:565px;width:1800px;text-align:center;font-size:134px;line-height:1.1');
    hide(titleEl, ...attrs, q1, l1, l2);
  },

  steps: [
    () => {
      const tl = gsap.timeline();
      tl.add(revealIn(titleEl, { duration: 1.2, y: 24 }), 0);
      tl.to(field, { opacity: 0.85, duration: 1.4, stagger: { each: 0.05, from: 'random' } }, 0.3);
      tl.add(drawIn(lineEls, { duration: 1.6, stagger: 0.35 }), 0.8);
      tl.to(stars.map((s) => s.inner), { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'back.out(2.4)', stagger: 0.07 }, 1.0);
      ORDER.forEach((i, k) => {
        const at = 3.4 + k * 1.6;
        tl.add(drawIn(leaders[i], { duration: 0.8 }), at);
        tl.add(revealIn(attrs[k], { duration: 1.0, x: ATTR[i].al === 'right' ? -20 : 20, y: 0 }), at + 0.3);
        tl.to(stars[ATTR[i].star].inner, { scale: 1.8, duration: 0.6, ease: 'power2.out', yoyo: true, repeat: 1 }, at);
      });
      // last attribute (solitar): everything around dies out
      const last = 3.4 + 3 * 1.6 + 0.6;
      tl.to(field, { opacity: 0, scale: 0.2, duration: 1.4, ease: 'power2.in', stagger: { each: 0.05, from: 'random' }, transformOrigin: '50% 50%' }, last);
      return fitTimeline(tl);
    },
    (ctx) => {
      const tl = gsap.timeline();
      const P = ctx.ambient.params;
      tl.to([titleEl, ...attrs, ...leaders], { autoAlpha: 0, duration: 1.0, ease: 'power2.inOut' }, 0);
      tl.to(portraitG, { opacity: 0.16, duration: 1.4 }, 0);
      tl.add(wordReveal(q1, { stagger: 0.1, duration: 1.0 }), 0.8);
      tl.to(q1, { opacity: 0.4, duration: 1.2 }, 4.0);
      tl.add(wordReveal(l1, { stagger: 0.1, duration: 1.0 }), 4.4);
      tl.add(wordReveal(l2, { stagger: 0.16, duration: 1.2 }), 6.4);
      const rece = Array.from(l2.querySelectorAll('div')).find((d) => (d.textContent || '').startsWith('rece')) as HTMLElement | undefined;
      const at = 7.0;
      if (rece) tl.to(rece, { color: '#DCE8FF', textShadow: '0 0 40px rgba(180,215,255,.9)', duration: 1.6 }, at);
      tl.to([l1, l2, q1], { color: '#DCE8FF', duration: 2.4, ease: 'sine.inOut' }, at);
      tl.to(P, { glacial: 1, duration: 3, ease: 'sine.inOut' }, at);
      tl.to(P, { luceafar: 0, duration: 1.6, ease: 'power2.inOut' }, 0);
      tl.to(P, { dim: 0.25, duration: 5, ease: 'sine.inOut' }, at + 2);
      tl.to(cam, { scale: 0.78, duration: 7, ease: 'sine.inOut', transformOrigin: '960px 540px' }, at);
      return fitTimeline(tl);
    },
  ],

  tick(_dt, t) { pulseStars(stars, t, 0.2); },
};
