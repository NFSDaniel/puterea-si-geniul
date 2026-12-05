import { SCRIPT } from '../content/script';
import type { Step } from './Scene';

/** Minimal presenter HUD (toggle with H): scene x/10, step, title, elapsed timer, next-up. */
export class Hud {
  private visible = false;
  private startMs = 0;
  private lastSec = -1;
  private row: HTMLDivElement; private ttl: HTMLDivElement; private timer: HTMLDivElement; private next: HTMLDivElement;
  private scene = 0; private step: Step = 0;

  constructor(private root: HTMLElement) {
    this.row = document.createElement('div'); this.row.className = 'row1';
    this.ttl = document.createElement('div'); this.ttl.className = 'ttl';
    this.timer = document.createElement('div'); this.timer.className = 'timer'; this.timer.textContent = '00:00';
    this.next = document.createElement('div'); this.next.className = 'next';
    root.append(this.row, this.ttl, this.timer, this.next);
  }

  toggle() { this.visible = !this.visible; this.root.classList.toggle('on', this.visible); }
  startTimer() { if (!this.startMs) this.startMs = performance.now(); }

  update(scene: number, step: Step) {
    this.scene = scene; this.step = step;
    const s = SCRIPT[scene];
    const n = SCRIPT.length;
    const a = s.act === 1 ? 'Actul I' : 'Actul II';
    this.row.innerHTML = '';
    const l = document.createElement('span'); l.textContent = `Scena ${scene + 1}/${n} · ${a}`;
    const r = document.createElement('span'); r.textContent = `Pas ${step + 1}/2`;
    this.row.append(l, r);
    this.ttl.textContent = s.title;
    let nx: string;
    if (step === 0) nx = `Pas 2 · ${s.thesis}`;
    else if (scene < n - 1) nx = `Scena ${scene + 2} · ${SCRIPT[scene + 1].title}`;
    else nx = 'Final';
    this.next.innerHTML = '';
    const b = document.createElement('b'); b.textContent = 'Urmează';
    this.next.append(b, document.createTextNode(nx));
  }

  tick() {
    if (!this.visible || !this.startMs) return;
    const sec = Math.floor((performance.now() - this.startMs) / 1000);
    if (sec === this.lastSec) return;
    this.lastSec = sec;
    const mm = String(Math.floor(sec / 60)).padStart(2, '0'), ss = String(sec % 60).padStart(2, '0');
    this.timer.textContent = `${mm}:${ss}`;
  }
}
