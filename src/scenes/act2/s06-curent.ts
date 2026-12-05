import type { SceneModule } from '../../engine/Scene';
import { gsap } from '../../engine/gsap';
import { el, svg, svgLayer, hide, revealIn, wordReveal, drawIn, fitTimeline } from '../../engine/helpers';
import { ACTS } from '../../content/script';
import { abs, hideDraw, defsGlow, glowDiv, makeStar, pulseStars, sprinkle, GOLD, type Star } from './common';

const WARM = '#E8A857';
const HZ = 560;
const CX = 1250, CY = 270, TILT = -10 * Math.PI / 180;
const LABELS = ['fantastic', 'mitologie', 'natură–sentiment', 'iubire imposibilă'];

let card: HTMLElement, upGlow: HTMLElement, loGlow: HTMLElement, winGlow: HTMLElement;
let hzL: SVGPathElement, hzR: SVGPathElement, hzText: HTMLElement;
let orbits: SVGElement[], terraPaths: SVGElement[], cosmos: SVGGElement, terra: SVGGElement;
let dots: SVGCircleElement[], labelsLayer: HTMLElement, wraps: HTMLElement[], inners: HTMLElement[];
let center: Star, planet: SVGCircleElement;
let thesis: HTMLElement, antith: HTMLElement, tagUp: HTMLElement, tagDn: HTMLElement;
let ang = 0;

function orb(rx: number, ry: number, a: number) {
  const x = rx * Math.cos(a), y = ry * Math.sin(a);
  return { x: CX + x * Math.cos(TILT) - y * Math.sin(TILT), y: CY + x * Math.sin(TILT) + y * Math.cos(TILT), depth: Math.sin(a) };
}

