import type { SceneModule } from '../../engine/Scene';
import { gsap } from '../../engine/gsap';
import { ACTS } from '../../content/script';
import { el, svg, svgLayer, hide, revealIn, wordReveal, drawIn, fitTimeline } from '../../engine/helpers';
import { BRASS, PARCH, RED_HI, abs, frame, figure, radial } from './common';

const CX = 960, CY = 410, L = 520;
const DISPLAY = "font-family:var(--font-display)";
const UI = "font-family:var(--font-ui)";

interface N {
  fr: SVGPathElement[]; paper: HTMLElement; rodT: HTMLElement; rodB: HTMLElement;
  kick: HTMLElement; work: HTMLElement; author: HTMLElement; sealWrap: HTMLElement; sealRing: SVGElement;
  dacia: HTMLElement; daciaLine: SVGElement; thesis: HTMLElement; rules: SVGElement[];
  column: SVGElement[]; beam: SVGGElement; beamLine: SVGElement; pivot: SVGElement;
  panL: SVGGElement; panR: SVGGElement; stringsL: SVGElement[]; stringsR: SVGElement[]; plateL: SVGElement; plateR: SVGElement;
  tyrant: SVGGElement; ruxanda: SVGGElement; glowL: SVGElement; glowR: SVGElement; anti: SVGElement; names: SVGElement[];
  headL: SVGElement[]; headR: SVGElement[]; bricks: SVGGElement[];
}
let n: N;
const prox = { a: 0 };

function apply() {
  const r = (prox.a * Math.PI) / 180, dx = Math.cos(r) * L, dy = Math.sin(r) * L;
  n.beam.setAttribute('transform', `rotate(${prox.a} ${CX} ${CY})`);
  n.panL.setAttribute('transform', `translate(${CX - dx} ${CY - dy})`);
  n.panR.setAttribute('transform', `translate(${CX + dx} ${CY + dy})`);
}

function text(parent: Element, s: string, x: number, y: number, size: number, fill: string, style = DISPLAY, weight = 600, ls = 0) {
  const t = svg('text', { x, y, 'text-anchor': 'middle', fill, style: `${style};font-size:${size}px;font-weight:${weight};letter-spacing:${ls}em` }, parent);
  t.textContent = s;
  return t;
}

