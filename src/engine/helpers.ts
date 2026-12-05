import { gsap, SplitText, type Timeline, type Tween } from './gsap';
import { view, onResize } from './view';

/* ---------- DOM builders ---------- */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, cls = '', parent?: Element | null, text?: string,
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}

export function svg<K extends keyof SVGElementTagNameMap>(
  tag: K, attrs: Record<string, string | number> = {}, parent?: Element | null,
): SVGElementTagNameMap[K] {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  if (parent) parent.appendChild(e);
  return e;
}

/** Full-stage 1920x1080 <svg> layer (viewBox 0 0 1920 1080). */
export function svgLayer(parent: Element, cls = 'layer'): SVGSVGElement {
  const s = svg('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080 }, parent);
  s.setAttribute('class', cls);
  return s;
}

/** DPR-aware 2D canvas, `w`x`h` design px (CSS), drawn in design px coordinates. Backing store follows stage scale + DPR (cap 2),
 *  re-fitted on window resize / fullscreen (canvas is CLEARED on resize: redraw every tick). Call while `parent` is attached. */
export function makeCanvas(parent: HTMLElement, w = 1920, h = 1080) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px`;
  parent.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;
  let ratio = 0;
  const fit = () => {
    const r = Math.min(2, Math.max(1, view.dpr * view.scale));
    if (r === ratio) return;
    ratio = r;
    canvas.width = Math.round(w * r);
    canvas.height = Math.round(h * r);
    ctx.setTransform(r, 0, 0, r, 0, 0);
  };
  fit();
  const off = onResize(() => { if (!canvas.isConnected) off(); else fit(); });
  return { canvas, ctx, w, h };
}

/* ---------- small utils ---------- */
export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Hide targets (use in mount() so nothing flashes before its reveal). */
export function hide(...targets: gsap.TweenTarget[]): void {
  targets.forEach((t) => gsap.set(t, { autoAlpha: 0 }));
}

/* ---------- reveals (all return tweens/timelines to place inside a step timeline) ---------- */
export interface RevealOpts { delay?: number; duration?: number; y?: number; x?: number; blur?: number; stagger?: number; ease?: string; }

/** Fade 0→1 + blur 8px→0 + y 20→0. Hidden state is applied immediately (fromTo). */
export function revealIn(targets: gsap.TweenTarget, o: RevealOpts = {}): Tween {
  const { delay = 0, duration = 0.9, y = 20, x = 0, blur = 8, stagger = 0, ease = 'power3.out' } = o;
  return gsap.fromTo(
    targets,
    { autoAlpha: 0, y, x, filter: `blur(${blur}px)` },
    { autoAlpha: 1, y: 0, x: 0, filter: 'blur(0px)', duration, delay, stagger, ease },
  );
}

export interface WordRevealOpts { delay?: number; stagger?: number; duration?: number; y?: number; blur?: number; sweep?: boolean; ease?: string; }

/** Word-by-word reveal (SplitText, stagger 0.06) followed by a travelling light sweep. `target` may be hidden (opacity 0) in mount():
 *  it is made visible by the timeline while its words start hidden. */
export function wordReveal(target: Element, o: WordRevealOpts = {}): Timeline {
  const { delay = 0, stagger = 0.06, duration = 0.8, y = 24, blur = 8, sweep = true, ease = 'power3.out' } = o;
  const tl = gsap.timeline();
  const split = SplitText.create(target, { type: 'words' });
  const words = split.words as HTMLElement[];
  gsap.set(words, { autoAlpha: 0, y, filter: `blur(${blur}px)` });
  tl.set(target, { autoAlpha: 1 }, 0);
  tl.to(words, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration, ease, stagger }, delay);
  if (sweep) {
    const at = delay + duration * 0.7;
    const prep = () => words.forEach((w) => {
      w.style.setProperty('--sw-base', getComputedStyle(w).color);
      w.classList.add('sweeping');
    });
    const clean = () => words.forEach((w) => {
      w.classList.remove('sweeping');
      w.style.removeProperty('--sw-base');
    });
    tl.call(prep, undefined, at);
    tl.fromTo(words, { backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0', duration: 0.7, ease: 'power1.inOut', stagger }, at);
    tl.call(clean, undefined, at + 0.7 + stagger * Math.max(0, words.length - 1) + 0.02);
  }
  return tl;
}

/** Proportionally compresses a step timeline so its total length is <= maxDur seconds: start times and
 *  durations of every child scale by the same factor. Stays reversible (the Director reverses the timeline). */
export function fitTimeline(tl: Timeline, maxDur = 5): Timeline {
  const d = tl.totalDuration();
  if (!(d > maxDur)) return tl;
  const k = maxDur / d;
  tl.getChildren(false, true, true).forEach((c) => {
    c.startTime(c.startTime() * k);
    c.timeScale(c.timeScale() / k);
  });
  return tl;
}

/** Stroke-draw SVG paths/lines/circles via DrawSVG (0% → 100%). */
export function drawIn(paths: gsap.TweenTarget, o: { delay?: number; duration?: number; stagger?: number; ease?: string } = {}): Tween {
  const { delay = 0, duration = 1.2, stagger = 0, ease = 'power2.inOut' } = o;
  return gsap.fromTo(paths, { drawSVG: '0%' }, { drawSVG: '100%', duration, delay, stagger, ease });
}
