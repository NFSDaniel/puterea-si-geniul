import type { Timeline } from './gsap';
import type { AmbientAPI } from '../ambient/Ambient';
import type { SceneScript } from '../content/script';

export type Step = 0 | 1;

export interface SceneContext {
  /** The 1920x1080 stage element (do not touch; use `root`). */
  stage: HTMLElement;
  /** This scene's own 1920x1080 container, already appended to the stage. Build everything inside it. */
  root: HTMLElement;
  act: 1 | 2;
  /** 0-based scene index in the registry. */
  index: number;
  /** This scene's text from SCRIPT (same as SCRIPT[id-1]). */
  data: SceneScript;
  ambient: AmbientAPI;
  /** Screen shake of the whole stage, `intensity` in px (default 4). */
  shake(intensity?: number): void;
}

/** Builds (but does NOT play) the reveal timeline for one step. Director plays / reverses / fast-forwards it. */
export type StepBuilder = (ctx: SceneContext) => Timeline;

export interface SceneModule {
  /** 1..10 */
  id: number;
  title: string;
  /** Build DOM/SVG/canvas inside ctx.root, everything HIDDEN (see helpers `hide`). May be called again on revisit: reset module state here. */
  mount(ctx: SceneContext): void;
  /** [step0 builder, step1 builder]. Step 1 is built lazily, only when the presenter advances (step 0 content is then fully visible). */
  steps: readonly [StepBuilder, StepBuilder];
  /** Optional per-frame callback (dt in seconds, t = global seconds). Called only while this scene is current. */
  tick?(dt: number, t: number): void;
  /** Cleanup listeners/canvases/state. The Director removes `root` and kills all tweens on its descendants afterwards. */
  unmount?(): void;
}
