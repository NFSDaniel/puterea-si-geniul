export interface InputHandlers {
  next(): void; prev(): void; jump(scene: number): void;
  toggleHud(): void; toggleFullscreen(): void;
  /** called on every navigation key (next/prev/jump) — used to start the HUD timer */
  onNav(): void;
}

export function bindInput(h: InputHandlers): () => void {
  const onKey = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    let handled = true;
    switch (e.key) {
      case 'ArrowRight': case ' ': case 'PageDown': if (!e.repeat) { h.onNav(); h.next(); } break;
      case 'ArrowLeft': case 'PageUp': if (!e.repeat) { h.onNav(); h.prev(); } break;
      case '1': if (!e.repeat) { h.onNav(); h.jump(0); } break;
      case '2': if (!e.repeat) { h.onNav(); h.jump(5); } break;
      case 'h': case 'H': if (!e.repeat) h.toggleHud(); break;
      case 'f': case 'F': if (!e.repeat) h.toggleFullscreen(); break;
      default: handled = false;
    }
    if (handled) e.preventDefault();
  };
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}

export function toggleFullscreen(): void {
  const d = document as Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
  const root = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
  if (document.fullscreenElement || d.webkitFullscreenElement) {
    (document.exitFullscreen?.() ?? Promise.resolve()).catch(() => {});
  } else {
    (root.requestFullscreen?.() ?? Promise.resolve(root.webkitRequestFullscreen?.())).catch?.(() => {});
  }
}
