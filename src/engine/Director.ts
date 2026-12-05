import { gsap, type Timeline } from './gsap';
import type { SceneModule, SceneContext, Step } from './Scene';
import { SCRIPT } from '../content/script';
import type { Ambient } from '../ambient/Ambient';
import { BurnToStars, crossfade } from './transitions';

type Anim = Timeline;

interface Instance {
  mod: SceneModule;
  index: number;
  root: HTMLElement;
  ctx: SceneContext;
  tls: [Anim | null, Anim | null];
}

export interface DirectorState { scene: number; step: Step; }

/**
 * State machine {scene, step}. Logical state (`scene`, `step`) changes synchronously on every action;
 * visual work runs in timelines tracked in `running`. Any new action first fast-forwards everything running (`settle`),
 * so rapid key presses never lock.
 */
export class Director {
  scene = -1;
  step: Step = 0;
  onChange?: (s: DirectorState) => void;

  private inst: Instance | null = null;
  private running = new Set<Anim>();
  private actNow: 1 | 2 = 1;

  constructor(
    private modules: SceneModule[],
    private stage: HTMLElement,
    private shakeWrap: HTMLElement,
    private ambient: Ambient,
    private burn: BurnToStars,
  ) {}

  get count() { return this.modules.length; }

  /* ---------------- public actions ---------------- */
  start(index = 0) { this.settle(); this.go(index, 0); }

  next() {
    this.settle();
    if (this.step === 0) this.playStep1();
    else if (this.scene < this.modules.length - 1) this.go(this.scene + 1, 0);
  }

  prev() {
    this.settle();
    if (this.step === 1) this.reverseStep1();
    else if (this.scene > 0) this.go(this.scene - 1, 1);
  }

  jump(index: number) {
    this.settle();
    if (index < 0 || index >= this.modules.length) return;
    this.go(index, 0);
  }

  tick(dt: number, t: number) {
    const m = this.inst?.mod;
    if (!m?.tick) return;
    try { m.tick(dt, t); } catch (e) { console.error(`[scene ${m.id}] tick`, e); }
  }

  shake(intensity = 4) {
    gsap.killTweensOf(this.shakeWrap);
    const tl = gsap.timeline();
    const n = 7;
    for (let i = 0; i < n; i++) {
      const k = 1 - i / n;
      tl.to(this.shakeWrap, { x: (Math.random() * 2 - 1) * intensity * k, y: (Math.random() * 2 - 1) * intensity * k, duration: 0.045, ease: 'none' });
    }
    tl.to(this.shakeWrap, { x: 0, y: 0, duration: 0.06 });
  }

  /* ---------------- internals ---------------- */
  /** Fast-forward every running timeline to its end state (reversing ones to their start). */
  private settle() {
    let guard = 0;
    while (this.running.size && guard++ < 200) {
      const tl = this.running.values().next().value as Anim;
      this.running.delete(tl);
      if (tl.reversed()) tl.progress(0); else tl.progress(1);
    }
  }

  private track(tl: Anim, reverse = false): Anim {
    this.running.add(tl);
    const done = () => { this.running.delete(tl); };
    tl.eventCallback('onComplete', done);
    tl.eventCallback('onReverseComplete', done);
    if (reverse) tl.timeScale(1.7).reverse(); else tl.timeScale(1).play(0);
    return tl;
  }

  private build(inst: Instance, step: Step): Anim {
    let tl: Anim;
    try {
      tl = inst.mod.steps[step](inst.ctx);
    } catch (e) {
      console.error(`[scene ${inst.mod.id}] step ${step} builder`, e);
      tl = gsap.timeline();
    }
    tl.pause(0);
    inst.tls[step] = tl;
    return tl;
  }

  private playStep1() {
    const inst = this.inst;
    this.step = 1;
    this.emit();
    if (!inst) return;
    const tl = inst.tls[1] ?? this.build(inst, 1);
    this.track(tl);
  }

  private reverseStep1() {
    const inst = this.inst;
    this.step = 0;
    this.emit();
    const tl = inst?.tls[1];
    if (tl) this.track(tl, true);
  }

  private emit() { this.onChange?.({ scene: this.scene, step: this.step }); }

