import type { AmbientParams } from './Ambient';
import { view } from '../engine/view';

interface Star { x: number; y: number; l: number; s: number; ph: number; tw: number; c: number; }
const LAYERS = [
  { n: 170, drift: 0.004, size: 0.75, alpha: 0.5 },
  { n: 95, drift: 0.009, size: 1.15, alpha: 0.75 },
  { n: 48, drift: 0.02, size: 1.9, alpha: 1 },
];
const COL = ['#FFFFFF', '#BFD4FF', '#FFE3A8'];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Act II: 3-layer parallax starfield with twinkle (warp streaks), Luceafăr with pulsing halo, nebulae, shooting stars. */
export class ActTwoAmbient {
  private stars: Star[] = [];
  private shoot = { on: false, x: 0, y: 0, vx: 0, vy: 0, age: 0, life: 1 };
  private nextShoot = 4;
  private bg: CanvasGradient | null = null;
  private bgH = 0;

  constructor() {
    LAYERS.forEach((L, l) => {
      for (let i = 0; i < L.n; i++) {
        this.stars.push({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, l, s: 0.6 + Math.random() * 0.9, ph: Math.random() * 6.28, tw: 0.8 + Math.random() * 2.5, c: Math.random() < 0.6 ? 0 : Math.random() < 0.6 ? 1 : 2 });
      }
    });
  }

  private respawn(s: Star) {
    const a = Math.random() * 6.2832, r = 0.02 + Math.random() * 0.45;
    s.x = Math.cos(a) * r; s.y = Math.sin(a) * r;
  }

  private nebula(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  draw(ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number, p: AmbientParams) {
    const I = p.intensity, k = h / 1080, W = p.warp, dim = 1 - 0.8 * p.dim, gl = p.glacial, dm = p.demon;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    if (!this.bg || this.bgH !== h) {
      this.bg = ctx.createLinearGradient(0, 0, 0, h);
      this.bg.addColorStop(0, '#02030A'); this.bg.addColorStop(0.7, '#050818'); this.bg.addColorStop(1, '#0A0E26');
      this.bgH = h;
    }
    ctx.fillStyle = this.bg;
    ctx.fillRect(0, 0, w, h);

    // nebulae
    ctx.globalCompositeOperation = 'lighter';
    const nA = I * (1 - 0.7 * W) * dim;
    const c1 = gl > 0.5 ? '120,150,200' : '40,60,170', c2 = dm > 0.2 ? '150,60,220' : '70,40,150', c3 = '30,90,150';
    this.nebula(ctx, w * (0.3 + 0.06 * Math.sin(t * 0.05)), h * (0.4 + 0.05 * Math.cos(t * 0.04)), h * 0.9, c1, 0.22 * nA);
    this.nebula(ctx, w * (0.75 + 0.05 * Math.cos(t * 0.045)), h * (0.7 + 0.04 * Math.sin(t * 0.06)), h * 0.8, c2, (0.16 + 0.22 * dm) * nA);
    this.nebula(ctx, w * (0.55 + 0.08 * Math.sin(t * 0.03 + 1)), h * 0.15, h * 0.7, c3, 0.13 * nA);

    // stars
    for (const s of this.stars) {
      const L = LAYERS[s.l];
      let tail = 0;
      if (W > 0.02) {
        const f = W * dt * (0.5 + s.l * 1.7) * 2.4;
        const r = Math.hypot(s.x, s.y) + 0.001;
        s.x += (s.x + 0.03 * s.x / r) * f; s.y += (s.y + 0.03 * s.y / r) * f;
        if (Math.abs(s.x) > 1.15 || Math.abs(s.y) > 1.15) this.respawn(s);
        tail = W * (0.06 + 0.12 * s.l) * (0.3 + r);
      } else {
        s.x += L.drift * dt * s.s;
        if (s.x > 1.05) s.x = -1.05;
      }
      const tw = 0.6 + 0.4 * Math.sin(t * s.tw + s.ph);
      const a = L.alpha * tw * I * dim;
      if (a < 0.02) continue;
      const px = w * 0.5 + s.x * w * 0.5, py = h * 0.5 + s.y * h * 0.5;
      ctx.globalAlpha = Math.min(1, a);
      const col = gl > 0.5 ? '#DCE8FF' : COL[s.c];
      const sz = L.size * s.s * k * 1.4;
      if (tail > 0.004) {
        ctx.strokeStyle = col; ctx.lineWidth = sz * (1 + W * 0.6); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(w * 0.5 + s.x * (1 - tail) * w * 0.5, h * 0.5 + s.y * (1 - tail) * h * 0.5); ctx.stroke();
      } else {
        ctx.fillStyle = col;
        ctx.fillRect(px - sz * 0.5, py - sz * 0.5, sz, sz);
      }
    }
    ctx.globalAlpha = 1;

    // Luceafărul: parked in the extreme top-right of the 1920x1080 stage (stage is letterboxed, see engine/view.ts)
    const kx = w / view.vw, ky = h / view.vh;
    const lx = (view.vw / 2 + (1800 - 960) * view.scale) * kx;
    const ly = (view.vh / 2 + (90 - 540) * view.scale) * ky;
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.25);
    const la = I * dim * (1 - 0.7 * W) * (1 - 0.4 * p.dim) * p.luceafar;
    const hr = h * 0.085 * (1 + 0.14 * pulse);
    const hc = gl > 0.5 ? '200,225,255' : '255,235,190';
    this.nebula(ctx, lx, ly, hr, hc, 0.42 * la);
    this.nebula(ctx, lx, ly, hr * 0.35, '255,255,255', 0.75 * la);
    ctx.globalAlpha = 0.5 * la;
    ctx.strokeStyle = `rgb(${hc})`; ctx.lineWidth = 1.2 * k;
    const sp = hr * (0.7 + 0.25 * pulse);
    ctx.beginPath(); ctx.moveTo(lx - sp, ly); ctx.lineTo(lx + sp, ly); ctx.moveTo(lx, ly - sp); ctx.lineTo(lx, ly + sp); ctx.stroke();
    ctx.globalAlpha = Math.min(1, la);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(lx, ly, 3.4 * k, 0, 6.2832); ctx.fill();
    ctx.globalAlpha = 1;

    // shooting star
    const S = this.shoot;
    if (!S.on && W < 0.1) {
      this.nextShoot -= dt;
      if (this.nextShoot <= 0) {
        S.on = true; S.age = 0; S.life = 0.9 + Math.random() * 0.5;
        S.x = w * (0.1 + Math.random() * 0.6); S.y = h * (0.05 + Math.random() * 0.4);
        const sp2 = w * (0.7 + Math.random() * 0.4);
        S.vx = sp2; S.vy = sp2 * (0.3 + Math.random() * 0.2);
        this.nextShoot = 6 + Math.random() * 9;
      }
    }
    if (S.on) {
      S.age += dt; S.x += S.vx * dt; S.y += S.vy * dt;
      const f = S.age / S.life;
      if (f >= 1) S.on = false; else {
        const len = 0.14, tx = S.x - S.vx * len, ty = S.y - S.vy * len;
        const g = ctx.createLinearGradient(tx, ty, S.x, S.y);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,250,235,${(1 - f) * 0.9 * I * dim})`);
        ctx.strokeStyle = g; ctx.lineWidth = 2 * k; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(S.x, S.y); ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    void lerp;
  }
}
