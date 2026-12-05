# Scene contract

Each scene lives in `src/scenes/actN/sNN-name.ts` and **must `export const scene: SceneModule`** (registry imports `{ scene }`).
Types: `src/engine/Scene.ts`. Text: `src/content/script.ts` (`SCRIPT[id-1]`, also `ctx.data`). Never retype text; import it.

## Lifecycle (Director)
- **Enter** = `mount(ctx)` (build everything hidden) -> intro crossfade (blur, ~0.9s) -> `steps[0]` timeline plays.
- **Next on step 0** = `steps[1]` is built lazily and played; step 0 stays visible.
- **Prev on step 1** = the step-1 timeline is *reversed* (so write reversible timelines: tweens, not one-way `call`s with side effects).
- **Prev on step 0** = previous scene is mounted and lands instantly on its final state (`steps[0]` then `steps[1]` built and `progress(1)`).
- **Leave** = root fades/blurs out, then `unmount()`, `root.remove()`, and all GSAP tweens on root + descendants are killed.
- Rapid keys: any running timeline is fast-forwarded (`progress(1)`; reversing ones go to `progress(0)`) before the next action. Never rely on `onComplete` timing for state; make end states deterministic.
- `mount` may run again on revisit: reset module-level state inside `mount`.
- An exception thrown in mount/step/tick is logged and does not stop the show.

## API
```ts
interface SceneContext { stage; root: HTMLElement /*1920x1080, yours*/; act: 1|2; index: number; data: SceneScript;
                         ambient: AmbientAPI; shake(intensity?: number): void }
interface SceneModule { id: number; title: string; mount(ctx): void;
                        steps: readonly [(ctx)=>Timeline, (ctx)=>Timeline];
                        tick?(dt: number, t: number): void; unmount?(): void }
interface AmbientAPI { act; params: {intensity,warp,glacial,dim,demon}; setAct(1|2); setMood('neutral'|'warm'|'glacial'|'dim'|'demon', dur?);
                       setWarp(0..1, dur?); setIntensity(0..1, dur?) }
```
Ambient is reset to neutral on every scene entry. For **reversible** ambient effects tween the params inside your step timeline:
`tl.to(ctx.ambient.params, { warp: 1, duration: 2.5 })` (Act II only for warp/demon). `setMood`/`setWarp` are fire-and-forget (not reversed by the timeline).
`ctx.shake(4)` shakes the whole stage (call from `tl.call(() => ctx.shake(4), [], t)`).

## Helpers (`src/engine/helpers.ts`; GSAP only via `src/engine/gsap.ts`)
- `el(tag, cls?, parent?, text?)`, `svg(tag, attrs?, parent?)`, `svgLayer(parent)` (1920x1080 viewBox svg), `makeCanvas(parent, w?, h?) -> {canvas, ctx, w, h}` (draw in design px; cleared on resize -> redraw each tick)
- `hide(...targets)` use in `mount` so nothing flashes
- `revealIn(targets, {delay,duration,y,x,blur,stagger,ease})` fade + blur 8->0 + y 20->0 (returns Tween)
- `wordReveal(el, {delay,stagger=.06,duration,y,blur,sweep=true})` SplitText words + light sweep (returns Timeline; el may be hidden in mount)
- `drawIn(paths, {delay,duration,stagger,ease})` DrawSVG 0%->100% (returns Tween)
- `rand, clamp, lerp`
Add them to your step timeline: `tl.add(revealIn(a), 0.2).add(wordReveal(q), 1)`.

## Rules
- Touch only `ctx.root`; coordinates are 1920x1080 px (stage is scaled by the engine). Do not use vw/vh.
- No global listeners without cleanup in `unmount`. Canvases: use `makeCanvas`, animate in `tick`.
- Use tokens.css classes/vars: `.title .kicker .body-text .quote .thesis .accent .accent2 .dim .layer`, `var(--bg --surface --text --accent --accent2 --dramatic --font-display --font-ui)`. Colors switch with `body[data-act]`.
- Text only from SCRIPT (diacritics and „ ” quotes included). Step 0 of scenes 1 and 6 may show the work title/author (`ACTS[act]`).
- Stylized/abstract visuals only, no gore. Keep ~60fps: prefer transforms/opacity, avoid per-frame DOM layout, cap particles ~2-4k.
- Background is provided by ambient layers: do not paint opaque full-screen backgrounds.

## Minimal example
```ts
import type { SceneModule } from '../../engine/Scene';
import { gsap } from '../../engine/gsap';
import { el, hide, revealIn, wordReveal } from '../../engine/helpers';

let t: HTMLElement, q: HTMLElement;
export const scene: SceneModule = {
  id: 3, title: 'Solia boierilor',
  mount({ root, data }) {
    t = el('h1', 'title', root, data.title);
    q = el('p', 'quote', root, data.quotes[0]);
    t.style.cssText = 'position:absolute;left:160px;top:140px'; q.style.cssText = 'position:absolute;left:160px;top:520px;width:1500px';
    hide(t, q);
  },
  steps: [
    () => gsap.timeline().add(revealIn(t)),
    (ctx) => gsap.timeline().add(wordReveal(q)).call(() => ctx.shake(4), [], 1.2),
  ],
};
```
