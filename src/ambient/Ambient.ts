import { gsap, type Timeline } from '../engine/gsap';
import { view, onResize } from '../engine/view';
import { ActOneAmbient } from './ActOneAmbient';
import { ActTwoAmbient } from './ActTwoAmbient';

export type Mood = 'neutral' | 'warm' | 'glacial' | 'dim' | 'demon';

/** Live ambient parameters. Tween them directly inside step timelines for REVERSIBLE effects:
 *  tl.to(ctx.ambient.params, { warp: 1, duration: 2 }) */
export interface AmbientParams {
  /** 0..1 overall brightness/density of the ambient layer (both acts). */
  intensity: number;
  /** 0..1 Act II: stars stretch into radial hyperspace streaks. */
  warp: number;
  /** 0..1 cool/icy palette shift (both acts). */
  glacial: number;
  /** 0..1 dims stars/glows. */
  dim: number;
  /** 0..1 Act II: violet demonic nebula. */
  demon: number;
  /** 0..1 Act II: visibility of the Luceafar star only (other stars unaffected). */
  luceafar: number;
}

export interface AmbientAPI {
  readonly act: 1 | 2;
  readonly params: AmbientParams;
  /** Hard switch of the ambient act (the Director normally handles this). */
  setAct(act: 1 | 2): void;
  /** Named mood preset, tweened over `dur` s (default 1.5): neutral | warm (=neutral) | glacial | dim | demon. */
  setMood(name: Mood, dur?: number): void;
  /** Act II hyperspace streaks 0..1 (instant if dur omitted). */
  setWarp(amount: number, dur?: number): void;
  /** 0..1 overall intensity (instant if dur omitted). */
  setIntensity(v: number, dur?: number): void;
}

const MOODS: Record<Mood, Partial<AmbientParams>> = {
  neutral: { glacial: 0, dim: 0, demon: 0 },
  warm: { glacial: 0, dim: 0, demon: 0 },
  glacial: { glacial: 1, dim: 0, demon: 0 },
  dim: { glacial: 0, dim: 0.6, demon: 0 },
  demon: { glacial: 0, dim: 0.25, demon: 1 },
};

export class Ambient implements AmbientAPI {
  readonly params: AmbientParams = { intensity: 1, warp: 0, glacial: 0, dim: 0, demon: 0, luceafar: 1 };
  act: 1 | 2 = 1;

  private c1 = document.createElement('canvas'); // Act I (on top)
  private c2 = document.createElement('canvas'); // Act II (below)
  private x1 = this.c1.getContext('2d')!;
  private x2 = this.c2.getContext('2d')!;
  private one = new ActOneAmbient();
  private two = new ActTwoAmbient();
  private show1 = 1;       // opacity of the Act I canvas
  private active2 = false; // render Act II even while Act I is still on top (transitions)
  private burnMask: HTMLCanvasElement | null = null;
  private W = 0; private H = 0;
  private hidden = false;

  constructor(parent: HTMLElement) {
    parent.append(this.c2, this.c1);
    onResize(() => this.resize());
    this.resize();
    this.apply();
    document.addEventListener('visibilitychange', () => { this.hidden = document.hidden; });
  }

  private resize() {
    const px = view.vw * view.vh;
    const r = Math.max(0.75, Math.min(view.dpr, Math.sqrt(3.7e6 / px)));
    this.W = Math.max(2, Math.round(view.vw * r));
    this.H = Math.max(2, Math.round(view.vh * r));
    for (const c of [this.c1, this.c2]) { c.width = this.W; c.height = this.H; }
  }

  private apply() {
    this.c1.style.display = this.show1 > 0.001 ? 'block' : 'none';
    this.c1.style.opacity = String(this.show1);
    this.c2.style.display = this.act === 2 || this.active2 ? 'block' : 'none';
  }

  setAct(act: 1 | 2) {
    this.act = act;
    this.show1 = act === 1 ? 1 : 0;
    this.active2 = act === 2;
    this.burnMask = null;
    document.body.dataset.act = String(act);
    this.apply();
  }

  setMood(name: Mood, dur = 1.5) {
    gsap.to(this.params, { ...MOODS[name], duration: dur, ease: 'sine.inOut', overwrite: 'auto' });
  }
  setWarp(amount: number, dur = 0) {
    if (dur > 0) gsap.to(this.params, { warp: amount, duration: dur, ease: 'power2.inOut' }); else this.params.warp = amount;
  }
  setIntensity(v: number, dur = 0) {
    if (dur > 0) gsap.to(this.params, { intensity: v, duration: dur }); else this.params.intensity = v;
  }
  /** Reset params to neutral (Director calls on scene change). */
  resetParams() {
    gsap.killTweensOf(this.params);
    Object.assign(this.params, { intensity: 1, warp: 0, glacial: 0, dim: 0, demon: 0, luceafar: 1 });
  }

  /* ----- transition hooks (used by transitions.ts) ----- */
  /** Start Act II rendering underneath Act I and erase Act I wherever `mask` has alpha. */
  beginBurn(mask: HTMLCanvasElement) { this.active2 = true; this.burnMask = mask; this.apply(); }
  /** Reverse: fade Act I back in on top of Act II, then settle to Act I. */
  fadeBackToAct1(dur = 1.6): Timeline {
    const tl = gsap.timeline();
    tl.call(() => { this.active2 = true; this.show1 = 0; this.burnMask = null; this.apply(); }, undefined, 0);
    const o = { v: 0 };
    tl.to(o, { v: 1, duration: dur, ease: 'sine.inOut', onUpdate: () => { this.show1 = o.v; this.apply(); } }, 0);
    tl.call(() => this.setAct(1), undefined, dur);
    return tl;
  }

  tick(dt: number, t: number) {
    if (this.hidden) return;
    if (this.show1 > 0.001) {
      this.one.draw(this.x1, this.W, this.H, dt, t, this.params);
      if (this.burnMask) {
        const x = this.x1;
        x.globalCompositeOperation = 'destination-out';
        x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
        x.drawImage(this.burnMask, 0, 0, this.W, this.H);
        x.globalCompositeOperation = 'source-over';
      }
    }
    if (this.act === 2 || this.active2) this.two.draw(this.x2, this.W, this.H, dt, t, this.params);
  }
}
