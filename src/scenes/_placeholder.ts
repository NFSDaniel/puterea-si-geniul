import type { SceneModule } from '../engine/Scene';
import { SCRIPT, ACTS } from '../content/script';
import { el, hide, revealIn, wordReveal } from '../engine/helpers';
import { gsap } from '../engine/gsap';

/** Simple placeholder scene built from SCRIPT. Real scenes replace the per-scene files (not this file). */
export function makePlaceholder(id: number): SceneModule {
  const data = SCRIPT[id - 1];
  let nodes: { card?: HTMLElement; kicker: HTMLElement; title: HTMLElement; list: HTMLElement[]; thesis: HTMLElement; quotes: HTMLElement[] };

  return {
    id,
    title: data.title,
    mount({ root }) {
      const col = el('div', '', root);
      col.style.cssText = 'position:absolute;left:160px;top:150px;width:1500px;display:flex;flex-direction:column;gap:30px';
      let card: HTMLElement | undefined;
      if (id === 1 || id === 6) {
        const a = ACTS[id === 1 ? 1 : 2];
        card = el('div', '', root);
        card.style.cssText = 'position:absolute;left:160px;top:60px';
        el('div', 'kicker', card, `${a.work} · ${a.author}`);
      }
      const kicker = el('div', 'kicker', col, data.kicker ?? `Scena ${id}`);
      const title = el('h1', 'title', col, data.title);
      title.style.fontSize = '72px';
      const list = data.bullets.map((b) => el('div', 'body-text', col, '— ' + b));
      const thesis = el('p', 'thesis', root, data.thesis);
      thesis.style.cssText = 'position:absolute;left:160px;top:640px;width:1500px';
      const quotes = data.quotes.map((q, i) => {
        const e = el('p', 'quote', root, q);
        e.style.cssText = `position:absolute;left:160px;top:${820 + i * 100}px;width:1600px;font-size:56px`;
        return e;
      });
      nodes = { card, kicker, title, list, thesis, quotes };
      hide(kicker, title, ...list, thesis, ...quotes);
      if (card) hide(card);
    },
    steps: [
      () => {
        const tl = gsap.timeline();
        if (nodes.card) tl.add(revealIn(nodes.card, { duration: 1.2 }), 0);
        tl.add(revealIn(nodes.kicker), 0.2);
        tl.add(revealIn(nodes.title), 0.35);
        tl.add(revealIn(nodes.list, { stagger: 0.18, duration: 0.8 }), 0.7);
        return tl;
      },
      () => {
        const tl = gsap.timeline();
        tl.add(wordReveal(nodes.thesis), 0);
        nodes.quotes.forEach((q, i) => tl.add(wordReveal(q), 0.6 + i * 0.8));
        return tl;
      },
    ],
  };
}