export const scene: SceneModule = {
  id: 1,
  title: 'Curentul literar',
  mount({ root, data }) {
    prox.a = 0;
    const f = frame(root);
    const act = ACTS[1];

    // parchment scroll
    const scroll = el('div', '', root);
    abs(scroll, 'left:150px;top:280px;width:1620px;height:720px');
    const paper = el('div', '', scroll);
    abs(paper, `left:0;top:0;width:1620px;height:720px;border:1px solid rgba(200,145,58,.4);
      background:radial-gradient(ellipse at 50% 35%, rgba(233,220,192,.15), rgba(233,220,192,.06) 65%, rgba(110,70,30,.16));
      box-shadow:inset 0 0 120px rgba(0,0,0,.45)`);
    const rod = 'height:26px;border-radius:13px;background:linear-gradient(#e8bd6b,#a9742a 55%,#6b4513);box-shadow:0 6px 18px rgba(0,0,0,.5)';
    const rodT = el('div', '', scroll); abs(rodT, `left:-24px;top:-13px;width:1668px;${rod}`);
    const rodB = el('div', '', scroll); abs(rodB, `left:-24px;top:707px;width:1668px;${rod}`);

    // title card
    const card = el('div', '', root);
    abs(card, 'left:120px;top:58px;width:1000px');
    const kick = el('div', 'kicker', card, data.title);
    kick.style.fontSize = '26px';
    const work = el('h1', 'title', card, act.work);
    work.style.cssText += ';font-size:78px;font-style:italic;text-transform:none;letter-spacing:.01em;font-weight:500;margin-top:8px';
    const author = el('div', 'body-text', card, act.author);
    author.style.cssText += ';color:var(--accent2);font-size:36px;font-weight:400;letter-spacing:.04em;margin-top:2px';

    // seal + Dacia literară
    const [year, journal] = (data.kicker ?? '1840 · Dacia literară').split(' · ');
    const sealWrap = el('div', '', root);
    abs(sealWrap, 'left:1560px;top:40px;width:230px;height:230px');
    const ss = svg('svg', { viewBox: '-115 -115 230 230', width: 230, height: 230 }, sealWrap);
    const defs = svg('defs', {}, ss);
    const g = svg('radialGradient', { id: 's1-wax', cx: '40%', cy: '35%', r: '70%' }, defs);
    svg('stop', { offset: '0%', 'stop-color': '#c4322a' }, g);
    svg('stop', { offset: '60%', 'stop-color': '#8d1616' }, g);
    svg('stop', { offset: '100%', 'stop-color': '#4a0808' }, g);
    let d = '';
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 2;
      const r = 96 + Math.sin(a * 5 + 1) * 5 + Math.sin(a * 11) * 3 + Math.sin(a * 3) * 4;
      d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1);
    }
    svg('path', { d: d + 'Z', fill: 'url(#s1-wax)' }, ss);
    svg('circle', { r: 74, fill: 'none', stroke: 'rgba(255,170,150,.28)', 'stroke-width': 2.5 }, ss);
    const sealRing = svg('circle', { r: 66, fill: 'none', stroke: 'rgba(40,0,0,.45)', 'stroke-width': 1.5 }, ss);
    text(ss, year, 0, 19, 58, 'rgba(255,170,150,.35)', DISPLAY, 700).setAttribute('transform', 'translate(-1.5 -1.5)');
    text(ss, year, 0, 19, 58, 'rgba(45,0,0,.75)', DISPLAY, 700);
    const dacia = el('div', '', root, journal);
    abs(dacia, `right:380px;top:100px;${DISPLAY};font-style:italic;font-size:60px;font-weight:500;color:var(--accent2);white-space:nowrap`);

    // main svg
    const sv = svgLayer(root);
    const sdefs = svg('defs', {}, sv);
    radial(sdefs, 's1-glr', '#D1453B', 0.55, 0);
    radial(sdefs, 's1-glw', '#F6EBD2', 0.4, 0);
    const daciaLine = svg('path', { d: 'M1060 186H1540', stroke: BRASS, 'stroke-width': 2, fill: 'none', opacity: 0.8 }, sv);

    const stroke = { stroke: BRASS, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' };
    const column = [
      svg('path', { d: `M${CX} ${CY} V830`, ...stroke, 'stroke-width': 10 }, sv),
      svg('path', { d: 'M820 830H1100M860 812H1060', ...stroke, 'stroke-width': 8 }, sv),
    ];
    const beam = svg('g', {}, sv);
    const beamLine = svg('path', { d: `M${CX - L} ${CY}H${CX + L}`, ...stroke, 'stroke-width': 9 }, beam);
    svg('circle', { cx: CX - L, cy: CY, r: 11, fill: BRASS }, beam);
    svg('circle', { cx: CX + L, cy: CY, r: 11, fill: BRASS }, beam);
    const pivot = svg('circle', { cx: CX, cy: CY, r: 20, fill: '#2A1C14', stroke: BRASS, 'stroke-width': 5 }, sv);

    const mkPan = (side: 'L' | 'R') => {
      const p = svg('g', {}, sv);
      const strings = [
        svg('path', { d: 'M0 0L-170 170', ...stroke, 'stroke-width': 2.5, opacity: 0.8 }, p),
        svg('path', { d: 'M0 0L170 170', ...stroke, 'stroke-width': 2.5, opacity: 0.8 }, p),
      ];
      const glow = svg('circle', { cx: 0, cy: 90, r: 190, fill: side === 'L' ? 'url(#s1-glr)' : 'url(#s1-glw)' }, p);
      glow.setAttribute('opacity', side === 'L' ? '1' : '0.0');
      const plate = svg('path', { d: 'M-205 170H205Q180 222 0 234Q-180 222 -205 170Z', fill: '#2A1C14', stroke: BRASS, 'stroke-width': 3.5 }, p);
      return { p, strings, glow, plate };
    };
    const L1 = mkPan('L'), R1 = mkPan('R');
    // left: antithesis
    const tyrant = figure(L1.p, 'tyrant', -178, 20, 1, '#B3261E');
    const ruxanda = figure(L1.p, 'ruxanda', 78, 20, 1, '#F1E8D4');
    const anti = text(L1.p, '↔', 0, 128, 54, BRASS, UI, 300);
    const names = [
      text(L1.p, 'Lăpușneanul', -128, 282, 30, RED_HI, UI, 500),
      text(L1.p, 'Ruxanda', 128, 282, 30, '#F1E8D4', UI, 500),
    ];
    const [lab1, sub1] = data.bullets[0].split(': ');
    const [lab3, sub3] = data.bullets[2].split(': ');
    const headL = [
      text(L1.p, lab1.toUpperCase(), 0, 352, 62, PARCH, DISPLAY, 700, 0.1),
      text(L1.p, sub1, 0, 400, 30, 'rgba(233,220,192,.75)', UI, 300),
    ];
    // right: 4 chapter bricks
    const bricks: SVGGElement[] = [];
    ['I', 'II', 'III', 'IV'].forEach((r, i) => {
      const b = svg('g', {}, R1.p);
      svg('rect', { x: -150, y: 170 - 38 * (i + 1), width: 300, height: 36, rx: 2, fill: '#3b261a', stroke: BRASS, 'stroke-width': 2 }, b);
      text(b, 'Cap. ' + r, 0, 170 - 38 * (i + 1) + 26, 25, PARCH, UI, 400, 0.12);
      bricks.push(b);
    });
    const headR = [
      text(R1.p, lab3.toUpperCase(), 0, 352, 62, PARCH, DISPLAY, 700, 0.1),
      text(R1.p, sub3, 0, 400, 30, 'rgba(233,220,192,.75)', UI, 300),
    ];

    const thesis = el('p', 'thesis', root, data.thesis);
    abs(thesis, 'left:360px;top:896px;width:1200px;text-align:center;font-size:84px;font-weight:600;font-style:italic;white-space:nowrap');
    const rules = [
      svg('path', { d: 'M250 950H420', stroke: BRASS, 'stroke-width': 2, fill: 'none' }, sv),
      svg('path', { d: 'M1500 950H1670', stroke: BRASS, 'stroke-width': 2, fill: 'none' }, sv),
    ];

    n = {
      fr: f.paths, paper, rodT, rodB, kick, work, author, sealWrap, sealRing, dacia, daciaLine, thesis, rules,
      column, beam, beamLine, pivot, panL: L1.p, panR: R1.p, stringsL: L1.strings, stringsR: R1.strings, plateL: L1.plate, plateR: R1.plate,
      tyrant, ruxanda, glowL: L1.glow, glowR: R1.glow, anti, names, headL, headR, bricks,
    };
    apply();
    hide(paper, rodT, rodB, kick, work, author, sealWrap, dacia, daciaLine, thesis, ...rules, ...column, beam, pivot, L1.p, R1.p,
      tyrant, ruxanda, anti, ...names, ...headL, ...headR, ...bricks, L1.plate, R1.plate, L1.glow, R1.glow);
    gsap.set(f.paths, { autoAlpha: 0 });
  },
  steps: [
    (ctx) => {
      const tl = gsap.timeline();
      const e = 'power3.inOut';
      tl.set(n.fr, { autoAlpha: 1 }, 0);
      tl.add(drawIn(n.fr, { duration: 2.2, stagger: 0.15 }), 0);
      // unfurl
      tl.fromTo(n.paper, { autoAlpha: 1, clipPath: 'inset(50% 0% 50% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: e }, 0.1);
      tl.fromTo(n.rodT, { autoAlpha: 1, y: 360 }, { y: 0, duration: 1.5, ease: e }, 0.1);
      tl.fromTo(n.rodB, { autoAlpha: 1, y: -360 }, { y: 0, duration: 1.5, ease: e }, 0.1);
      // title card
      tl.add(revealIn(n.kick, { duration: 0.9 }), 0.5);
      tl.add(revealIn(n.work, { duration: 1.1, y: 30, blur: 12 }), 0.7);
      tl.add(revealIn(n.author, { duration: 0.9 }), 1.2);
      // wax seal stamp
      tl.fromTo(n.sealWrap, { autoAlpha: 0, scale: 1.7, y: -50, rotation: -12 }, { autoAlpha: 1, scale: 1, y: 0, rotation: 0, duration: 0.5, ease: 'power4.in' }, 1.3);
      tl.call(() => ctx.shake(2.5), [], 1.8);
      tl.fromTo(n.sealRing, { attr: { r: 66 } }, { attr: { r: 70 }, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.out' }, 1.8);
      tl.add(revealIn(n.dacia, { duration: 1, x: 30, y: 0 }), 1.9);
      tl.set(n.daciaLine, { autoAlpha: 1 }, 2.0).add(drawIn(n.daciaLine, { duration: 1 }), 2.0);
      // scale
      tl.set(n.column, { autoAlpha: 1 }, 1.7).add(drawIn(n.column, { duration: 1.2, stagger: 0.15 }), 1.7);
      tl.set(n.beam, { autoAlpha: 1 }, 2.1).add(drawIn(n.beamLine, { duration: 1 }), 2.1);
      tl.fromTo(n.pivot, { autoAlpha: 0, scale: 0.2, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'back.out(2)' }, 2.4);
      tl.set([n.panL, n.panR], { autoAlpha: 1 }, 2.6);
      tl.add(drawIn([...n.stringsL, ...n.stringsR], { duration: 0.9 }), 2.6);
      tl.fromTo([n.plateL, n.plateR], { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 2.9);
      // romanticism: antithesis figures
      tl.fromTo(n.glowL, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.4 }, 3.2);
      tl.fromTo(n.tyrant, { autoAlpha: 0, y: 70, filter: 'blur(10px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'power3.out' }, 3.2);
      tl.fromTo(n.ruxanda, { autoAlpha: 0, y: 70, filter: 'blur(10px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'power3.out' }, 3.55);
      tl.add(revealIn(n.anti as unknown as Element, { duration: 0.7, y: 0 }), 3.9);
      tl.add(revealIn(n.names, { duration: 0.8, stagger: 0.15, y: 10 }), 4.1);
      tl.add(revealIn(n.headL, { duration: 0.9, stagger: 0.15 }), 4.2);
      tl.fromTo(prox, { a: 0 }, { a: -6, duration: 1.3, ease: 'power2.inOut', onUpdate: apply }, 3.5);
      // realism: bricks stack
      tl.add(revealIn(n.headR, { duration: 0.9, stagger: 0.15 }), 4.7);
      n.bricks.forEach((b, i) => {
        tl.fromTo(b, { autoAlpha: 0, y: -330 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.in' }, 4.9 + i * 0.4);
      });
      tl.fromTo(prox, { a: -6 }, { a: 4, duration: 1.4, ease: 'power2.inOut', onUpdate: apply }, 5.0);
      return fitTimeline(tl);
    },
    () => {
      const tl = gsap.timeline();
      tl.add(wordReveal(n.thesis), 0);
      tl.set(n.rules, { autoAlpha: 1 }, 0.1).add(drawIn(n.rules, { duration: 1.2 }), 0.1);
      tl.fromTo(n.glowR, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, 0.3);
      tl.fromTo(prox, { a: 4 }, { a: 0, duration: 2.6, ease: 'elastic.out(1, 0.35)', onUpdate: apply }, 0.3);
      return fitTimeline(tl);
    },
  ],
};
