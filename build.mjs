// Bundles everything into one page that opens with a double-click: no server, no internet.
// node build.mjs            the sea game;  node build.mjs raid    the night raid.  A second word names another file to write.
import { build } from 'esbuild';
import { DUEL_CSS, DUEL_HTML } from './src/duelui.js';
import { CARDS_CSS } from './src/cards.js';
import { RACE_CSS, RACE_HTML } from './src/regattaui.js';
import { ROBE_CSS, ROBE_HTML } from './src/wardrobe.js';
import { CARD_CSS, CARD_HTML } from './src/shipcard.js';
import { RAID_CSS, RAID_HTML } from './src/raidui.js';
import { readFileSync, writeFileSync } from 'node:fs';
const which = process.argv[2] ?? 'sea', file = process.argv[3] ?? { sea: 'Sea Mockup.html', raid: 'Night Raid.html' }[which];
const out = await build({ entryPoints: [{ sea: 'src/main.js', raid: 'src/raid.js' }[which]], bundle: true, minify: true, format: 'iife', target: ['es2020', 'safari15'], write: false, legalComments: 'inline', loader: { '.webp': 'dataurl' } });
const wheel = Array.from({ length: 7 }, (_, i) => `<g transform="rotate(${(i + 1) * 45})"><path d="M0 -60 V-96" stroke="#221a14" stroke-width="9" stroke-linecap="round"/><path d="M0 -60 V-96" stroke="#7a4d28" stroke-width="6.5" stroke-linecap="round"/></g>`).join('')
  + '<circle r="68" fill="none" stroke="#221a14" stroke-width="17"/><circle r="68" fill="none" stroke="#8a5a30" stroke-width="14"/>'
  // the king spoke, upright when the rudder is straight: brass across the rim, a white band of ropework, and a big brass knob
  + '<g id="king" stroke="#221a14" stroke-width="2" stroke-linejoin="round"><path d="M-8 -59 H8 L7 -84 H-7 Z" fill="#e9b949"/><path d="M-7.5 -73 H7.5 V-85 H-7.5 Z" fill="#fff6dc"/><path d="M-7 -76 L7 -80 M-7 -80 L7 -84" stroke="#a8281f" stroke-width="2.4"/><circle cy="-92" r="10" fill="#ffd45e"/><circle cx="-3" cy="-95" r="2.8" fill="#fff6dc" stroke="none"/></g>';
const skin = which === 'sea' ? (await build({ entryPoints: ['src/skin.css'], bundle: true, minify: true, write: false, target: ['safari15', 'chrome100'], loader: { '.webp': 'dataurl' } })).outputFiles[0].text : '', pic = (n) => `data:image/webp;base64,${readFileSync(`art/${n}.webp`).toString('base64')}`;
const code = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const page = readFileSync({ sea: 'src/page.html', raid: 'src/raid.html' }[which], 'utf8').replace('WHEEL', wheel).replace('/*DUELCSS*/', DUEL_CSS + (which === 'sea' ? CARDS_CSS + RACE_CSS + CARD_CSS + ROBE_CSS : '')).replace('/*RAIDCSS*/', RAID_CSS).replace('<!--RAID-->', RAID_HTML).replace('<!--DUEL-->', DUEL_HTML + (which === 'sea' ? RACE_HTML + CARD_HTML + ROBE_HTML : '')).replace('/*SKIN*/', () => skin).replace('WHEELPIC', () => pic('wheel')).replace('/*CODE*/', () => code);
writeFileSync(file, page);
console.log(`${file} ${(page.length / 1024).toFixed(0)} KB`);
