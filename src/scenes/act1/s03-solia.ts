import type { SceneModule } from '../../engine/Scene';
import { gsap } from '../../engine/gsap';
import { ACTS } from '../../content/script';
import { el, svg, svgLayer, hide, revealIn, wordReveal, drawIn, fitTimeline } from '../../engine/helpers';
import { BRASS, RED_HI, abs, frame, figure, radial, type FigKind } from './common';

const FLOOR = 800, TX = 1450;
const BX = [250, 440, 630, 820];
const KINDS: FigKind[] = ['boyar', 'boyar2', 'boyar', 'boyar2'];

interface N {
  fr: SVGPathElement[]; kick: HTMLElement; title: HTMLElement; stage: SVGGElement; floor: SVGElement; throne: SVGElement[];
  boyars: SVGGElement[]; tyrant: SVGGElement; tGlow: SVGElement; shadow: SVGElement; arrow: SVGGElement;
  caps: HTMLElement[]; quote: HTMLElement;
}
let n: N;

export const scene: SceneModule = {
  id: 3,
  title: 'Secvența 1 – Solia boierilor (Cap. I)',
  mount({ root, data }) {
    const f = frame(root);
    const kick = el('div', 'kicker', root, ACTS[1].work);
    abs(kick, 'left:120px;top:78px;font-size:24px');
    const title = el('h1', 'title', root, data.title);
    abs(title, 'left:120px;top:112px;font-size:64px;text-transform:none;font-style:italic;font-weight:500;letter-spacing:.01em;white-space:nowrap');

    const sv = svgLayer(root);
    const defs = svg('defs', {}, sv);
    radial(defs, 's3-red', '#D1453B', 0.5, 0);
    const lg = svg('linearGradient', { id: 's3-sh', gradientUnits: 'userSpaceOnUse', x1: TX, x2: 110, y1: 0, y2: 0 }, defs);
    svg('stop', { offset: '0%', 'stop-color': '#000', 'stop-opacity': 0.95 }, lg);
    svg('stop', { offset: '65%', 'stop-color': '#050202', 'stop-opacity': 0.82 }, lg);
    svg('stop', { offset: '100%', 'stop-color': '#050202', 'stop-opacity': 0.1 }, lg);

    const stage = svg('g', {}, sv);
    const floor = svg('path', { d: `M110 ${FLOOR}H1810`, stroke: BRASS, 'stroke-width': 3, fill: 'none', opacity: 0.7 }, stage);
    // floor perspective lines
    for (let i = 0; i < 9; i++) svg('path', { d: `M${200 + i * 190} ${FLOOR}L${100 + i * 220} ${FLOOR + 90}`, stroke: BRASS, 'stroke-width': 1, opacity: 0.18, fill: 'none' }, stage);

    // throne
    const tg = svg('g', { transform: `translate(${TX} ${FLOOR})` }, stage);
    const st = { fill: '#1c110c', stroke: BRASS, 'stroke-width': 4, 'stroke-linejoin': 'round' };
    const throne = [
      svg('path', { d: 'M-100 -150V-430Q-100 -520 0 -580Q100 -520 100 -430V-150Z', ...st }, tg),
      svg('path', { d: 'M-150 -150H150V-110H-150Z', ...st }, tg),
      svg('path', { d: 'M-165 -250H-110V-110H-165ZM110 -250H165V-110H110Z', ...st }, tg),
      svg('path', { d: 'M-130 -110V0M130 -110V0', ...st, fill: 'none' }, tg),
      svg('path', { d: 'M0 -540V-440M-40 -490H40', stroke: BRASS, 'stroke-width': 3, fill: 'none' }, tg),
    ];
    const tGlow = svg('circle', { cx: TX, cy: FLOOR - 340, r: 330, fill: 'url(#s3-red)' }, stage);
    stage.insertBefore(tGlow, tg);
    const tyrant = figure(stage, 'tyrant', TX - 82, FLOOR - 400, 1.65, '#240808');
    svg('path', { d: `M${TX - 110} ${FLOOR - 160}H${TX + 110}`, stroke: RED_HI, 'stroke-width': 2, opacity: 0.6 }, stage);

    const boyars = BX.map((x, i) => figure(stage, KINDS[i], x, FLOOR - 165, 1.1, '#CDBF9F'));
    gsap.set(boyars, { transformOrigin: '50% 100%' });
    const shadow = svg('path', { d: `M${TX} ${FLOOR}V440L110 340V${FLOOR + 40}H${TX}Z`, fill: 'url(#s3-sh)' }, stage);

    // power arrow
    const arrow = svg('g', {}, stage);
    svg('path', { d: 'M780 290H1140M1090 252L1140 290L1090 328', stroke: BRASS, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, arrow);
    gsap.set(arrow, { svgOrigin: '960 290' });

    // captions
    const cols = [130, 690, 1250];
    const caps = data.bullets.map((b, i) => {
      const c = el('div', 'body-text', root, b);
      abs(c, `left:${cols[i]}px;top:850px;width:${i === 2 ? 560 : 500}px;font-size:32px;line-height:1.3;border-left:3px solid ${i === 2 ? RED_HI : BRASS};padding-left:20px`);
      return c;
    });

    const q = el('p', 'quote', root);
    q.textContent = data.quotes[0];
    abs(q, 'left:160px;top:350px;width:1600px;text-align:center;font-size:136px;line-height:1.08;font-weight:500');

    n = { fr: f.paths, kick, title, stage, floor, throne, boyars, tyrant, tGlow, shadow, arrow, caps, quote: q };
    hide(kick, title, ...throne, ...boyars, tyrant, tGlow, shadow, arrow, ...caps, q, floor);
    gsap.set(f.paths, { autoAlpha: 0 });
  },
  steps: [
    () => {
      const tl = gsap.timeline();
      tl.set(n.fr, { autoAlpha: 1 }, 0);
      tl.add(drawIn(n.fr, { duration: 2, stagger: 0.15 }), 0);
      tl.add(revealIn(n.kick), 0.3);
      tl.add(revealIn(n.title, { duration: 1.1, blur: 12 }), 0.5);
      tl.set(n.floor, { autoAlpha: 0.7 }, 0.8).add(drawIn(n.floor, { duration: 1.6 }), 0.8);
      tl.set(n.throne, { autoAlpha: 1 }, 1.0).add(drawIn(n.throne, { duration: 1.6, stagger: 0.12 }), 1.0);
      // boyars advance
      n.boyars.forEach((b, i) => {
        const t0 = 1.5 + i * 0.22;
        tl.fromTo(b, { autoAlpha: 0, x: -(BX[i] + 250) }, { autoAlpha: 1, x: 0, duration: 2.6, ease: 'power2.out' }, t0);
        tl.fromTo(b, { y: 0 }, { y: -7, duration: 0.3, repeat: 7, yoyo: true, ease: 'sine.inOut' }, t0);
      });
      tl.add(revealIn(n.caps[0], { x: -20, y: 0, duration: 0.9 }), 3.2);
      tl.add(revealIn(n.caps[1], { x: -20, y: 0, duration: 0.9 }), 4.1);
      tl.fromTo(n.arrow, { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, duration: 0.9, ease: 'power3.out' }, 3.4);
      // the ruler appears, his shadow grows, power inverts
      tl.fromTo(n.tGlow, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.6 }, 4.4);
      tl.fromTo(n.tyrant, { autoAlpha: 0, y: 40, filter: 'blur(8px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.4, ease: 'power3.out' }, 4.4);
      tl.fromTo(n.shadow, { autoAlpha: 1, scaleX: 0, svgOrigin: `${TX} 600` }, { scaleX: 1, svgOrigin: `${TX} 600`, duration: 2.8, ease: 'power2.in' }, 5.4);
      tl.to(n.boyars, { fill: '#1a0f0b', rotation: 7, y: 12, duration: 1.6, stagger: 0.18, ease: 'power2.inOut' }, 6.6);
      tl.to(n.arrow, { rotation: 180, stroke: RED_HI, duration: 1.1, ease: 'power3.inOut' }, 6.6);
      tl.to(n.arrow.querySelector('path') as SVGElement, { stroke: RED_HI, duration: 1.1 }, 6.6);
      tl.add(revealIn(n.caps[2], { x: -20, y: 0, duration: 0.9 }), 6.9);
      return fitTimeline(tl);
    },
    (ctx) => {
      const tl = gsap.timeline();
      tl.to(n.stage, { opacity: 0.16, duration: 1.2, ease: 'power2.inOut' }, 0);
      tl.to(n.caps, { autoAlpha: 0, duration: 0.8 }, 0);
      tl.add(wordReveal(n.quote, { stagger: 0.12, duration: 1.0, y: 40, blur: 14 }), 0.6);
      // highlight the SplitText word nodes themselves (built by wordReveal above), matched by text
      const hl = Array.from(n.quote.querySelectorAll<HTMLElement>('*'))
        .filter((w) => w.children.length === 0 && /^(voi|eu)$/.test((w.textContent ?? '').replace(/[^\p{L}]/gu, '')));
      tl.to(hl, { color: '#D8473A', textShadow: '0 0 48px rgba(216,71,58,.85)', duration: 0.5, stagger: 0.25, ease: 'power2.in' }, 2.9);
      tl.call(() => ctx.shake(4), [], 3.0);
      return fitTimeline(tl);
    },
  ],
};
