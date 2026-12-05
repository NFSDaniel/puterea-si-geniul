import { svg, svgLayer } from '../../engine/helpers';

export const BRASS = '#C8913A';
export const PARCH = '#E9DCC0';
export const RED = '#9E1B1B';
export const RED_HI = '#D1453B';
export const INK = '#1a0f0a';

export function abs(e: HTMLElement, css: string): void {
  e.style.position = 'absolute';
  e.style.cssText += ';' + css;
}

/** Radial gradient def (id must be unique per scene). */
export function radial(defs: SVGElement, id: string, color: string, a0 = 0.5, a1 = 0): void {
  const g = svg('radialGradient', { id }, defs);
  svg('stop', { offset: '0%', 'stop-color': color, 'stop-opacity': a0 }, g);
  svg('stop', { offset: '100%', 'stop-color': color, 'stop-opacity': a1 }, g);
}

/** Manuscript border: double frame + corner lozenges. Returns the svg and the paths to draw. */
export function frame(root: HTMLElement) {
  const s = svgLayer(root);
  const attrs = { fill: 'none', stroke: BRASS, 'stroke-width': 1.6, opacity: 0.5 };
  const paths: SVGPathElement[] = [];
  paths.push(svg('path', { d: 'M40 40H1880V1040H40Z', ...attrs }, s));
  paths.push(svg('path', { d: 'M56 56H1864V1024H56Z', ...attrs, 'stroke-width': 0.9, opacity: 0.35 }, s));
  const corners: [number, number][] = [[40, 40], [1880, 40], [40, 1040], [1880, 1040]];
  for (const [x, y] of corners) {
    paths.push(svg('path', { d: `M${x - 18} ${y}L${x} ${y - 18}L${x + 18} ${y}L${x} ${y + 18}Z`, ...attrs, opacity: 0.8 }, s));
  }
  return { svg: s, paths };
}

export type FigKind = 'tyrant' | 'ruxanda' | 'boyar' | 'boyar2';

/** Stylised bust silhouette in a 100x150 box (feet at y=150). Returns animatable inner group. */
export function figure(parent: Element, kind: FigKind, x: number, y: number, scale: number, fill: string): SVGGElement {
  const outer = svg('g', { transform: `translate(${x} ${y}) scale(${scale})` }, parent);
  const g = svg('g', { fill }, outer);
  const P = (d: string) => svg('path', { d }, g);
  const C = (cx: number, cy: number, r: number) => svg('circle', { cx, cy, r }, g);
  switch (kind) {
    case 'tyrant':
      P('M-8 150C-8 102 20 90 50 84C80 90 108 102 108 150Z');
      C(50, 60, 21);
      P('M26 46L28 16L40 32L50 6L60 32L72 16L74 46Z');
      break;
    case 'ruxanda':
      P('M50 8C22 8 16 40 20 70C12 100 6 130 0 150L100 150C94 130 88 100 80 70C84 40 78 8 50 8Z');
      break;
    case 'boyar':
      P('M4 150C4 108 26 96 50 92C74 96 96 108 96 150Z');
      C(50, 68, 18);
      P('M29 58L33 10Q50 -2 67 10L71 58Z');
      break;
    case 'boyar2':
      P('M0 150C0 108 24 96 50 92C76 96 100 108 100 150Z');
      C(50, 68, 18);
      P('M27 56C27 30 36 12 50 4C64 12 73 30 73 56Z');
      P('M36 80L64 80L56 108L44 108Z');
      break;
  }
  return g;
}
