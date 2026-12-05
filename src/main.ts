import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import { gsap } from './engine/gsap';
import { initView } from './engine/view';
import { Ambient } from './ambient/Ambient';
import { FilmLayer } from './ambient/FilmLayer';
import { BurnToStars } from './engine/transitions';
import { Director } from './engine/Director';
import { Hud } from './engine/hud';
import { bindInput, toggleFullscreen } from './engine/input';
import { SCENES } from './scenes/registry';

async function loadFonts() {
  const t = 'ăâîșțĂÂÎȘȚ Aa';
  const faces: string[] = [];
  for (const w of [300, 400, 500, 600, 700]) for (const s of ['normal', 'italic']) faces.push(`${s} ${w} 40px 'Cormorant Garamond'`);
  for (const w of [300, 400, 500, 600]) faces.push(`${w} 20px 'Inter'`);
  const all = Promise.all(faces.map((f) => document.fonts.load(f, t).catch(() => [])));
  await Promise.race([all, new Promise((r) => setTimeout(r, 3000))]);
}

async function boot() {
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const stage = $('stage'), shake = $('shake');
  initView(stage);
  await loadFonts();

  const ambient = new Ambient($('ambient'));
  ambient.setAct(1);
  const film = new FilmLayer($('film'));
  const burn = new BurnToStars($<HTMLCanvasElement>('fx'), ambient);
  const hud = new Hud($('hud'));
  const director = new Director(SCENES, stage, shake, ambient, burn);
  director.onChange = (s) => hud.update(s.scene, s.step);

  bindInput({
    next: () => director.next(),
    prev: () => director.prev(),
    jump: (i) => director.jump(i),
    toggleHud: () => hud.toggle(),
    toggleFullscreen,
    onNav: () => hud.startTimer(),
  });

  // Single rAF loop (gsap.ticker): ambient + film + transition fx + HUD + scene tick. Pauses with the tab (rAF).
  gsap.ticker.add((time, deltaTime) => {
    if (document.hidden) return;
    const dt = Math.min(0.05, deltaTime / 1000);
    burn.tick(dt);
    ambient.tick(dt, time);
    film.tick(dt);
    director.tick(dt, time);
    hud.tick();
  });

  director.start(0);
  (window as unknown as { __pres: unknown }).__pres = { director, ambient };
}

boot();
