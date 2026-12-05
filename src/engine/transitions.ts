import { gsap, type Timeline } from './gsap';
import { view, onResize } from './view';
import { fbm } from '../ambient/noise';
import type { Ambient } from '../ambient/Ambient';

/** Intra-act crossfade with blur. Adds tweens to `tl` at `at`. Either root may be null. */
export function crossfade(tl: Timeline, oldRoot: HTMLElement | null, newRoot: HTMLElement | null, at = 0, dur = 0.9): void {
  if (oldRoot) tl.to(oldRoot, { autoAlpha: 0, filter: 'blur(10px)', duration: dur * 0.75, ease: 'power2.in' }, at);
  if (newRoot) tl.fromTo(newRoot, { autoAlpha: 0, filter: 'blur(10px)' }, { autoAlpha: 1, filter: 'blur(0px)', duration: dur, ease: 'power2.out' }, at + dur * 0.15);
}

interface Spark { x: number; y: number; vx: number; vy: number; age: number; life: number; s: number; ph: number; }

const LW = 400, LH = 225;

/** Act I -> Act II: the dark parchment screen burns from the edges inward (ember-orange noisy front), sparks rise and turn into stars.
 *  Mechanism: a low-res burn mask erases the Act I ambient canvas (revealing Act II underneath); embers + sparks are drawn on #fx. */
export class BurnToStars {
  p = 0;
  private ctx: CanvasRenderingContext2D;
  private thr = new Float32Array(LW * LH);
  readonly maskC = document.createElement('canvas');
  private maskX = this.maskC.getContext('2d')!;
  private maskImg = this.maskX.createImageData(LW, LH);
  private mask32 = new Uint32Array(this.maskImg.data.buffer);
  private emberC = document.createElement('canvas');
  private emberX = this.emberC.getContext('2d')!;
  private emberImg = this.emberX.createImageData(LW, LH);
  private ember32 = new Uint32Array(this.emberImg.data.buffer);
  private sparks: Spark[] = [];
  private active = false;
  private drawn = false;
  private t = 0;
  private band = 0.085;

