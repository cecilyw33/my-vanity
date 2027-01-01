'use strict';
/* What each kind of product keeps track of. To change the app's fields, edit this file.
   type: text | select | suggest (type anything, with suggestions) | color
   top: show this field first, because it decides which other fields appear
   when / not: only show this field if another field has (or does not have) one of these values
   facets: the fields offered as filters */

const num = v => Number(v) || 0;
const tidy = n => String(Math.round(n * 100) / 100);
const join = (...parts) => parts.filter(Boolean).join(' · ');

const PALETTE = 'Palette';
const MAKEUP = ['eyeshadow', 'eyeliner', 'blush', 'bronzer', 'highlighter', 'lips']; // a palette can hold more than one of these
const single = ['kind', [PALETTE]];

const CATALOG = {
  eyeshadow: {
    label: 'Eyeshadow', one: 'eyeshadow', color: '#564787', ink: '#fff', unit: ['item', 'items'], facets: ['kind', 'finish'],
    icon: '<rect x="2.5" y="4" width="19" height="16" rx="3.5"/><circle cx="8" cy="9.3" r="2.1"/><circle cx="16" cy="9.3" r="2.1"/><circle cx="8" cy="15.2" r="2.1"/><circle cx="16" cy="15.2" r="2.1"/>',
    fields: [
      { k: 'kind', label: 'Single or palette', short: 'Type', type: 'select', opts: ['Single', PALETTE], def: 'Single', top: true },
      { k: 'finish', label: 'Finish', type: 'select', opts: ['Matte', 'Satin', 'Shimmer', 'Metallic', 'Glitter', 'Duochrome', 'Multichrome'], not: single },
      { k: 'hex2', label: 'Shifts to', type: 'color', when: ['finish', ['Duochrome', 'Multichrome']] },
      { k: 'shift', label: 'Color shift', type: 'text', when: ['finish', ['Duochrome', 'Multichrome']] },
      { k: 'formula', label: 'Formula', type: 'select', opts: ['Pressed powder', 'Loose powder', 'Cream', 'Liquid', 'Stick'] }
    ]
  },
  eyeliner: {
    label: 'Eyeliner', one: 'eyeliner', color: '#119822', ink: '#1c1533', unit: ['item', 'items'], facets: ['kind', 'finish'],
    icon: '<path d="M4 20l1.2-5L16.5 3.700a1.8 1.8 0 0 1 2.6 0l1.2 1.200a1.8 1.8 0 0 1 0 2.600L9 18.800z"/><path d="M5.2 15L9 18.800M14 6.200l3.8 3.8"/>',
    fields: [
      { k: 'kind', label: 'Product type', short: 'Type', type: 'select', opts: ['Pencil', 'Gel pencil', 'Liquid pen', 'Liquid', 'Gel pot', 'Cake', PALETTE], def: 'Pencil', top: true },
      { k: 'finish', label: 'Finish', type: 'select', opts: ['Matte', 'Satin', 'Shimmer', 'Metallic', 'Glitter', 'Neon', 'Duochrome', 'Multichrome'], not: single },
      { k: 'hex2', label: 'Shifts to', type: 'color', when: ['finish', ['Duochrome', 'Multichrome']] },
      { k: 'shift', label: 'Color shift', type: 'text', when: ['finish', ['Duochrome', 'Multichrome']] },
      { k: 'waterproof', label: 'Waterproof', type: 'select', opts: ['Yes', 'No'] }
    ]
  },
  blush: {
    label: 'Blush', one: 'blush', color: '#dbcbd8', ink: '#1c1533', unit: ['item', 'items'], facets: ['formula', 'finish'],
    icon: '<circle cx="12" cy="12" r="9.5"/><path d="M12 16.8C7.5 13.8 7 11.8 7 10.4a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1c0 1.4-.5 3.4-5 6.4z"/>',
    fields: [
      { k: 'kind', label: 'Single or palette', short: 'Type', type: 'select', opts: ['Single', PALETTE], def: 'Single', top: true },
      { k: 'finish', label: 'Finish', type: 'select', opts: ['Matte', 'Satin', 'Dewy', 'Shimmer'], not: single },
      { k: 'formula', label: 'Formula', type: 'select', opts: ['Powder', 'Cream', 'Liquid', 'Stick'] },
      { k: 'undertone', label: 'Undertone', type: 'select', opts: ['Warm', 'Cool', 'Neutral'], not: single }
    ]
  },
  bronzer: {
    label: 'Bronzer', one: 'bronzer', color: '#564787', ink: '#fff', unit: ['item', 'items'], facets: ['formula', 'finish'],
    icon: '<circle cx="12" cy="12" r="4.6"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M4.900 4.900l1.800 1.800M17.300 17.300l1.800 1.800M4.900 19.100l1.800-1.800M17.300 6.700l1.800-1.800"/>',
    fields: [
      { k: 'kind', label: 'Single or palette', short: 'Type', type: 'select', opts: ['Single', PALETTE], def: 'Single', top: true },
      { k: 'finish', label: 'Finish', type: 'select', opts: ['Matte', 'Satin', 'Shimmer'], not: single },
      { k: 'formula', label: 'Formula', type: 'select', opts: ['Powder', 'Cream', 'Liquid', 'Stick'] },
      { k: 'undertone', label: 'Undertone', type: 'select', opts: ['Warm', 'Cool', 'Neutral'], not: single }
    ]
  },
  highlighter: {
    label: 'Highlighter', one: 'highlighter', color: '#7ac74f', ink: '#1c1533', unit: ['item', 'items'], facets: ['formula', 'finish'],
    icon: '<path d="M10 4c1 5.5 2.5 7 8 8-5.5 1-7 2.5-8 8-1-5.5-2.5-7-8-8 5.5-1 7-2.5 8-8z"/><path d="M19 2.5v5M16.5 5h5M19.5 17v4M17.5 19h4"/>',
    fields: [
      { k: 'kind', label: 'Single or palette', short: 'Type', type: 'select', opts: ['Single', PALETTE], def: 'Single', top: true },
      { k: 'finish', label: 'Finish', type: 'select', opts: ['Soft glow', 'Dewy', 'Shimmer', 'Metallic', 'Glitter', 'Duochrome', 'Multichrome'], not: single },
      { k: 'hex2', label: 'Shifts to', type: 'color', when: ['finish', ['Duochrome', 'Multichrome']] },
      { k: 'shift', label: 'Color shift', type: 'text', when: ['finish', ['Duochrome', 'Multichrome']] },
      { k: 'formula', label: 'Formula', type: 'select', opts: ['Powder', 'Loose powder', 'Cream', 'Liquid', 'Stick'] }
    ]
  },
  lips: {
    label: 'Lips', one: 'lip product', color: '#dbcbd8', ink: '#1c1533', unit: ['item', 'items'], facets: ['kind', 'finish'],
    icon: '<path d="M7 12h10v8.5a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z"/><path d="M9 12V6.5l6-4V12M7 16h10"/>',
    fields: [
      { k: 'kind', label: 'Product type', short: 'Type', type: 'select', opts: ['Lipstick', 'Liquid lipstick', 'Lip gloss', 'Lip liner', 'Lip oil', 'Lip stain', 'Tinted balm', 'Lip balm', PALETTE], def: 'Lipstick', top: true },
      { k: 'finish', label: 'Finish', type: 'select', opts: ['Matte', 'Satin', 'Cream', 'Glossy', 'Sheer', 'Shimmer', 'Frost', 'Glitter'], not: single },
      { k: 'undertone', label: 'Undertone', type: 'select', opts: ['Warm', 'Cool', 'Neutral'], not: single }
    ]
  },
  gel: {
    label: 'Gel polish', one: 'gel polish', color: '#564787', ink: '#fff', unit: ['bottle', 'bottles'], facets: ['kind', 'finish'],
    shadeLabel: 'Shade name or number', productLabel: 'Collection or product name',
    icon: '<path d="M9.5 2h5l.8 8H8.7z"/><path d="M7.5 10h9a2.5 2.5 0 0 1 2.5 2.5V19a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-6.5A2.5 2.5 0 0 1 7.5 10z"/><path d="M5 15.5c3-1.5 5 1.5 8 0s4-1 6-.5"/>',
    fields: [
      { k: 'kind', label: 'Type', type: 'select', opts: ['Color', 'Base coat', 'Top coat', 'Builder gel', 'Primer or prep', 'Art gel'], def: 'Color', top: true },
      { k: 'finish', label: 'Finish', type: 'select', opts: ['Cream', 'Jelly', 'Shimmer', 'Glitter', 'Metallic', 'Cat eye (magnetic)', 'Flakes', 'Neon', 'Glow in the dark', 'Color changing'], when: ['kind', ['Color', 'Art gel']] },
      { k: 'topFinish', label: 'Top coat finish', type: 'select', opts: ['Glossy, no-wipe', 'Glossy, needs wiping', 'Matte', 'Glitter or effect'], when: ['kind', ['Top coat']] },
      { k: 'coverage', label: 'Coverage', type: 'select', opts: ['Sheer', 'Medium', 'Full'], when: ['kind', ['Color', 'Builder gel']] },
      { k: 'cure', label: 'Cure time', type: 'suggest', opts: ['30 seconds', '60 seconds', '90 seconds', '120 seconds'] },
      { k: 'size', label: 'Size', type: 'suggest', opts: ['7 ml', '8 ml', '10 ml', '15 ml', '0.5 oz'] }
    ]
  },
  pigment: {
    label: 'Nail pigments', one: 'nail pigment', color: '#dbcbd8', ink: '#1c1533', tile: 'linear-gradient(120deg,#dbcbd8,#f2fdff 45%,#7ac74f)', unit: ['jar', 'jars'], facets: ['effect', 'base'],
    shadeLabel: 'Shade name or number', productLabel: 'Set or product name',
    icon: '<path d="M5 6.5h14V10H5zM6.5 10h11l1 9a2.5 2.5 0 0 1-2.5 2.5H8A2.5 2.5 0 0 1 5.5 19z"/><path d="M12 12.3c.4 2.2 1 2.8 3.2 3.2-2.2.4-2.8 1-3.2 3.2-.4-2.2-1-2.8-3.2-3.2 2.2-.4 2.8-1 3.2-3.200zM8 3.5h8"/>',
    fields: [
      { k: 'effect', label: 'Effect', type: 'select', opts: ['Chrome (mirror)', 'Color shift', 'Holographic', 'Aurora (glazed)', 'Pearl', 'Iridescent', 'Glitter', 'Neon', 'Glow in the dark', 'Color changing (heat)', 'Solid color'], def: 'Chrome (mirror)', top: true },
      { k: 'hex2', label: 'Shifts to', type: 'color', when: ['effect', ['Color shift', 'Holographic', 'Aurora (glazed)', 'Iridescent', 'Color changing (heat)']] },
      { k: 'base', label: 'Looks best over', short: 'Over', type: 'suggest', opts: ['Black', 'White', 'Clear', 'Nude', 'Any color', 'A matching color'], gels: true },
      { k: 'form', label: 'Form', type: 'select', opts: ['Loose powder', 'Pressed powder', 'Liquid', 'Flakes', 'Pen'] },
      { k: 'size', label: 'Size', type: 'suggest', opts: ['0.2 g', '0.5 g', '1 g', '2 g', '3 g'] }
    ]
  }
};

