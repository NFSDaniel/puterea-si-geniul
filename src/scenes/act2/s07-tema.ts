import type { SceneModule } from '../../engine/Scene';
import { gsap } from '../../engine/gsap';
import { el, svg, svgLayer, hide, revealIn, wordReveal, drawIn, fitTimeline } from '../../engine/helpers';
import { abs, hideDraw, defsGlow, makeStar, pulseStars, sprinkle, GOLD, BLUE, type Star } from './common';

const PTS = [[280, 770], [700, 530], [1180, 340], [1620, 640]];
const SEG = [
  'M280 770 Q430 570 700 530',
  'M700 530 Q900 490 1180 340',
  'M1180 340 Q1500 390 1620 640',
];
// label boxes: [left, top, width, align]
const LBL: [number, number, number, string][] = [
  [250, 825, 480, 'left'],
  [680, 585, 480, 'left'],
  [940, 175, 480, 'center'],
  [1240, 695, 480, 'right'],
];
const ROMAN = ['I.', 'II.', 'III.', 'IV.'];

let titleBox: HTMLElement, stars: Star[], lines: SVGPathElement[], labels: HTMLElement[];
let others: SVGCircleElement[], thesis: HTMLElement, detail: HTMLElement;
let rays: SVGGElement, raysSpin: SVGGElement, rayLines: SVGLineElement[], lblLayer: HTMLElement, linesG: SVGGElement;
let spin = 0;

export const scene: SceneModule = {
  id: 7, title: 'Tema și viziunea despre lume',
  mount({ root, data }) {
    spin = 0;
    titleBox = el('div', '', root);
    abs(titleBox, 'left:120px;top:56px;width:1300px');
    const t = el('h1', 'title', titleBox, data.title);
    t.style.fontSize = '76px';

    const s = svgLayer(root);
    defsGlow(s, 'g7', '242,200,107');
    defsGlow(s, 'g7b', '127,168,255');
    others = sprinkle(s, 30, (x, y) => !(x < 1500 && y < 200) && Math.hypot(x - 960, y - 540) > 120, '#CFE0FF');

    linesG = svg('g', { fill: 'none', stroke: BLUE, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, s) as SVGGElement;
    lines = SEG.map((d) => svg('path', { d, opacity: 0.85 }, linesG));
    svg('path', { d: 'M280 770 Q430 570 700 530 Q900 490 1180 340 Q1500 390 1620 640', stroke: '#E6ECFF', 'stroke-width': 1, 'stroke-dasharray': '3 12', opacity: 0.35 }, linesG);
    hideDraw(lines);
    gsap.set(linesG.lastChild as Element, { opacity: 0 });

    rays = svg('g', {}, s) as SVGGElement;
    raysSpin = svg('g', { transform: 'translate(960 400)' }, rays) as SVGGElement;
    rayLines = [];
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2, r0 = 120, r1 = i % 2 ? 230 : 330;
      rayLines.push(svg('line', { x1: Math.cos(a) * r0, y1: Math.sin(a) * r0, x2: Math.cos(a) * r1, y2: Math.sin(a) * r1, stroke: GOLD, 'stroke-width': 1.5, opacity: 0.55 }, raysSpin));
    }
    hideDraw(rayLines);
    gsap.set(rays, { autoAlpha: 0 });

    stars = PTS.map(([x, y], i) => makeStar(s, i === 2 ? 'g7' : 'g7b', x, y, i === 2 ? 9 : 8, i === 2 ? GOLD : '#BFD4FF'));

    lblLayer = el('div', '', root);
    abs(lblLayer, 'left:0;top:0;width:1920px;height:1080px');
    labels = data.bullets.map((b, i) => {
      const [l, tp, w, al] = LBL[i];
      const box = el('div', '', lblLayer);
      abs(box, `left:${l}px;top:${tp}px;width:${w}px;text-align:${al}`);
      const r = el('div', 'quote', box, ROMAN[i]);
      r.style.cssText += ';font-size:64px;line-height:1;color:#F2C86B;margin-bottom:6px';
      el('div', 'body-text', box, b.replace(/^[IV]+\.\s*/, '')).style.cssText += ';font-size:34px;line-height:1.25';
      return box;
    });
    hide(...labels);

    thesis = el('p', 'thesis', root, data.thesis);
    abs(thesis, 'left:160px;top:640px;width:1600px;text-align:center;font-size:104px;font-weight:300;line-height:1.05');
    detail = el('p', 'body-text', root, data.thesisDetail!);
    abs(detail, 'left:260px;top:830px;width:1400px;text-align:center;font-size:42px;color:#BFD4FF');
    hide(thesis, detail, titleBox);
  },

  steps: [
    () => {
      const tl = gsap.timeline();
      tl.add(revealIn(titleBox, { duration: 1.2, y: 24 }), 0);
      tl.to(others, { opacity: 0.7, duration: 1.4, stagger: { each: 0.06, from: 'random' } }, 0.4);
      PTS.forEach((_, i) => {
        const at = 1.2 + i * 1.7;
        if (i > 0) tl.add(drawIn(lines[i - 1], { duration: 1.4, ease: 'power1.inOut' }), at - 1.2);
        tl.to(stars[i].inner, { autoAlpha: 1, scale: 1, duration: 1.0, ease: 'back.out(2.4)' }, at);
        tl.add(revealIn(labels[i], { duration: 1.0, y: 18 }), at + 0.15);
      });
      tl.to(linesG.lastChild as Element, { opacity: 0.35, duration: 1.5 }, 5.8);
      return fitTimeline(tl);
    },
    () => {
      const tl = gsap.timeline();
      const h = stars[2];
      tl.to([linesG, lblLayer, stars[0].g, stars[1].g, stars[3].g, titleBox], { autoAlpha: 0, duration: 1.2, ease: 'power2.inOut' }, 0);
      tl.to(others, { opacity: 0.15, duration: 1.5 }, 0);
      tl.to(h.g, { x: 960, y: 400, duration: 2.0, ease: 'power3.inOut' }, 0.2);
      tl.to(h.inner, { scale: 2.6, duration: 2.0, ease: 'power3.inOut' }, 0.2);
      tl.to(rays, { autoAlpha: 1, duration: 0.6 }, 1.6);
      tl.add(drawIn(rayLines, { duration: 1.8, stagger: 0.05 }), 1.6);
      tl.add(wordReveal(thesis, { delay: 0, stagger: 0.1, duration: 1.1 }), 2.2);
      tl.add(revealIn(detail, { duration: 1.2 }), 3.6);
      return fitTimeline(tl);
    },
  ],

  tick(dt, t) {
    spin += dt * 0.05;
    raysSpin.setAttribute('transform', `translate(960 400) rotate(${spin * 57.3})`);
    pulseStars(stars, t, 0.16);
  },
};
