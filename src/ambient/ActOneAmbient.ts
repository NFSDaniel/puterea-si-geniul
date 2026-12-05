import { fbm } from './noise';
import type { AmbientParams } from './Ambient';

interface Mote { x: number; y: number; vx: number; vy: number; r: number; ph: number; sp: number; }
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Act I: candlelit dust motes, flickering radial candle glow, slow smoke (low-res value noise, upscaled). */
export class ActOneAmbient {
  private motes: Mote[] = [];
  private smokeC = document.createElement('canvas');
  private smokeX = this.smokeC.getContext('2d')!;
  private smokeImg: ImageData;
  private frame = 0;
  private fl1 = 0.6; private fl2 = 0.6; private tgt1 = 0.6; private tgt2 = 0.6; private nextFl = 0;
  private readonly SW = 128; private readonly SH = 72;

  constructor() {
    this.smokeC.width = this.SW; this.smokeC.height = this.SH;
    this.smokeImg = this.smokeX.createImageData(this.SW, this.SH);
    for (let i = 0; i < 110; i++) {
      this.motes.push({
        x: Math.random(), y: Math.random(),
        vx: (Math.random() - 0.5) * 0.008, vy: -0.004 - Math.random() * 0.012,
        r: 0.6 + Math.random() * 1.9, ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 2.2,
      });
    }
  }

  private updateSmoke(t: number, g: number) {
    const d = this.smokeImg.data;
    const cr = lerp(96, 70, g), cg = lerp(64, 92, g), cb = lerp(48, 120, g);
    let i = 0;
    for (let y = 0; y < this.SH; y++) {
      for (let x = 0; x < this.SW; x++) {
        const n = fbm(x * 0.05 + t * 0.045, y * 0.07 - t * 0.03, 3);
        const a = Math.max(0, n - 0.42) * 1.9;
        d[i++] = cr; d[i++] = cg; d[i++] = cb; d[i++] = Math.min(255, a * a * 330);
      }
    }
    this.smokeX.putImageData(this.smokeImg, 0, 0);
  }

  private glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: [number, number, number], a: number) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`);
    g.addColorStop(0.35, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a * 0.38})`);
    g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  draw(ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number, p: AmbientParams) {
    const I = p.intensity, g = p.glacial, k = h / 1080;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = g > 0.01 ? `rgb(${lerp(14, 9, g) | 0},${lerp(9, 13, g) | 0},${lerp(7, 20, g) | 0})` : '#0E0907';
    ctx.fillRect(0, 0, w, h);

    // flicker (random target retargeting + smoothing + slow sines)
    this.nextFl -= dt;
    if (this.nextFl <= 0) { this.tgt1 = 0.35 + Math.random() * 0.65; this.tgt2 = 0.35 + Math.random() * 0.65; this.nextFl = 0.05 + Math.random() * 0.1; }
    this.fl1 += (this.tgt1 - this.fl1) * Math.min(1, dt * 14);
    this.fl2 += (this.tgt2 - this.fl2) * Math.min(1, dt * 9);
    const f1 = 0.7 * this.fl1 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2.3));
    const f2 = 0.7 * this.fl2 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.7 + 2));

    // smoke
    if ((this.frame++ & 1) === 0) this.updateSmoke(t, g);
    ctx.globalAlpha = 0.5 * I * (1 - 0.35 * p.dim);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(this.smokeC, 0, 0, w, h);
    ctx.globalAlpha = 1;

    // candle glows
    ctx.globalCompositeOperation = 'lighter';
    const warm: [number, number, number] = [lerp(255, 150, g) | 0, lerp(160, 190, g) | 0, lerp(66, 255, g) | 0];
    const dimM = 1 - 0.6 * p.dim;
    this.glow(ctx, w * 0.2, h * 0.74, h * 1.0 * (0.95 + 0.07 * f1), warm, 0.34 * (0.7 + 0.5 * f1) * I * dimM);
    this.glow(ctx, w * 0.86, h * 0.28, h * 0.6 * (0.95 + 0.06 * f2), warm, 0.17 * (0.7 + 0.5 * f2) * I * dimM);
    this.glow(ctx, w * 0.2, h * 0.74, 16 * k * 3, [255, 220, 150], 0.5 * (0.6 + 0.6 * f1) * I * dimM * (1 - g));

    // dust motes
    for (const m of this.motes) {
      m.x += (m.vx + Math.sin(t * 0.3 + m.ph) * 0.003) * dt;
      m.y += m.vy * dt;
      if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
      if (m.x < -0.02) m.x = 1.02; else if (m.x > 1.02) m.x = -0.02;
      const dx = m.x - 0.2, dy = (m.y - 0.74) * 0.56;
      const b = Math.exp(-(dx * dx + dy * dy) * 4.5);
      const tw = 0.55 + 0.45 * Math.sin(t * m.sp + m.ph);
      const a = (0.1 + 0.6 * b) * tw * I * dimM;
      if (a < 0.02) continue;
      ctx.globalAlpha = a;
      ctx.fillStyle = g > 0.5 ? '#CFE2FF' : '#FFD9A0';
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r * k, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
}