/* ---------- colors ---------- */
const HEX = /^#[0-9a-f]{6}$/i;
// Groups used for the color filter and for sorting by color.
const FAMILIES = ['Pinks', 'Reds', 'Corals and oranges', 'Golds and yellows', 'Greens', 'Blues', 'Purples', 'Nudes and browns', 'White, gray and black'];
function lightness(hex) { const c = [1, 3, 5].map(n => parseInt(hex.slice(n, n + 2), 16) / 255); return (Math.max(...c) + Math.min(...c)) / 2; }
function familyOf(hex) {
  if (!HEX.test(hex || '')) return -1;
  const [r, g, b] = [1, 3, 5].map(n => parseInt(hex.slice(n, n + 2), 16) / 255);
  const mx = Math.max(r, g, b), c = mx - Math.min(r, g, b), l = lightness(hex);
  if (c < .07 || l < .09 || l > .97) return 8;
  const s = c / (1 - Math.abs(2 * l - 1));
  const h = ((mx === r ? (g - b) / c + 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4) % 6) * 60;
  if (h >= 325 || h < 10) return s < .4 && l < .42 ? 7 : (s >= .5 && l < .52) || l < .3 ? 1 : 0;
  if (h < 36) return c >= .36 && l >= .45 ? 2 : 7;
  if (h < 70) return c >= .28 && l >= .4 ? 3 : 7;
  if (h < 165) return 4;
  if (h < 255) return 5;
  return h < 310 || l < .5 ? 6 : 0;
}
