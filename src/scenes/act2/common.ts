import { gsap } from '../../engine/gsap';
import { svg, rand } from '../../engine/helpers';

export const GOLD = '#F2C86B';
export const BLUE = '#7FA8FF';
export const SILVER = '#E6ECFF';
export const VIOLET = '#B04AFF';

export function hideDraw(t: gsap.TweenTarget) { gsap.set(t, { drawSVG: '0%' }); }

export function abs(e: HTMLElement, css: string) { e.style.cssText += ';position:absolute;' + css; return e; }

/** Radial glow gradient (defs) usable as fill="url(#id)". */
export function defsGlow(s: SVGSVGElement, id: string, rgb: string) {
  const d = svg('defs', {}, s);
  const g = svg('radialGradient', { id }, d);
  svg('stop', { offset: '0', 'stop-color': rgb, 'stop-opacity': 0.85 }, g);
  svg('stop', { offset: '0.35', 'stop-color': rgb, 'stop-opacity': 0.22 }, g);
  svg('stop', { offset: '1', 'stop-color': rgb, 'stop-opacity': 0 }, g);
}

export function glowDiv(parent: HTMLElement, x: number, y: number, r: number, rgb: string, a: number) {
  const d = document.createElement('div');
  d.style.cssText = `position:absolute;left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;pointer-events:none;` +
    `background:radial-gradient(circle,rgba(${rgb},${a}) 0%,rgba(${rgb},${a * 0.35}) 38%,rgba(${rgb},0) 70%)`;
  parent.appendChild(d);
  return d;
}

export interface Star { g: SVGGElement; inner: SVGGElement; halo: SVGCircleElement; r: number; ph: number; base: number; }

/** Sparkling star: g (positioned) > inner (scale pop) > halo + sparkle + core. Symmetric about its origin. */
export function makeStar(parent: Element, grad: string, x: number, y: number, r: number, color: string): Star {
  const g = svg('g', {}, parent);
  const inner = svg('g', {}, g);
  const halo = svg('circle', { r: r * 5, fill: `url(#${grad})` }, inner);
  const R = r * 3.2;
  svg('path', { d: `M0 ${-R} Q0 0 ${R} 0 Q0 0 0 ${R} Q0 0 ${-R} 0 Q0 0 0 ${-R}Z`, fill: color, opacity: 0.9 }, inner);
  svg('circle', { r, fill: '#fff' }, inner);
  gsap.set(g, { x, y });
  gsap.set(inner, { autoAlpha: 0, scale: 0 });
  return { g, inner, halo, r, ph: rand(0, 6.28), base: r * 5 };
}

export function pulseStars(stars: Star[], t: number, amt = 0.12) {
  for (const s of stars) s.halo.setAttribute('r', String(s.base * (1 + amt * Math.sin(t * 1.3 + s.ph))));
}

export function sprinkle(parent: Element, n: number, ok: (x: number, y: number) => boolean, color = '#CFE0FF') {
  const out: SVGCircleElement[] = [];
  let guard = 0;
  while (out.length < n && guard++ < 4000) {
    const x = rand(40, 1880), y = rand(40, 1040);
    if (!ok(x, y)) continue;
    const c = svg('circle', { cx: x, cy: y, r: rand(1.2, 2.8), fill: color }, parent);
    gsap.set(c, { opacity: 0 });
    out.push(c);
  }
  return out;
}
