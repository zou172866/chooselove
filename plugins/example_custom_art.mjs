/**
 * ChooseLove Open Art Plugin Example (plugins/example_custom_art.mjs)
 *
 * Drop any `.mjs` file into `plugins/` exporting `artPlugin` (or default export)
 * with `{ id, name, group, traits, render({ w, h, seed, uid, palette, opacity, rng }) }`
 * and ChooseLove will automatically discover and inject it into the evolution gene pool!
 *
 * Demonstrates a pure-math CSS-doodle / Spirograph Hypnotic Rosette vector layer.
 */

const f = (n) => Number(n.toFixed(2));

export const artPlugin = {
  id: 'plugin-hypnotic-rosette',
  name: '插件 · 催眠星芒玫瑰线',
  group: 'plugin',
  isPlugin: true,
  traits: {
    geometric: 0.9,
    symmetry: 0.95,
    drama: 0.55,
    eastern: 0.25,
  },
  render({ w, h, palette, opacity, rng }) {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.min(w, h) * 0.42;
    const petals = 5 + Math.floor(rng() * 5);
    const out = [];

    for (let ring = 0; ring < 3; ring++) {
      const rScale = maxR * (0.55 + ring * 0.22);
      let d = '';
      const steps = 180;
      for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const r = rScale * (0.65 + 0.35 * Math.cos(petals * theta + ring * 0.6));
        const x = cx + r * Math.cos(theta);
        const y = cy + r * Math.sin(theta);
        d += (i === 0 ? 'M ' : ' L ') + `${f(x)} ${f(y)}`;
      }
      const col = ring === 0 ? palette.accent1 : ring === 1 ? palette.accent2 : palette.ink;
      out.push(`<path d="${d} Z" stroke="${col}" stroke-width="1.35" stroke-opacity="${f(0.24 * opacity)}" fill="none"/>`);
    }
    return out.join('');
  },
};

export default artPlugin;
