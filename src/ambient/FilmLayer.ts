/** Persistent film look: animated grain (cycled pre-rendered tiles), vignette, thin letterbox bars, light flicker. */
export class FilmLayer {
  private grain = document.createElement('canvas');
  private gx = this.grain.getContext('2d')!;
  private tiles: HTMLCanvasElement[] = [];
  private flicker: HTMLDivElement;
  private pats: CanvasPattern[] = [];
  private n = 0;
  private fl = 0; private tgt = 0; private next = 0;

  constructor(parent: HTMLElement) {
    const vig = document.createElement('div'); vig.className = 'vignette';
    this.flicker = document.createElement('div'); this.flicker.className = 'flicker';
    this.grain.className = 'grain';
    const top = document.createElement('div'); top.className = 'bar top';
    const bot = document.createElement('div'); bot.className = 'bar bottom';
    parent.append(this.grain, vig, this.flicker, top, bot);

    for (let i = 0; i < 5; i++) {
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const x = c.getContext('2d')!;
      const img = x.createImageData(256, 256);
      for (let p = 0; p < img.data.length; p += 4) {
        const v = Math.random() * 255;
        img.data[p] = img.data[p + 1] = img.data[p + 2] = v;
        img.data[p + 3] = 255;
      }
      x.putImageData(img, 0, 0);
      this.tiles.push(c);
      this.pats.push(this.gx.createPattern(c, 'repeat')!);
    }
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  private resize() {
    // grain at ~1x CSS px, capped for cost
    const s = Math.min(1, 1600 / window.innerWidth);
    this.grain.width = Math.round(window.innerWidth * s);
    this.grain.height = Math.round(window.innerHeight * s);
    this.pats = this.tiles.map((t) => this.gx.createPattern(t, 'repeat')!);
  }

  tick(dt: number) {
    this.next -= dt;
    if (this.next <= 0) { this.tgt = Math.random() < 0.15 ? 0.05 + Math.random() * 0.06 : Math.random() * 0.03; this.next = 0.06 + Math.random() * 0.2; }
    this.fl += (this.tgt - this.fl) * Math.min(1, dt * 12);
    this.flicker.style.opacity = this.fl.toFixed(3);
    // grain ~24fps
    if ((this.n++ % 3) === 0) {
      const g = this.gx, w = this.grain.width, h = this.grain.height;
      g.save();
      g.translate(-Math.random() * 256, -Math.random() * 256);
      g.fillStyle = this.pats[(Math.random() * this.pats.length) | 0];
      g.fillRect(0, 0, w + 256, h + 256);
      g.restore();
    }
  }
}