  private create(index: number): Instance {
    const mod = this.modules[index];
    const root = document.createElement('div');
    root.className = 'scene-root';
    root.dataset.scene = String(mod.id);
    gsap.set(root, { autoAlpha: 0 });
    this.stage.appendChild(root);
    const ctx: SceneContext = {
      stage: this.stage, root, act: index >= 5 ? 2 : 1, index,
      data: SCRIPT[index], ambient: this.ambient, shake: (i) => this.shake(i),
    };
    const inst: Instance = { mod, index, root, ctx, tls: [null, null] };
    try { mod.mount(ctx); } catch (e) { console.error(`[scene ${mod.id}] mount`, e); }
    return inst;
  }

  private destroy(inst: Instance) {
    inst.tls.forEach((t) => { if (t) { this.running.delete(t); t.kill(); } });
    try { inst.mod.unmount?.(); } catch (e) { console.error(`[scene ${inst.mod.id}] unmount`, e); }
    gsap.killTweensOf(inst.root);
    gsap.killTweensOf(inst.root.querySelectorAll('*'));
    inst.root.remove();
  }

  /** Make `inst` the current instance and return a timeline that fades it in and starts / lands its step(s). */
  private enter(inst: Instance, step: Step, fade = 0.9): Anim {
    this.inst = inst;
    const tl = gsap.timeline();
    tl.fromTo(inst.root, { autoAlpha: 0, filter: 'blur(10px)' }, { autoAlpha: 1, filter: 'blur(0px)', duration: fade, ease: 'power2.out' }, 0);
    if (step === 0) {
      tl.call(() => { if (this.inst === inst) this.track(inst.tls[0] ?? this.build(inst, 0)); }, undefined, Math.min(0.35, fade * 0.4));
    } else {
      // landing from the next scene: both steps instantly at their final state
      this.build(inst, 0).progress(1);
      this.build(inst, 1).progress(1);
    }
    return tl;
  }

  private go(index: number, step: Step) {
    const old = this.inst;
    const oldAct = this.actNow;
    const newAct: 1 | 2 = index >= 5 ? 2 : 1;
    this.scene = index; this.step = step; this.actNow = newAct;
    this.ambient.resetParams();
    this.emit();

    const master = gsap.timeline();
    this.running.add(master);
    master.eventCallback('onComplete', () => this.running.delete(master));

    if (!old) {
      document.body.dataset.act = String(newAct);
      this.ambient.setAct(newAct);
      master.add(this.enter(this.create(index), step, 1.2), 0);
      return;
    }
    this.inst = null; // old instance is leaving; tick() is idle until the new one is entered

    if (oldAct === newAct) {
      // intra-act crossfade with blur (~0.9s)
      const ni = this.create(index);
      crossfade(master, old.root, null, 0, 0.9);
      master.add(this.enter(ni, step, 0.9), 0.1);
      master.call(() => this.destroy(old), undefined, 0.75);
    } else if (newAct === 2) {
      // Act I -> Act II: burn -> stars (~2.5s)
      master.to(old.root, { autoAlpha: 0, filter: 'blur(14px)', duration: 0.7, ease: 'power2.in' }, 0);
      master.call(() => this.destroy(old), undefined, 0.75);
      master.add(this.burn.timeline(2.2), 0.2);
      master.call(() => {
        document.body.dataset.act = '2';
        const ni = this.create(index);
        const sub = this.enter(ni, step, 0.9);
        this.running.add(sub);
        sub.eventCallback('onComplete', () => this.running.delete(sub));
      }, undefined, 1.4);
      master.to({}, { duration: 0.01 }, 2.49);
    } else {
      // Act II -> Act I: ember-warm fade back (~2.5s)
      master.to(old.root, { autoAlpha: 0, filter: 'blur(14px)', duration: 0.8, ease: 'power2.in' }, 0);
      master.call(() => this.destroy(old), undefined, 0.85);
      master.add(this.ambient.fadeBackToAct1(1.8), 0.3);
      master.call(() => {
        document.body.dataset.act = '1';
        const ni = this.create(index);
        const sub = this.enter(ni, step, 0.9);
        this.running.add(sub);
        sub.eventCallback('onComplete', () => this.running.delete(sub));
      }, undefined, 1.5);
      master.to({}, { duration: 0.01 }, 2.49);
    }
  }
}