  constructor(private fx: HTMLCanvasElement, private ambient: Ambient) {
    this.ctx = fx.getContext('2d')!;
    this.maskC.width = this.emberC.width = LW;
    this.maskC.height = this.emberC.height = LH;
    let mn = 9, mx = -9;
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
      const u = x / (LW - 1), v = y / (LH - 1);
      const edge = Math.min(u, 1 - u, v, 1 - v) * 2; // 0 at edges, 1 at centre
      const n = fbm(x * 0.045 + 7.3, y * 0.045 + 2.1, 4);
      const val = edge * 0.9 + (n - 0.5) * 0.7;
      this.thr[y * LW + x] = val;
      if (val < mn) mn = val; if (val > mx) mx = val;
    }
    for (let i = 0; i < this.thr.length; i++) this.thr[i] = (this.thr[i] - mn) / (mx - mn);
    onResize(() => this.resize());
    this.resize();
  }

  private resize() {
    const r = Math.min(view.dpr, 1.5);
    this.fx.width = Math.round(view.vw * r);
    this.fx.height = Math.round(view.vh * r);
    this.ctx.setTransform(r, 0, 0, r, 0, 0);
  }

  /** ~2.2 s timeline: burn front 0 -> 1. */
  timeline(dur = 2.2): Timeline {
    const tl = gsap.timeline();
    tl.call(() => this.begin(), undefined, 0);
    tl.fromTo(this, { p: 0 }, { p: 1, duration: dur, ease: 'power1.inOut' }, 0);
    tl.call(() => this.finish(), undefined, dur);
    return tl;
  }

  private begin() {
    this.p = 0; this.active = true; this.sparks.length = 0;
    this.update(0);
    this.ambient.beginBurn(this.maskC);
  }
  private finish() {
    this.p = 1; this.active = false;
    this.update(0);
    this.ambient.setAct(2);
  }

  private ramp(t: number): number {
    // t 0 (burn boundary) .. 1 (outer) -> ABGR
    let r: number, g: number, b: number, a = 255;
    if (t < 0.12) { const k = t / 0.12; r = 255; g = 245 - 40 * k; b = 190 - 120 * k; }
    else if (t < 0.4) { const k = (t - 0.12) / 0.28; r = 255 - 25 * k; g = 205 - 100 * k; b = 70 - 40 * k; }
    else if (t < 0.75) { const k = (t - 0.4) / 0.35; r = 230 - 120 * k; g = 105 - 75 * k; b = 30 - 18 * k; }
    else { const k = (t - 0.75) / 0.25; r = 110 - 90 * k; g = 30 - 24 * k; b = 12 - 8 * k; a = 255 * (1 - k * k); }
    return ((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);
  }

  private update(dt: number) {
    const front = this.p * (1 + this.band) - 0.02;
    const thr = this.thr, m = this.mask32, e = this.ember32, band = this.band;
    const MASK = 0xff000000;
    for (let i = 0; i < thr.length; i++) {
      const d = thr[i] - front;
      if (d <= -0.035) { m[i] = MASK; e[i] = 0; }
      else if (d <= 0) { m[i] = MASK; const a = (1 + d / 0.035) * 0.55; e[i] = ((a * 255) << 24) | (30 << 16) | (130 << 8) | 255; }
      else if (d < band) { m[i] = 0; e[i] = this.ramp(d / band); }
      else { m[i] = 0; e[i] = 0; }
    }
    this.maskX.putImageData(this.maskImg, 0, 0);
    this.emberX.putImageData(this.emberImg, 0, 0);

    if (this.active && dt > 0) {
      const tries = Math.round(dt * 60 * 45);
      for (let n = 0; n < tries && this.sparks.length < 520; n++) {
        const x = (Math.random() * LW) | 0, y = (Math.random() * LH) | 0;
        const d = thr[y * LW + x] - front;
        if (d > 0 && d < band * 0.5) {
          this.sparks.push({
            x: (x / LW) * view.vw, y: (y / LH) * view.vh,
            vx: (Math.random() - 0.5) * 50, vy: -(50 + Math.random() * 150),
            age: 0, life: 1.4 + Math.random() * 1.8, s: 1 + Math.random() * 2.2, ph: Math.random() * 6.28,
          });
        }
      }
    }
  }

  tick(dt: number) {
    this.t += dt;
    if (this.active) this.update(dt);
    if (!this.active && this.sparks.length === 0) {
      if (this.drawn) { this.ctx.clearRect(0, 0, view.vw, view.vh); this.drawn = false; }
      return;
    }
    const c = this.ctx;
    c.clearRect(0, 0, view.vw, view.vh);
    this.drawn = true;
    c.globalCompositeOperation = 'source-over';
    if (this.active) {
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.drawImage(this.emberC, 0, 0, view.vw, view.vh);
    }
    c.globalCompositeOperation = 'lighter';
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.age += dt;
      const f = s.age / s.life;
      if (f >= 1) { this.sparks.splice(i, 1); continue; }
      const drag = Math.exp(-(f > 0.4 ? 2.2 : 0.4) * dt);
      s.vx *= drag; s.vy *= drag;
      s.x += s.vx * dt + Math.sin(this.t * 2 + s.ph) * 6 * dt; s.y += s.vy * dt;
      if (f < 0.45) { // ember
        const a = 0.9 * (1 - f * 0.6);
        const g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.s * 5);
        g.addColorStop(0, `rgba(255,${200 - f * 200 | 0},90,${a})`); g.addColorStop(1, 'rgba(255,90,20,0)');
        c.fillStyle = g; c.fillRect(s.x - s.s * 5, s.y - s.s * 5, s.s * 10, s.s * 10);
      } else { // star
        const k = (f - 0.45) / 0.55;
        const tw = 0.6 + 0.4 * Math.sin(this.t * 9 + s.ph);
        const a = (1 - k * k) * tw;
        const gcol = k < 0.5 ? '255,236,190' : '200,222,255';
        c.fillStyle = `rgba(${gcol},${a})`;
        c.beginPath(); c.arc(s.x, s.y, s.s * 0.9, 0, 6.2832); c.fill();
        c.strokeStyle = `rgba(${gcol},${a * 0.7})`; c.lineWidth = 1;
        const L = s.s * 5;
        c.beginPath(); c.moveTo(s.x - L, s.y); c.lineTo(s.x + L, s.y); c.moveTo(s.x, s.y - L); c.lineTo(s.x, s.y + L); c.stroke();
      }
    }
    c.globalCompositeOperation = 'source-over';
  }
}
