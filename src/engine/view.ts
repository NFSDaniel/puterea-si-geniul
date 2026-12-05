/** Viewport / stage scaling state. Stage is 1920x1080 design px, scaled to fit (letterboxed). */
export const DESIGN_W = 1920;
export const DESIGN_H = 1080;

export const view = { vw: DESIGN_W, vh: DESIGN_H, scale: 1, dpr: 1 };

const listeners = new Set<() => void>();
export function onResize(fn: () => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function initView(stage: HTMLElement): void {
  const apply = () => {
    view.vw = window.innerWidth;
    view.vh = window.innerHeight;
    view.dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.scale = Math.min(view.vw / DESIGN_W, view.vh / DESIGN_H);
    stage.style.transform = `translate(-50%, -50%) scale(${view.scale})`;
    document.documentElement.style.setProperty('--u', String(view.scale));
    listeners.forEach((f) => f());
  };
  window.addEventListener('resize', apply);
  apply();
}