export const scene: SceneModule = {
  id: 6, title: 'Curentul literar',
  mount({ root, data }) {
    ang = 0;
    upGlow = glowDiv(root, CX, CY, 760, '90,130,255', 0.32);
    loGlow = glowDiv(root, 420, 830, 760, '255,170,80', 0.26);
    winGlow = glowDiv(root, 392, 780, 150, '255,200,110', 0.55);
    const s = svgLayer(root);
    defsGlow(s, 'g6gold', '242,200,107');
    cosmos = svg('g', {}, s) as SVGGElement;
    terra = svg('g', {}, s) as SVGGElement;

    // cosmic plane: orbits + centre star + sprinkled stars
    const og = svg('g', { transform: `rotate(-10 ${CX} ${CY})` }, cosmos);
    orbits = [
      svg('ellipse', { cx: CX, cy: CY, rx: 400, ry: 150, fill: 'none', stroke: '#7FA8FF', 'stroke-width': 1.6, opacity: 0.7 }, og),
      svg('ellipse', { cx: CX, cy: CY, rx: 270, ry: 92, fill: 'none', stroke: '#E6ECFF', 'stroke-width': 1.2, opacity: 0.4 }, og),
      svg('ellipse', { cx: CX, cy: CY, rx: 520, ry: 205, fill: 'none', stroke: '#7FA8FF', 'stroke-width': 1, opacity: 0.25, 'stroke-dasharray': '2 10' }, og),
    ];
    hideDraw(orbits);
    center = makeStar(cosmos, 'g6gold', CX, CY, 7, GOLD);
    planet = svg('circle', { r: 6, fill: '#E6ECFF' }, cosmos);
    gsap.set(planet, { opacity: 0 });
    dots = sprinkle(cosmos, 26, (x, y) => y < HZ - 60 && !(x < 800 && y < 300), '#CFE0FF');

    // terrestrial plane: castle, sea, window
    const castle = [
      'M200 850 V650 H215 V635 H230 V650 H245 V635 H260 V650 H290 V850',
      'M290 725 H310 V708 H325 V725 H345 V708 H360 V725 H380 V708 H395 V725 H415 V708 H430 V725 H450 V708 H465 V725 H520',
      'M520 850 V672 L560 612 L600 672 V850',
      'M130 850 H640',
      'M375 810 V776 Q375 754 392 754 Q409 754 409 776 V810 Z',
    ];
    const cg = svg('g', { fill: 'none', stroke: WARM, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, terra);
    terraPaths = castle.map((d, i) => svg('path', { d, ...(i === 4 ? { fill: 'rgba(255,200,110,.5)' } : {}) }, cg));
    for (let k = 0; k < 6; k++) {
      const y0 = 880 + k * 30;
      let d = `M0 ${y0}`;
      for (let x = 0; x < 1920; x += 60) d += x === 0 ? ' q30 -9 60 0' : ' t60 0';
      terraPaths.push(svg('path', { d, fill: 'none', stroke: WARM, 'stroke-width': 2, opacity: 0.8 - k * 0.1 }, cg));
    }
    hideDraw(terraPaths);
    gsap.set(terraPaths[4], { fillOpacity: 0 });
    hide(winGlow, upGlow, loGlow);

    // horizon
    const hg = svg('g', { fill: 'none', stroke: '#FFF3D6', 'stroke-width': 2.5 }, s);
    hzL = svg('path', { d: `M100 ${HZ} H640` }, hg);
    hzR = svg('path', { d: `M1280 ${HZ} H1820` }, hg);
    hideDraw([hzL, hzR]);
    hzText = el('div', 'kicker', root, data.kicker);
    abs(hzText, `left:640px;width:640px;top:${HZ - 18}px;text-align:center;font-size:26px;letter-spacing:.2em;color:#F2C86B;text-shadow:0 0 18px rgba(242,200,107,.7)`);

    // title card
    card = el('div', '', root);
    abs(card, 'left:120px;top:70px;width:760px');
    const w = el('h1', 'title', card, ACTS[2].work);
    w.style.fontSize = '120px';
    const au = el('div', 'kicker', card, ACTS[2].author);
    au.style.cssText += ';font-size:26px;margin-top:10px;color:#E6ECFF';

    // orbiting labels
    labelsLayer = el('div', '', root);
    abs(labelsLayer, 'left:0;top:0;width:1920px;height:1080px');
    wraps = []; inners = [];
    LABELS.forEach((t) => {
      const wr = el('div', '', labelsLayer);
      abs(wr, 'left:0;top:0;white-space:nowrap');
      const inn = el('div', 'quote', wr, t);
      inn.style.cssText += ';font-size:54px;font-weight:400;text-shadow:0 0 22px rgba(127,168,255,.6)';
      wraps.push(wr); inners.push(inn);
    });
    hide(...inners);

    // step 1
    thesis = el('p', 'thesis', root, data.thesis);
    abs(thesis, 'left:120px;top:110px;width:1000px;font-size:150px;font-weight:300;line-height:1');
    antith = el('p', 'body-text', root, data.bullets[0]);
    abs(antith, 'left:120px;top:340px;width:760px;font-size:38px;color:#E6ECFF');
    tagUp = el('div', 'kicker', root, '↑ cosmic');
    abs(tagUp, `right:100px;top:${HZ - 56}px;font-size:28px;color:#7FA8FF`);
    tagDn = el('div', 'kicker', root, 'terestru ↓');
    abs(tagDn, `right:100px;top:${HZ + 22}px;font-size:28px;color:#E8A857`);
    hide(thesis, antith, tagUp, tagDn, card, hzText);
    gsap.set([card, hzText], { filter: 'blur(8px)' });
  },

  steps: [
    () => {
      const tl = gsap.timeline();
      tl.to([upGlow, loGlow], { autoAlpha: 1, duration: 2.2, ease: 'sine.out' }, 0);
      tl.add(revealIn(card, { duration: 1.4, y: 30, blur: 12 }), 0.3);
      tl.add(drawIn(orbits, { duration: 2.4, stagger: 0.25 }), 0.8);
      tl.to(center.inner, { autoAlpha: 1, scale: 1, duration: 1.4, ease: 'back.out(2)' }, 1.0);
      tl.to(planet, { opacity: 1, duration: 0.8 }, 2.2);
      tl.to(dots, { opacity: 0.8, duration: 1.2, stagger: { each: 0.05, from: 'random' } }, 1.0);
      tl.add(drawIn([hzL, hzR], { duration: 1.6, ease: 'power3.inOut' }), 1.8);
      tl.add(revealIn(hzText, { duration: 1.2 }), 2.6);
      tl.add(drawIn(terraPaths.slice(0, 4), { duration: 1.6, stagger: 0.2 }), 2.0);
      tl.add(drawIn(terraPaths.slice(4), { duration: 1.4, stagger: 0.12 }), 2.8);
      tl.to(terraPaths[4], { fillOpacity: 1, duration: 1.2 }, 3.4);
      tl.to(winGlow, { autoAlpha: 1, duration: 1.4 }, 3.4);
      tl.add(revealIn(inners, { duration: 1.1, stagger: 0.35, y: 16 }), 3.6);
      return fitTimeline(tl);
    },
    () => {
      const tl = gsap.timeline();
      tl.to(card, { autoAlpha: 0, y: -24, filter: 'blur(8px)', duration: 0.9, ease: 'power2.in' }, 0);
      tl.to(labelsLayer, { autoAlpha: 0, duration: 0.9 }, 0);
      tl.to(terra, { opacity: 0.45, duration: 0.7 }, 0);
      tl.add(wordReveal(thesis, { stagger: 0.12, duration: 1.1 }), 0.6);
      tl.add(revealIn(antith, { duration: 1 }), 1.6);
      tl.add(revealIn([tagUp, tagDn], { duration: 0.8, stagger: 0.2 }), 2.0);
      tl.to(cosmos, { opacity: 0.45, duration: 1.3, ease: 'sine.inOut', yoyo: true, repeat: 5 }, 2.6);
      tl.to(upGlow, { opacity: 0.4, duration: 1.3, ease: 'sine.inOut', yoyo: true, repeat: 5 }, 2.6);
      tl.fromTo(terra, { opacity: 0.45 }, { opacity: 1, duration: 1.3, ease: 'sine.inOut', yoyo: true, repeat: 5, immediateRender: false }, 2.6);
      tl.fromTo(loGlow, { opacity: 0.4 }, { opacity: 1, duration: 1.3, ease: 'sine.inOut', yoyo: true, repeat: 5, immediateRender: false }, 2.6);
      return fitTimeline(tl);
    },
  ],

  tick(dt, t) {
    ang += dt * 0.22;
    LABELS.forEach((_, i) => {
      const p = orb(400, 150, ang + i * Math.PI / 2);
      const sc = 0.82 + 0.2 * (p.depth + 1) / 2;
      wraps[i].style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%) scale(${sc})`;
      wraps[i].style.opacity = String(0.55 + 0.45 * (p.depth + 1) / 2);
    });
    const q = orb(270, 92, -ang * 1.7);
    planet.setAttribute('cx', String(q.x)); planet.setAttribute('cy', String(q.y));
    pulseStars([center], t, 0.18);
    winGlow.style.transform = `scale(${1 + 0.06 * Math.sin(t * 1.7)})`;
  },
};
