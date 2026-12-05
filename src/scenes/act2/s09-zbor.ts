import type { SceneModule } from '../../engine/Scene';
import { gsap } from '../../engine/gsap';
import { el, svg, svgLayer, hide, revealIn, wordReveal, drawIn, fitTimeline } from '../../engine/helpers';
import { abs, hideDraw, defsGlow, glowDiv, BLUE } from './common';

const CX = 1300, CY = 450;
const RADII = [60, 120, 190, 270, 370];
const IMPACT = { x: 935, y: 520 };

let titleBox: HTMLElement, cap0: HTMLElement, cap1: HTMLElement, cap2: HTMLElement, counter: HTMLElement, thesis: HTMLElement;
let glow: HTMLElement, core: SVGCircleElement, coreHalo: SVGCircleElement, rings: SVGCircleElement[], ringsOuter: SVGGElement, ringsInner: SVGGElement;
let plea: HTMLElement, shock: SVGCircleElement, flash: SVGCircleElement;
const clock = { v: 0 };

const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export const scene: SceneModule = {
  id: 9, title: 'Secvența 2 – Zborul cosmic și dialogul cu Demiurgul',
  mount({ root, data }) {
    clock.v = 0;
    glow = glowDiv(root, CX, CY, 560, '255,255,255', 0.5);
    const s = svgLayer(root);
    defsGlow(s, 'g9', '255,255,255');
    coreHalo = svg('circle', { cx: CX, cy: CY, r: 170, fill: 'url(#g9)' }, s);
    core = svg('circle', { cx: CX, cy: CY, r: 30, fill: '#fff' }, s);
    ringsOuter = svg('g', {}, s) as SVGGElement;
    ringsInner = svg('g', { transform: `translate(${CX} ${CY})` }, ringsOuter) as SVGGElement;
    rings = RADII.map((r, i) => svg('circle', { r, fill: 'none', stroke: '#F4F7FF', 'stroke-width': i === 4 ? 3 : 2, opacity: 0.85 - i * 0.12 }, ringsInner));
    hideDraw(rings);
    shock = svg('circle', { cx: IMPACT.x, cy: IMPACT.y, r: 10, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 3 }, s);
    flash = svg('circle', { cx: IMPACT.x, cy: IMPACT.y, r: 40, fill: 'url(#g9)' }, s);
    gsap.set([shock, flash, core, coreHalo], { opacity: 0 });
    hide(glow);

    titleBox = el('h1', 'title', root, data.title);
    abs(titleBox, 'left:100px;top:56px;width:800px;font-size:72px');
    const capCss = 'left:100px;top:270px;width:640px;font-size:40px;color:#BFD4FF';
    cap0 = el('p', 'body-text', root, data.bullets[0]); abs(cap0, capCss);
    cap1 = el('p', 'body-text', root, data.bullets[1]); abs(cap1, capCss);
    cap2 = el('p', 'body-text', root, data.bullets[2]); abs(cap2, capCss);
    counter = el('div', '', root, fmt(0));
    abs(counter, 'left:100px;top:560px;width:800px;white-space:nowrap;font-family:var(--font-display);font-style:italic;font-weight:300;font-size:128px;line-height:1;color:#F2C86B;text-shadow:0 0 30px rgba(242,200,107,.5)');
    thesis = el('p', 'thesis', root, data.thesis);
    abs(thesis, 'left:100px;top:900px;width:1720px;text-align:center;font-size:68px;line-height:1.1');

    plea = el('div', '', root);
    abs(plea, 'left:0;top:0;width:0;height:0');
    const dot = el('div', '', plea);
    dot.style.cssText = 'position:absolute;left:-14px;top:-14px;width:28px;height:28px;border-radius:50%;background:#fff;box-shadow:0 0 24px 10px rgba(127,168,255,.9),0 0 80px 30px rgba(127,168,255,.45)';
    const pt = el('div', 'quote', plea, 'dezlegare de nemurire');
    pt.style.cssText += `;position:absolute;right:34px;top:-30px;white-space:nowrap;font-size:50px;font-weight:400;color:${BLUE};text-shadow:0 0 20px rgba(127,168,255,.7)`;
    gsap.set(plea, { x: 600, y: 900 });
    hide(titleBox, cap0, cap1, cap2, counter, thesis, plea);
  },

  steps: [
    (ctx) => {
      const tl = gsap.timeline();
      const P = ctx.ambient.params;
      tl.add(revealIn(titleBox, { duration: 1.2, y: 24 }), 0);
      tl.add(revealIn(cap0, { duration: 1 }), 0.5);
      tl.to(P, { warp: 1, duration: 2.2, ease: 'power2.in' }, 0.4);
      tl.add(revealIn(counter, { duration: 0.8 }), 1.0);
      tl.to(clock, { v: 12000000, duration: 3.8, ease: 'power3.in', onUpdate: () => { counter.textContent = fmt(clock.v); } }, 1.0);
      // the void
      tl.to(P, { warp: 0, duration: 1.0, ease: 'power2.out' }, 4.6);
      tl.to(P, { intensity: 0.04, duration: 1.4, ease: 'sine.inOut' }, 4.6);
      tl.to([counter, cap0], { autoAlpha: 0, filter: 'blur(10px)', duration: 1.0 }, 5.0);
      // Demiurgul
      tl.to(glow, { autoAlpha: 1, duration: 2.6, ease: 'sine.inOut' }, 6.4);
      tl.fromTo(glow, { scale: 0.3 }, { scale: 1, duration: 3, ease: 'power2.out', immediateRender: false }, 6.4);
      tl.fromTo([core, coreHalo], { opacity: 0, scale: 0.2, transformOrigin: `${CX}px ${CY}px` }, { opacity: 1, scale: 1, duration: 2.4, ease: 'power2.out', immediateRender: false }, 6.4);
      tl.add(drawIn(rings, { duration: 2.2, stagger: 0.28, ease: 'power2.inOut' }), 6.8);
      tl.to(P, { intensity: 0.45, duration: 3, ease: 'sine.inOut' }, 7.0);
      tl.add(revealIn(cap1, { duration: 1.1 }), 7.4);
      return fitTimeline(tl, 7);
    },
    (ctx) => {
      const tl = gsap.timeline();
      tl.to(cap1, { autoAlpha: 0, y: -14, duration: 0.7 }, 0);
      tl.add(revealIn(cap2, { duration: 1.1 }), 0.6);
      tl.set(plea, { autoAlpha: 1 }, 1.0);
      tl.fromTo(plea, { opacity: 0 }, { opacity: 1, duration: 0.8, immediateRender: false }, 1.0);
      // rises to the light
      tl.to(plea, { x: IMPACT.x, y: IMPACT.y, duration: 2.4, ease: 'power2.in' }, 1.6);
      // impact: flash, shock wave, rings recoil
      tl.call(() => ctx.shake(8), [], 4.0);
      tl.fromTo(flash, { opacity: 1, scale: 0.4, transformOrigin: `${IMPACT.x}px ${IMPACT.y}px` }, { opacity: 0, scale: 4, duration: 1.2, ease: 'power2.out', immediateRender: false }, 4.0);
      tl.fromTo(shock, { attr: { r: 12 }, opacity: 0.9 }, { attr: { r: 1100 }, opacity: 0, duration: 2.2, ease: 'power2.out', immediateRender: false }, 4.0);
      tl.fromTo(ringsOuter, { scale: 1, transformOrigin: `${CX}px ${CY}px` }, { scale: 1.07, duration: 0.25, ease: 'power2.out', yoyo: true, repeat: 1, immediateRender: false }, 4.0);
      tl.to(plea, { x: 540, y: 820, duration: 1.8, ease: 'power3.out' }, 4.0);
      tl.to(plea, { opacity: 0.8, duration: 1.8 }, 4.0);
      tl.add(wordReveal(thesis, { stagger: 0.09, duration: 1 }), 4.6);
      return fitTimeline(tl);
    },
  ],

  tick(_dt, t) {
    const b = 1 + 0.018 * Math.sin(t * 0.9);
    ringsInner.setAttribute('transform', `translate(${CX} ${CY}) scale(${b})`);
  },
};
