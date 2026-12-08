// Joey & 嘉豪 · 纸上的爱情故事 — a pop-up papercraft film of their love story, from a werewolf tournament to the wedding.
//
// PAPER SPEC
// BRIEF    the couple's own reel (a 4-min AI-animated story, narrated by 嘉豪): met at a cross-state 狼人杀 tournament (she
//          thought he was 16; he was 22) -> online games, chatting about life -> cross-state meetups, "做我女朋友吧" under
//          the stars -> matching milk tea, her first flowers at the office -> he moved to KL, no more long distance ->
//          their home, noodles, cats -> trips to China for 剧本杀 and horror escape rooms -> he proposed in a horror escape
//          room -> the wedding (white gown, silver-blue flowers). Must: 新婚快乐 for the couple. Must not: copy the reel's
//          frames; it gives the story, the characters' looks (his glasses and spiky hair, her long auburn hair) and moods.
// SUBJECT  a big pop-up storybook page; one red thread of fate (月老红线) ties nine chapter dioramas together; the camera
//          follows the thread; each chapter folds up as it arrives. First read: the couple in each chapter.
// STOCK    smooth cream cardstock for the pieces, quiet fibre; the ground a pale warm blush watercolour sheet.
// PALETTE  ground #eadfce / #e0cfbf, lead rose #d9707a / #b8485a / blush #efb3b0, accents gold #e2b04a and sage #8fa77e,
//          teal #4f8a8b, cream #f6ecd8, ink #3a2420, thread #c8323c, shadow leak mauve #9a5a5a, haze blush #e8c8c0.
// LIGHT    warm key from the left (~55 deg off axis, ~48 up), fill 1/4; dusk-night for the confession, a red-mauve
//          "spooky" light for the escape room, golden for the wedding (H.mixMood over time).
// LENS     fov 26, pitch 44-50, sharp band ~40 %, max blur ~16 px@1080; big blossom trees and bushes across the bottom.
// FORMAT   16:9 live page (any window); ?size=1920x1080 for captures.
// GROUND   blush watercolour, torn-paper heart patches under every chapter, the red thread printed as a twisted cord with
//          a pale torn path under it, scattered printed petals and hearts.
// LAYOUT   nine stations along x (34 units apart) zig-zagging in z; the thread passes in front of each; groups of
//          blossom trees, rose bushes, heart topiaries, tulips, gifts, lanterns, candles fill between, clearings at stations.
// MOTION   chapter pieces rise on hinges in flat-stack order (nearest first, 0.07 s stagger) as the camera arrives; the
//          camera holds 5.6 s (slow truck + dolly in) then glides 2.6 s with a crane bump to the next.
// LIFE     petals falling, butterflies at the flowers, white doves crossing, fireflies at night, confetti at the wedding.
// TYPES    cards (figures, props, signs), crosses (blossom trees, topiaries), layered flats (skylines), box folds
//          (office, home, escape room), stacks (cloud banks).
// SOUND    paper flaps on chapter rises; a felt-piano score (C-G-Am-F) once the reader clicks.
// BANNED   look.md section 12 tells; grey shadows; countryside parts; a flat standee where a building belongs.
// QA       stills at each chapter (time=), the wedding, the intro.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold, layeredCard, imageCard } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { smootherstep, checkContinuity } from 'papercraft/lib/paper-motion.js';
import { FeltPianoPlayer, renderScoreOffline } from 'papercraft/lib/paper-music.js';
import { createHarness, MOODS } from './harness.js';

const C = {
  ground: '#eadfce', groundB: '#e0cfbf', washA: '#e8cfc6', washB: '#dcd5bd', washC: '#efd9c6',
  rose: '#d9707a', roseDeep: '#b8485a', blush: '#efb3b0', coral: '#e88a5e', gold: '#e2b04a', cream: '#f6ecd8',
  sage: '#8fa77e', sageDeep: '#5f7f62', teal: '#4f8a8b', navy: '#34405e', ink: '#3a2420', thread: '#c8323c',
  skin: '#f3d7bf', hairHe: '#4a2c20', hairShe: '#8a4a2e', wood: '#a8683a', white: '#fbf5ea', lilac: '#a99bc9', sky: '#7f9fc8',
};
const FONT = '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun","Microsoft YaHei",serif';
const Q = new URLSearchParams(location.search);
const AUTO = Q.has('capture') || Q.has('auto');
const CAPTURE = Q.has('capture');   // video export: overlays follow the story clock, not CSS timers

// ---- the nine chapters ---------------------------------------------------------------------------------------------
const CH = [
  { t: '第一章 · 狼人杀相遇', s: '一场跨州狼人杀比赛，她以为我才 16 岁——其实那一年，我已经 22 岁了。' },
  { t: '第二章 · 从游戏聊到生活', s: '后来每次开黑，我都会主动找她。聊着聊着，就从游戏聊到了生活。' },
  { t: '第三章 · 星空下的告白', s: '每次跨州聚会，我最期待的就是见到她。“做我女朋友吧！”' },
  { t: '第四章 · 同款奶茶与第一束花', s: '她给我点了同款奶茶，还把花送到公司——我人生第一次收到花，尴尬到不行，心里却甜甜的。' },
  { t: '第五章 · 不再异地', s: '我不想每次见面都要倒数，也不想每次分别都要等待。于是我搬到了 KL。' },
  { t: '第六章 · 我们的家', s: '“比比，我好饿。”“我煮面给你吃。”后来，我们有了自己的家，也有了猫咪。' },
  { t: '第七章 · 一起去旅行', s: '我们最爱去中国旅行，刷剧本杀、闯恐怖密室。' },
  { t: '第八章 · 密室里的求婚', s: '于是，我决定在恐怖密室里，向她求婚。' },
  { t: '终章 · 新婚快乐', s: '从一局狼人杀，到一生的约定。祝 Joey 和嘉豪，新婚快乐！' },
];
const ZS = [0, -5, 3, -4, 4, -5, 3, -4, 1];
const ST = CH.map((c, i) => ({ ...c, x: -136 + i * 34, z: ZS[i], pieces: [] }));
const INTRO = 3.2, HOLD = 6.2, GLIDE = 2.8, OUTRO = 6;
const hs = (i) => INTRO + i * (HOLD + GLIDE);
const END = hs(ST.length - 1) + HOLD;

const H = createHarness({
  ground: C.ground, bounds: { x0: -168, x1: 168, z0: -42, z1: 32 }, autoOpen: false, roam: true, crossTurn: 30,
  view: { pitch: 46, dist: 34, target: [ST[0].x, 1.5, ST[0].z - 1] },
  light: { leak: '#9a5a5a', key: '#ffe0c0', fill: '#f4dcd0', sky: '#fff0e4', ground: '#b8968a' },
  lens: { haze: '#e8c8c0' },
  moods: {
    ...MOODS,
    night: { ...MOODS.night, post: { ...MOODS.night.post, haze: '#1e2450' } },
    spooky: { ...MOODS.night, key: '#ffb4a8', ki: 1.5, fill: '#8a4a70', fi: 0.8, sky: '#6a3060', skyG: '#2a1424', leak: '#4a1a3a', glow: 1.6, lamp: 5,
      post: { ...MOODS.night.post, haze: '#2a0e22', vignetteColor: '#1a0612', shadowTint: '#2a0c22', tint: [1.04, 0.97, 1.0] } },
    golden: { ...MOODS.golden, post: { ...MOODS.golden.post, haze: '#f0c8a8' } },
  },
});
const D = P2.draw2;
let rnd = P2.rng(7);
const between = (a, b) => a + rnd() * (b - a);

// ---- the thread of fate and the ground ------------------------------------------------------------------------------
const ctrl = [[-175, 10]];
ST.forEach((s, i) => { ctrl.push([s.x - 9, s.z + 6.2]); ctrl.push([s.x + 9, s.z + 5.6]); if (i < ST.length - 1) ctrl.push([s.x + 17, (s.z + ST[i + 1].z) / 2 + 9 + (i % 2 ? -3 : 3)]); });
ctrl.push([175, 8]);
const thread = P2.pathLine(ctrl, { step: 0.4 });
const heartPts = (cx, cz, s) => Array.from({ length: 64 }, (_, i) => {
  const t = i / 64 * Math.PI * 2, x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [cx + x * s, cz - y * s * 0.8];
});
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, bandOf, line, drifts }) => {
  washes([C.washA, C.washB, C.washC, C.washA]);
  // a soft heart-shaped stage under every chapter (torn paper, a pale fringe), a smaller blush heart inside
  ST.forEach((s, i) => {
    torn(heartPts(s.x, s.z - 1.5, 0.78), P2.rgba(i === 8 ? '#e2f0f0' : '#f1dcd0', 0.95));
    torn(heartPts(s.x, s.z - 1.5, 0.6), P2.rgba(i === 7 ? '#5a3a48' : i === 2 ? '#c9c2d8' : i === 8 ? '#8cc4d4' : C.blush, i === 7 ? 0.45 : i === 8 ? 0.45 : 0.32), 'rgba(255,246,236,0.5)');
  });
  // wedding aisle: a long cream runner with petal scatter
  { const s = ST[8]; torn([[s.x - 1.6, s.z + 6], [s.x + 1.6, s.z + 6], [s.x + 1.3, s.z - 6.5], [s.x - 1.3, s.z - 6.5]], '#f6ead6');   // a sandy aisle
    g.strokeStyle = P2.rgba('#fbf8f2', 0.75); g.lineWidth = 0.12 * ppu;   // printed foam lines on the sea stage
    for (const dz of [-8.5, -7.6, -6.8]) { g.beginPath(); for (let x = -9; x <= 9; x += 0.25) { const y = s.z + dz + Math.sin(x * 1.6) * 0.18; x === -9 ? g.moveTo(X(s.x + x), Z(y)) : g.lineTo(X(s.x + x), Z(y)); } g.stroke(); } }
  // the path under the thread: torn pale paper, then the twisted red cord on it
  torn(bandOf(thread.pts, 1.05), '#f5e9da');
  line(thread.pts, 0.42, P2.shade(C.thread, -0.25));
  line(thread.pts, 0.3, C.thread);
  g.strokeStyle = P2.rgba('#ff9c9c', 0.7); g.lineWidth = 0.07 * ppu;
  for (let i = 0; i < thread.pts.length - 1; i += 2) {   // the twist of the cord: short pale diagonal ticks
    const [x, z] = thread.pts[i], [x2, z2] = thread.pts[i + 1], dx = x2 - x, dz = z2 - z, n = Math.hypot(dx, dz) || 1;
    g.beginPath(); g.moveTo(X(x - dz / n * 0.12), Z(z + dx / n * 0.12)); g.lineTo(X(x + dz / n * 0.12 + dx * 0.6), Z(z - dx / n * 0.12 + dz * 0.6)); g.stroke();
  }
  // printed petals and tiny hearts gathered in drifts
  drifts((x, y) => {
    const k = r();
    if (k < 0.55) { g.fillStyle = P2.rgba(r() < 0.5 ? '#e9a3a3' : '#f6e6d6', 0.8); g.beginPath(); g.ellipse(x, y, 2.6, 1.4, r() * 3, 0, 7); g.fill(); }
    else if (k < 0.8) { g.strokeStyle = P2.rgba(r() < 0.5 ? '#9fb08a' : '#b7a880', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 5 - r() * 4); g.stroke(); }
    else { g.fillStyle = P2.rgba(r() < 0.6 ? '#d9707a' : '#e2b04a', 0.6); const s = 1.4; g.beginPath(); g.moveTo(x, y + s); g.bezierCurveTo(x - 2.4 * s, y - s, x - s, y - 2.6 * s, x, y - 1.2 * s); g.bezierCurveTo(x + s, y - 2.6 * s, x + 2.4 * s, y - s, x, y + s); g.fill(); }
  });
}, { ppu: 15 });

// ---- print helpers -------------------------------------------------------------------------------------------------
const text = (P, str, x, y, size, color, { weight = 800, font = FONT } = {}) => P.draw((g) => {
  g.save(); g.translate(x, y); g.scale(size / 100, -size / 100); g.font = `${weight} 100px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = color; g.fillText(str, 0, 0); g.restore();
});
const piece = (draw, w, h, after = null, o = {}) => {
  const [pts, paint] = P2.drawnPiece(draw, { w, h, ...o });
  return [pts, after ? (P) => { paint(P); after(P); } : paint];
};
const heartPath = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x - 1.6 * s, y + 0.1 * s, x - 0.9 * s, y + 1.2 * s, x, y + 0.5 * s); g.bezierCurveTo(x + 0.9 * s, y + 1.2 * s, x + 1.6 * s, y + 0.1 * s, x, y - s); g.fill(); };
const SEA = { deep: '#3f7fa6', mid: '#5f9fc0', aqua: '#9fd4dc', foam: '#eef6f4', sand: '#f2dfc2', coral: '#f08a6a', ink: '#2e5f80' };
// a scallop shell: a fan of ribs over a small hinge, base at (x, y)
const shellPath = (g, ink, x, y, s, c) => {
  g.fillStyle = ink(c); D.poly(g, [[x - s * 0.18, y], [x + s * 0.18, y], [x + s * 0.3, y + s * 0.16], [x - s * 0.3, y + s * 0.16]]);
  g.beginPath(); g.moveTo(x, y + s * 0.1); g.arc(x, y + s * 0.1, s * 0.62, Math.PI * 0.12, Math.PI * 0.88); g.closePath(); g.fill();
  g.strokeStyle = ink(P2.shade(c, -0.22), 'print'); g.lineWidth = s * 0.05;
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.18 + 0.64 * i / 6); g.beginPath(); g.moveTo(x, y + s * 0.12); g.lineTo(x + Math.cos(a) * s * 0.58, y + s * 0.1 + Math.sin(a) * s * 0.58); g.stroke(); }
};
const starfish = (g, ink, x, y, s, c, rot = 0) => {
  const pts = []; for (let i = 0; i < 10; i++) { const a = rot + Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.42 : s; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  g.fillStyle = ink(c); D.poly(g, pts);
  g.fillStyle = ink(P2.shade(c, 0.35), 'print'); for (let i = 0; i < 5; i++) { const a = rot + Math.PI / 2 + i * Math.PI * 0.4; D.ell(g, x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5, s * 0.07, s * 0.07); }
};
const ring = (g, ink, x, y, r, c, w = 0.05) => { g.fillStyle = ink(c, 'print'); D.ell(g, x, y, r, r); g.fillStyle = ink('#f7efe2', 'print'); D.ell(g, x, y, r - w, r - w); };

// ---- the couple: chibi paper figures drawn from their wedding photo -------------------------------------------------
// 嘉豪: short black hair swept up into a textured quiff, short sides, thin round metal glasses, a stud in his left ear,
//       a big open smile; at the wedding an oversized charcoal double-breasted blazer over a white tee, a thin silver
//       chain, wide-leg charcoal trousers, black loafers, the red marriage-certificate folder in one hand.
// Joey: dark-brown hair in a low side bun with wispy air bangs and face-framing strands, dangling white flower
//       earrings, a sweet smile; at the wedding an off-shoulder ruffled white gown, fitted with a side slit, a short
//       veil from the bun, white Mary Jane heels, a white-and-lavender bouquet.
// o: she, top, bottom, skirt, stripe, dress ('gown'|'hanfu'|'blazer'), sash, blind, kneel, wave, reach (-1|1: the arm
//    on that side reaches out to hold hands), hold ('tea'|'flowers'|'phone'|'ring'|'case'|'folder'|'bouquet')
const HAIR_HE = '#1c1818', HAIR_SHE = '#3a2622', METAL = '#b8a074';
function figure(o = {}) {
  const she = !!o.she, hair = she ? HAIR_SHE : HAIR_HE, top = o.top || (she ? '#f2d6cf' : '#3c4a6a'), bottom = o.bottom || (she ? '#e9e1d4' : '#2e3446');
  const k = o.kneel ? 0.62 : 0, ty = 1.18 - k, hy0 = 2.86 - k, ey = hy0 - 0.06;
  const gown = o.dress === 'gown', blazer = o.dress === 'blazer', hanfu = o.dress === 'hanfu';
  const out = piece((g, ink) => {
    // ---- behind the body: her veil and bun
    if (she && gown) { g.fillStyle = ink('#f4efe8'); D.poly(g, [[-0.62, hy0 - 0.2], [-0.38, hy0 - 0.38], [-0.7, 0.35], [-1.15, 0.05], [-1.2, 0.5]]); g.fillStyle = ink('#e6e0da', 'print'); D.poly(g, [[-0.6, hy0 - 0.35], [-0.55, hy0 - 0.4], [-0.95, 0.4], [-1.05, 0.35]]); }
    if (she) { g.fillStyle = ink(hair); D.ell(g, -0.5, hy0 - 0.3, 0.27, 0.25); g.fillStyle = ink(P2.shade(hair, 0.22), 'print'); D.ell(g, -0.55, hy0 - 0.26, 0.14, 0.08, 0.5); D.ell(g, -0.45, hy0 - 0.38, 0.12, 0.06, -0.4); }
    // ---- legs, trousers, skirts
    if (gown) {
      g.fillStyle = ink('#fbf7f0'); D.poly(g, [[-0.36, 1.5], [0.36, 1.5], [0.4, 0.62], [0.82, 0], [-0.82, 0], [-0.4, 0.62]]);
      g.fillStyle = ink(C.skin, 'print'); D.poly(g, [[-0.34, 0.06], [-0.1, 0.06], [-0.2, 0.9]]);              // the slit
      g.fillStyle = ink('#ece6de', 'print'); D.poly(g, [[0.1, 1.4], [0.18, 1.4], [0.5, 0.06], [0.36, 0.06]]); D.poly(g, [[-0.82, 0], [0.82, 0], [0.76, 0.1], [-0.76, 0.1]]);
      g.fillStyle = ink('#fbf7f0'); D.ell(g, -0.22, 0.05, 0.18, 0.08); g.fillStyle = ink('#d8d0c8', 'print'); D.rect(g, -0.3, 0.09, 0.16, 0.03);   // Mary Jane heel
    } else if (hanfu) {
      g.fillStyle = ink(top); D.poly(g, [[-0.72, 0], [0.72, 0], [0.46, 1.7], [-0.46, 1.7]]);
      g.fillStyle = ink(P2.shade(top, 0.35), 'print'); D.poly(g, [[-0.72, 0], [0.72, 0], [0.68, 0.18], [-0.68, 0.18]]);
    } else if (blazer) {
      g.fillStyle = ink(bottom); D.poly(g, [[-0.46, 1.25], [0.46, 1.25], [0.5, 0.12], [0.05, 0.12], [0, 0.95], [-0.05, 0.12], [-0.5, 0.12]]);
      g.fillStyle = ink(P2.shade(bottom, 0.12), 'print'); D.rect(g, -0.3, 0.14, 0.03, 1.0); D.rect(g, 0.27, 0.14, 0.03, 1.0);
      g.fillStyle = ink('#141212'); D.ell(g, -0.3, 0.09, 0.24, 0.11); D.ell(g, 0.3, 0.09, 0.24, 0.11); g.fillStyle = ink('#4a4646', 'print'); D.ell(g, -0.36, 0.13, 0.08, 0.03); D.ell(g, 0.24, 0.13, 0.08, 0.03);
    } else {
      for (const sx of [-1, 1]) {
        if (o.kneel && sx > 0) { g.fillStyle = ink(bottom); D.rect(g, 0.04, 0.12, 0.34, 0.6, 0.1); g.fillStyle = ink('#1e1a1a'); D.ell(g, 0.22, 0.1, 0.2, 0.1); continue; }
        g.fillStyle = ink(bottom); D.rect(g, sx * 0.21 - 0.15, 0.12, 0.3, 1.2 - k, 0.08);
        g.fillStyle = ink(she ? '#f3ece2' : '#1e1a1a'); D.ell(g, sx * 0.22, 0.1, 0.2, 0.11);
      }
      if (she) { g.fillStyle = ink(o.skirt || '#e7c7c4'); D.poly(g, [[-0.62, 0.72], [0.62, 0.72], [0.4, 1.42], [-0.4, 1.42]]); }
    }
    // ---- torso
    if (gown) {
      g.fillStyle = ink(C.skin); D.rect(g, -0.4, ty + 0.75, 0.8, 0.42, 0.2);                              // bare shoulders
      g.fillStyle = ink('#fbf7f0'); D.rect(g, -0.36, ty + 0.15, 0.72, 0.8, 0.12);                          // fitted bodice
      g.fillStyle = ink('#fdfaf4'); D.rect(g, -0.66, ty + 0.72, 1.32, 0.3, 0.14);                          // the off-shoulder ruffle
      g.fillStyle = ink('#e8e2da', 'print'); for (let i = 0; i < 7; i++) D.ell(g, -0.56 + i * 0.187, ty + 0.73, 0.1, 0.05);
    } else if (blazer) {
      g.fillStyle = ink('#f8f5ef'); D.rect(g, -0.3, ty + 0.2, 0.6, 0.95, 0.1);                              // the white tee
      g.fillStyle = ink('#2e3036'); D.poly(g, [[-0.6, ty + 1.14], [-0.2, ty + 1.16], [0.04, ty + 0.42], [0.08, ty - 0.3], [-0.66, ty - 0.3]]);
      g.fillStyle = ink('#33353c'); D.poly(g, [[0.6, ty + 1.14], [0.2, ty + 1.16], [-0.08, ty + 0.42], [-0.02, ty - 0.3], [0.66, ty - 0.3]]);
      g.fillStyle = ink('#24262b', 'print'); D.poly(g, [[-0.2, ty + 1.16], [-0.34, ty + 0.9], [-0.06, ty + 0.62]]); D.poly(g, [[0.2, ty + 1.16], [0.34, ty + 0.9], [0.06, ty + 0.62]]);
      g.fillStyle = ink('#18181c', 'print'); for (const [x, y] of [[-0.14, 0.2], [0.14, 0.2], [-0.14, -0.05], [0.14, -0.05]]) D.ell(g, x, ty + y, 0.035, 0.035);
      g.fillStyle = ink('#cfd2d6', 'print'); D.poly(g, [[-0.16, ty + 1.12], [-0.12, ty + 1.12], [0.0, ty + 0.78], [0.12, ty + 1.12], [0.16, ty + 1.12], [0.0, ty + 0.72]]);   // silver chain
    } else {
      g.fillStyle = ink(top); D.rect(g, -0.42, ty, 0.84, 1.12, 0.26);
      if (!she && !hanfu) { g.fillStyle = ink('#cfd2d6', 'print'); D.poly(g, [[-0.15, ty + 1.08], [-0.11, ty + 1.08], [0, ty + 0.8], [0.11, ty + 1.08], [0.15, ty + 1.08], [0, ty + 0.74]]); }
    }
    if (hanfu) { g.fillStyle = ink(P2.shade(top, 0.4), 'print'); D.poly(g, [[-0.3, ty + 1.1], [0.05, ty + 1.1], [0.3, ty + 0.25], [0.12, ty + 0.25]]); g.fillStyle = ink(o.sash || C.gold, 'print'); D.rect(g, -0.44, ty + 0.3, 0.88, 0.16); }
    if (o.stripe) { g.fillStyle = ink(o.stripe, 'print'); for (let i = 0; i < 3; i++) D.rect(g, -0.42, ty + 0.2 + i * 0.3, 0.84, 0.12); }
    // ---- arms
    const armC = gown ? C.skin : blazer ? '#2e3036' : top, aw = blazer ? 0.3 : 0.24;
    for (const sx of [-1, 1]) {
      if (hanfu) { g.fillStyle = ink(P2.shade(top, -0.06)); D.poly(g, [[sx * 0.4, ty + 1.05], [sx * 0.62, ty + 1.05], [sx * 0.95, ty + 0.15], [sx * 0.52, ty + 0.1]]); continue; }
      const sh = blazer ? 0.62 : 0.55;
      g.fillStyle = ink(armC);
      if (o.reach === sx) {                                                                                   // reaching out to hold hands
        D.poly(g, [[sx * (sh - 0.12), ty + 1.0], [sx * (sh + 0.12), ty + 1.0], [sx * 1.06, ty + 0.22], [sx * 0.86, ty + 0.14]]);
        if (gown) { g.fillStyle = ink('#fdfaf4'); D.ell(g, sx * 0.6, ty + 0.86, 0.17, 0.14); }
        g.fillStyle = ink(C.skin); D.ell(g, sx * 1.0, ty + 0.15, 0.14, 0.13); continue;
      }
      if (o.wave && sx < 0) { D.rect(g, sx * 0.62 - 0.12, ty + 0.8, 0.24, 0.85, 0.11); g.fillStyle = ink(C.skin); D.ell(g, sx * 0.62, ty + 1.7, 0.13, 0.13); continue; }
      D.rect(g, sx * sh - aw / 2, ty + 0.1, aw, 0.98, 0.11);
      if (gown) { g.fillStyle = ink('#fdfaf4'); D.ell(g, sx * 0.58, ty + 0.86, 0.17, 0.14); }
      g.fillStyle = ink(C.skin); D.ell(g, sx * sh, ty + 0.1, 0.13, 0.13);
    }
    // ---- held things (part of the cut, overlapping the hands)
    const hy = ty + 0.18;
    if (o.hold === 'tea') { g.fillStyle = ink('#f3e6d4'); D.poly(g, [[0.42, hy - 0.3], [0.82, hy - 0.3], [0.88, hy + 0.32], [0.36, hy + 0.32]]); g.fillStyle = ink('#c89a6a', 'print'); D.rect(g, 0.4, hy - 0.26, 0.45, 0.32); g.fillStyle = ink('#3a2420', 'print'); for (const [a, b] of [[0.5, -0.2], [0.66, -0.16], [0.58, -0.08], [0.74, -0.22]]) D.ell(g, a, hy + b, 0.04, 0.04); g.fillStyle = ink(C.rose); D.rect(g, 0.6, hy + 0.3, 0.06, 0.4); }
    if (o.hold === 'phone') { g.fillStyle = ink('#2e2e3a'); D.rect(g, 0.36, hy - 0.1, 0.3, 0.5, 0.05); g.fillStyle = ink('#9fd0e8', 'print'); D.rect(g, 0.39, hy - 0.04, 0.24, 0.38, 0.03); }
    if (o.hold === 'ring') { g.fillStyle = ink(C.roseDeep); D.rect(g, 0.32, hy + 0.05, 0.42, 0.28, 0.05); g.fillStyle = ink(C.gold); D.ell(g, 0.53, hy + 0.48, 0.12, 0.12); g.fillStyle = ink('#bfe6f2', 'print'); D.ell(g, 0.53, hy + 0.6, 0.07, 0.07); }
    if (o.hold === 'case') { g.fillStyle = ink(C.teal); D.rect(g, 0.56, 0.05, 0.66, 1.15, 0.1); g.fillStyle = ink('#2c4a4a'); D.rect(g, 0.5, 1.1, 0.3, 0.3, 0.05); g.fillStyle = ink(C.gold, 'print'); D.rect(g, 0.6, 0.45, 0.62, 0.08); }
    if (o.hold === 'folder') { g.fillStyle = ink('#c8202a'); D.poly(g, [[0.5, ty - 0.35], [0.92, ty - 0.22], [0.86, ty + 0.72], [0.44, ty + 0.6]]); g.fillStyle = ink(C.gold, 'print'); D.ell(g, 0.68, ty + 0.2, 0.08, 0.08); g.fillStyle = ink('#a01820', 'print'); D.poly(g, [[0.5, ty - 0.35], [0.56, ty - 0.33], [0.5, ty + 0.62], [0.44, ty + 0.6]]); g.fillStyle = ink(C.skin); D.ell(g, 0.62, ty + 0.1, 0.13, 0.13); }
    if (o.hold === 'flowers') {
      const hy = ty - 0.25;
      g.fillStyle = ink(C.sageDeep); D.poly(g, [[0.3, hy - 0.2], [0.5, hy - 0.2], [0.78, hy + 0.7], [0.1, hy + 0.7]]);
      const fl = [[0.24, hy + 0.8, C.rose], [0.5, hy + 0.92, '#f3c9c2'], [0.74, hy + 0.78, C.roseDeep], [0.38, hy + 1.08, '#f6ead8'], [0.64, hy + 1.06, C.rose]];
      for (const [x, y, c] of fl) { g.fillStyle = ink(c); D.ell(g, x, y, 0.17, 0.16); }
      g.fillStyle = ink('#f6ead8', 'print'); D.poly(g, [[0.2, hy + 0.1], [0.6, hy + 0.1], [0.5, hy + 0.35], [0.3, hy + 0.35]]);
    }
    if (o.hold === 'bouquet') {                                                                              // white callas + lavender, held low on the left
      const bx = -0.62, by = ty - 0.05;
      g.fillStyle = ink('#6f8a5a'); D.poly(g, [[bx - 0.06, by - 0.5], [bx + 0.06, by - 0.5], [bx + 0.3, by + 0.25], [bx - 0.3, by + 0.25]]);
      g.fillStyle = ink('#a99bd0'); D.ell(g, bx - 0.28, by + 0.38, 0.14, 0.2, 0.4); D.ell(g, bx - 0.36, by + 0.15, 0.1, 0.14, 0.6);
      for (const [x, y] of [[0.02, 0.42], [0.22, 0.3], [-0.12, 0.58], [0.16, 0.6]]) { g.fillStyle = ink('#fdfbf6'); D.ell(g, bx + x, by + y, 0.15, 0.13); g.fillStyle = ink('#f0e6b0', 'print'); D.ell(g, bx + x, by + y, 0.04, 0.04); }
      g.fillStyle = ink('#8a7ab8', 'print'); for (const [x, y] of [[-0.3, 0.42], [-0.26, 0.3], [-0.36, 0.18]]) D.ell(g, bx + x, by + y, 0.04, 0.05);
      g.fillStyle = ink(C.skin); D.ell(g, bx, by - 0.08, 0.13, 0.13);
    }
    // ---- head, ears, hair
    if (!she) { g.fillStyle = ink(C.skin); D.ell(g, -0.6, ey + 0.02, 0.1, 0.15); D.ell(g, 0.6, ey + 0.02, 0.1, 0.15); }
    g.fillStyle = ink(C.skin); D.ell(g, 0, hy0, 0.6, 0.58);
    if (she) {
      g.fillStyle = ink(hair); D.ell(g, 0, hy0 + 0.28, 0.64, 0.38);
      // wispy air bangs: a scalloped fringe of thin strands
      D.poly(g, [[-0.5, hy0 + 0.34], [0.5, hy0 + 0.34], [0.46, hy0 + 0.12], [0.36, hy0 + 0.22], [0.27, hy0 + 0.08], [0.17, hy0 + 0.2], [0.07, hy0 + 0.06], [-0.04, hy0 + 0.2], [-0.14, hy0 + 0.06], [-0.24, hy0 + 0.2], [-0.34, hy0 + 0.08], [-0.44, hy0 + 0.2]]);
      D.poly(g, [[-0.64, hy0 + 0.3], [-0.5, hy0 + 0.3], [-0.5, hy0 - 0.36], [-0.6, hy0 - 0.3]]); D.poly(g, [[0.64, hy0 + 0.3], [0.5, hy0 + 0.3], [0.5, hy0 - 0.36], [0.6, hy0 - 0.3]]);   // face-framing strands
      g.fillStyle = ink(P2.shade(hair, 0.25), 'print'); D.ell(g, -0.2, hy0 + 0.5, 0.22, 0.05, 0.2); D.ell(g, 0.26, hy0 + 0.46, 0.16, 0.04, -0.3);
      // dangling flower earrings (big and white at the wedding)
      const big = gown ? 1 : 0.6;
      for (const sx of [-1, 1]) { g.fillStyle = ink('#f6efe4'); D.rect(g, sx * 0.62 - 0.015, hy0 - 0.42, 0.03, 0.12 + 0.12 * big); const fy = hy0 - 0.5 - 0.14 * big;
        for (let q = 0; q < 5; q++) { const a = q / 5 * Math.PI * 2; D.ell(g, sx * 0.62 + Math.cos(a) * 0.08 * big, fy + Math.sin(a) * 0.08 * big, 0.07 * big, 0.07 * big); }
        g.fillStyle = ink('#e8d6a0', 'print'); D.ell(g, sx * 0.62, fy, 0.035 * big, 0.035 * big); }
    } else {
      g.fillStyle = ink(hair); D.ell(g, 0, hy0 + 0.3, 0.62, 0.32);
      D.poly(g, [[-0.62, hy0 + 0.22], [-0.58, hy0 + 0.6], [-0.36, hy0 + 0.82], [-0.06, hy0 + 0.94], [0.24, hy0 + 1.0], [0.48, hy0 + 0.88], [0.62, hy0 + 0.62], [0.62, hy0 + 0.22], [0.4, hy0 + 0.42], [0.1, hy0 + 0.36], [-0.3, hy0 + 0.4]]);
      g.fillStyle = ink('#3a3434', 'print'); for (const [x, y, a] of [[-0.3, 0.7, 0.5], [0.0, 0.8, 0.3], [0.28, 0.82, -0.2], [0.44, 0.66, -0.6]]) D.ell(g, x, hy0 + y, 0.16, 0.035, a);
      g.fillStyle = ink('#d8dadc', 'print'); D.ell(g, 0.6, ey - 0.08, 0.035, 0.035);                          // the ear stud
      if (hanfu) { g.fillStyle = ink(hair); D.ell(g, 0, hy0 + 0.92, 0.17, 0.14); }
    }
    // ---- face (printed)
    if (o.blind) { g.fillStyle = ink('#24161a', 'print'); D.rect(g, -0.6, ey - 0.12, 1.2, 0.26, 0.04); }
    else if (she) {
      for (const sx of [-1, 1]) { g.fillStyle = ink('#2a1810', 'print'); D.ell(g, sx * 0.21, ey - 0.02, 0.085, 0.07); g.fillStyle = ink(C.skin, 'print'); D.ell(g, sx * 0.21, ey - 0.07, 0.1, 0.06);   // smiling crescent eyes
        g.fillStyle = ink('#2a1810', 'print'); D.rect(g, sx * 0.21 + sx * 0.06, ey + 0.02, 0.06, 0.02); }
    } else {
      for (const sx of [-1, 1]) { g.fillStyle = ink('#2a1810', 'print'); D.ell(g, sx * 0.23, ey - 0.01, 0.07, 0.06); g.fillStyle = ink(C.skin, 'print'); D.ell(g, sx * 0.23, ey - 0.055, 0.085, 0.05); }
      ring(g, ink, -0.23, ey, 0.19, METAL, 0.028); ring(g, ink, 0.23, ey, 0.19, METAL, 0.028);
      g.fillStyle = ink(C.skin, 'print'); for (const sx of [-1, 1]) D.ell(g, sx * 0.23, ey, 0.162, 0.162);
      for (const sx of [-1, 1]) { g.fillStyle = ink('#2a1810', 'print'); D.ell(g, sx * 0.23, ey - 0.01, 0.07, 0.06); g.fillStyle = ink(C.skin, 'print'); D.ell(g, sx * 0.23, ey - 0.055, 0.085, 0.05); }
      g.fillStyle = ink(METAL, 'print'); D.rect(g, -0.05, ey + 0.03, 0.1, 0.025); D.rect(g, -0.6, ey + 0.05, 0.2, 0.025); D.rect(g, 0.4, ey + 0.05, 0.2, 0.025);
    }
    g.fillStyle = ink('#f2a6a0', 'print'); D.ell(g, -0.36, ey - 0.2, 0.1, 0.06); D.ell(g, 0.36, ey - 0.2, 0.1, 0.06);
    // a big open smile: a dark crescent with a white top row
    g.fillStyle = ink('#8a2a2a', 'print'); D.ell(g, 0, ey - 0.3, she ? 0.13 : 0.16, 0.09); g.fillStyle = ink(C.skin, 'print'); D.ell(g, 0, ey - 0.25, she ? 0.15 : 0.18, 0.05);
    g.fillStyle = ink('#fbf6ee', 'print'); D.rect(g, she ? -0.1 : -0.12, ey - 0.3, she ? 0.2 : 0.24, 0.03);
  }, 2.7, 4.1, null, { name: she ? 'joey' : 'jiahao' });
  out.fig = true; return out;
}
const JIAHAO = {};

// ---- props: each a drawn, layered piece designed for these chapters ----------------------------------------------
const PR = {
  sign: (str, { w = 4.2, h = 1.3, post = 1.6, bg = C.cream, fg = C.roseDeep, size = 0.62, border = C.rose } = {}) => piece((g, ink) => {
    g.fillStyle = ink(C.wood); D.rect(g, -w * 0.36, 0, 0.18, post + 0.2); D.rect(g, w * 0.36 - 0.18, 0, 0.18, post + 0.2);
    g.fillStyle = ink(border); D.rect(g, -w / 2, post, w, h, 0.16);
    g.fillStyle = ink(bg); D.rect(g, -w / 2 + 0.14, post + 0.14, w - 0.28, h - 0.28, 0.1);
  }, w + 0.2, post + h + 0.1, (P) => text(P, str, 0, post + h / 2, size, fg)),
  bubble: (str, { w = 2.6, h = 1.2, stem = 2.2, c = C.white, fg = C.roseDeep, size = 0.46, heart = false } = {}) => (w = Math.max(w, [...str].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? 1 : 0.55), 0) * size * 1.02 + (heart ? 1.0 : 0.6)), piece((g, ink) => {
    g.fillStyle = ink('#8a6a52'); D.rect(g, -0.05, 0, 0.1, stem + 0.2);
    g.fillStyle = ink(c); D.rect(g, -w / 2, stem, w, h, h * 0.45); D.poly(g, [[-0.25, stem + 0.05], [0.2, stem + 0.05], [-0.1, stem - 0.35]]);
    if (heart) { g.fillStyle = ink(C.rose, 'print'); heartPath(g, -w / 2 + 0.36, stem + h / 2, 0.17); }
  }, w + 0.1, stem + h + 0.1, (P) => text(P, str, heart ? 0.24 : 0, stem + h / 2, size, fg))),
  heartStick: (c = C.rose, s = 0.5, stem = 2) => piece((g, ink) => {
    g.fillStyle = ink('#7a5a44'); D.rect(g, -0.05, 0, 0.1, stem + 0.2);
    g.fillStyle = ink(c); heartPath(g, 0, stem + s * 0.6, s);
    g.fillStyle = ink(P2.shade(c, 0.3)); heartPath(g, -s * 0.22, stem + s * 0.75, s * 0.32);
  }, s * 3.4, stem + s * 1.8),
  star: (stem) => piece((g, ink) => {
    g.fillStyle = ink('#6a5a6a'); D.rect(g, -0.05, 0, 0.1, stem + 0.55);
    g.fillStyle = ink('#f3d27a'); D.poly(g, Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.22 : 0.52; return [Math.cos(a) * r, stem + 0.5 + Math.sin(a) * r]; }));
    g.fillStyle = ink('#fff2c2', 'print'); D.ell(g, -0.06, stem + 0.56, 0.12, 0.12);
  }, 1.2, stem + 1.1),
  moon: () => piece((g, ink) => {
    g.fillStyle = ink('#6a5a6a'); D.rect(g, -0.05, 0, 0.1, 5);
    g.fillStyle = ink('#f6e2a4'); D.ell(g, 0, 5.4, 1.1, 1.1);
    g.fillStyle = ink('#ead08a', 'print'); D.ell(g, -0.3, 5.6, 0.2, 0.2); D.ell(g, 0.35, 5.1, 0.26, 0.26); D.ell(g, 0.1, 5.85, 0.12, 0.12);
  }, 2.4, 6.6),
  skyline: (cols, n, h, seed, lit = true) => piece((g, ink) => {
    const r = P2.rng(seed); const ws = Array.from({ length: n }, () => 0.9 + r() * 0.7); let x = -ws.reduce((a, b) => a + b, 0) / 2;
    for (let i = 0; i < n; i++) { const w = ws[i], bh = h * (0.5 + r() * 0.5); g.fillStyle = ink(cols[i % cols.length]); D.rect(g, x, 0, w + 0.06, bh, 0.04);
      if (lit) { g.fillStyle = ink('#ffd88a', 'print'); for (let yy = 0.5; yy < bh - 0.4; yy += 0.55) for (let xx = x + 0.2; xx < x + w - 0.2; xx += 0.36) if (r() < 0.55) D.rect(g, xx, yy, 0.16, 0.24); }
      x += w; }
  }, n * 1.6 + 0.6, h + 0.2),
  balloons: (cols) => piece((g, ink) => {
    g.fillStyle = ink('#8a6a52'); D.rect(g, -0.05, 0, 0.1, 3.9);
    g.fillStyle = ink(C.thread); D.poly(g, [[-0.3, 3.7], [0.3, 3.7], [0, 4.0]]);
    [[0.62, 4.5], [-0.62, 4.6], [0.0, 5.15]].forEach(([x, y], i) => { g.fillStyle = ink(cols[i % cols.length]); D.ell(g, x, y, 0.62, 0.74); g.fillStyle = ink('#fff4e4', 'print'); D.ell(g, x - 0.2, y + 0.25, 0.12, 0.18); });
  }, 2.8, 6.0),
  tableRound: () => piece((g, ink) => {
    g.fillStyle = ink('#7a4a2e'); D.rect(g, -0.18, 0, 0.36, 1.4); D.rect(g, -0.9, 0, 1.8, 0.16, 0.06);
    g.fillStyle = ink('#2f5a52'); D.rect(g, -2.4, 1.2, 4.8, 0.7, 0.3);
    g.fillStyle = ink(C.gold, 'print'); D.rect(g, -2.4, 1.3, 4.8, 0.08);
    const cards = [[-1.6, '#f6ecd8'], [-0.9, '#e7c0b8'], [-0.2, '#f6ecd8'], [0.5, '#e7c0b8'], [1.2, '#f6ecd8'], [1.9, '#e7c0b8']];
    for (const [x, c] of cards) { g.fillStyle = ink(c); D.rect(g, x - 0.22, 1.82, 0.44, 0.6, 0.06); g.fillStyle = ink(C.roseDeep, 'print'); D.ell(g, x, 2.12, 0.08, 0.1); }
  }, 5, 2.5),
  wolfCard: () => piece((g, ink) => {
    g.fillStyle = ink('#f6ecd8'); D.rect(g, -1.5, 0, 3, 4.4, 0.3);
    g.fillStyle = ink('#2e3550'); D.rect(g, -1.3, 0.2, 2.6, 4.0, 0.2);
    g.fillStyle = ink('#f3dc96'); D.ell(g, 0.35, 3.0, 0.75, 0.75);
    g.fillStyle = ink('#5a5f7a'); D.poly(g, [[-1.0, 0.25], [1.05, 0.25], [0.55, 1.5], [0.2, 2.4], [0.02, 2.1], [-0.18, 2.5], [-0.35, 1.9], [-0.8, 1.6]]);
    g.fillStyle = ink('#f0e4c8', 'print'); D.ell(g, -0.05, 1.95, 0.06, 0.05);
  }, 3.1, 4.5, (P) => text(P, '狼人', 0, 0.62, 0.52, '#f6ecd8')),
  witchCard: () => piece((g, ink) => {
    g.fillStyle = ink('#f6ecd8'); D.rect(g, -1.2, 0, 2.4, 3.5, 0.26);
    g.fillStyle = ink('#6a3a5a'); D.rect(g, -1.02, 0.18, 2.04, 3.14, 0.18);
    g.fillStyle = ink('#a8d8b8'); D.poly(g, [[-0.35, 1.0], [0.35, 1.0], [0.48, 1.9], [0.12, 2.3], [0.12, 2.6], [-0.12, 2.6], [-0.12, 2.3], [-0.48, 1.9]]);
    g.fillStyle = ink(C.rose, 'print'); heartPath(g, 0, 1.55, 0.2);
  }, 2.5, 3.6, (P) => text(P, '女巫', 0, 0.55, 0.42, '#f6ecd8')),
  chair: (c) => piece((g, ink) => { g.fillStyle = ink(c); D.rect(g, -0.6, 0, 0.14, 1.0); D.rect(g, 0.46, 0, 0.14, 1.0); D.rect(g, -0.7, 0.9, 1.4, 0.2, 0.05); D.rect(g, -0.6, 1.0, 1.2, 1.1, 0.25); g.fillStyle = ink(P2.shade(c, 0.25), 'print'); D.rect(g, -0.45, 1.25, 0.9, 0.12); }, 1.5, 2.2),
  number: (n, c) => piece((g, ink) => { g.fillStyle = ink('#8a6a52'); D.rect(g, -0.05, 0, 0.1, 1.2); g.fillStyle = ink(c); D.rect(g, -0.45, 1.1, 0.9, 0.9, 0.2); }, 1, 2.1, (P) => text(P, String(n), 0, 1.55, 0.6, '#fff6ea')),
  desk: (screen = '#7fc0e0', light = '#ffd88a') => piece((g, ink) => {
    g.fillStyle = ink('#6a4a36'); D.rect(g, -1.9, 0, 0.18, 1.5); D.rect(g, 1.72, 0, 0.18, 1.5); D.rect(g, -2.1, 1.4, 4.2, 0.22, 0.06);
    g.fillStyle = ink('#2a2a36'); D.rect(g, -1.2, 1.62, 2.0, 1.35, 0.1); D.rect(g, -0.32, 1.6, 0.24, 0.3);
    g.fillStyle = ink(screen, 'print'); D.rect(g, -1.08, 1.74, 1.76, 1.1, 0.06);
    g.fillStyle = ink('#e05a7a', 'print'); D.rect(g, -0.9, 1.92, 0.5, 0.22); g.fillStyle = ink(light, 'print'); D.rect(g, -0.2, 2.4, 0.7, 0.18);
    g.fillStyle = ink('#3a3a4a'); D.rect(g, 1.1, 1.62, 0.55, 1.15, 0.08); g.fillStyle = ink('#c86ae0', 'print'); D.rect(g, 1.15, 1.7, 0.08, 1.0); D.rect(g, 1.52, 1.7, 0.08, 1.0);
  }, 4.3, 3.1),
  milkTea: (c = '#d8a878') => piece((g, ink) => {
    g.fillStyle = ink('#f8f0e2'); D.poly(g, [[-0.7, 0], [0.7, 0], [0.88, 2.2], [-0.88, 2.2]]);
    g.fillStyle = ink(c, 'print'); D.poly(g, [[-0.66, 0.1], [0.66, 0.1], [0.8, 1.7], [-0.8, 1.7]]);
    g.fillStyle = ink('#3a2420', 'print'); const r = P2.rng(5); for (let i = 0; i < 9; i++) D.ell(g, -0.5 + r() * 1.0, 0.25 + r() * 0.5, 0.11, 0.11);
    g.fillStyle = ink('#efe2cc'); D.rect(g, -0.96, 2.15, 1.92, 0.22, 0.08);
    g.fillStyle = ink(C.rose); D.rect(g, 0.15, 2.3, 0.16, 1.0);
    g.fillStyle = ink(C.roseDeep, 'print'); heartPath(g, 0, 1.15, 0.24);
  }, 2.1, 3.4),
  bouquet: () => piece((g, ink) => {
    g.fillStyle = ink('#f3e6d0'); D.poly(g, [[-0.5, 0], [0.5, 0], [1.4, 2.4], [-1.4, 2.4]]);
    g.fillStyle = ink('#e8c8c0', 'print'); D.poly(g, [[-0.2, 0.2], [0.2, 0.2], [0.7, 2.2], [-0.7, 2.2]]);
    const fl = [[-1, 2.6, C.rose], [-0.3, 2.9, '#f6e6d8'], [0.45, 2.8, C.roseDeep], [1.05, 2.5, '#f3c2bb'], [-0.65, 3.35, '#f3c2bb'], [0.15, 3.45, C.rose], [0.85, 3.25, '#f6e6d8']];
    g.fillStyle = ink(C.sage); for (const [x, y] of fl) D.ell(g, x * 1.15, y - 0.2, 0.32, 0.18, x);
    for (const [x, y, c] of fl) { g.fillStyle = ink(c); D.ell(g, x, y, 0.42, 0.4); g.fillStyle = ink(P2.shade(c, -0.22), 'print'); D.ell(g, x, y, 0.18, 0.17); }
    g.fillStyle = ink(C.thread); D.poly(g, [[-0.4, 0.6], [0.4, 0.6], [0.6, 0.95], [-0.6, 0.95]]);
  }, 3.4, 4.0),
  plane: () => piece((g, ink) => {
    g.fillStyle = ink('#7a6a5a'); D.rect(g, -0.06, 0, 0.12, 4.6);
    g.fillStyle = ink('#f6f2ea'); D.rect(g, -2.0, 4.4, 4.0, 0.8, 0.4); D.poly(g, [[-0.5, 4.7], [0.6, 4.7], [-0.4, 3.6], [-0.9, 3.6]]); D.poly(g, [[1.4, 5.0], [2.0, 5.0], [2.1, 5.9], [1.7, 5.9]]);
    g.fillStyle = ink(C.thread, 'print'); D.rect(g, -2.0, 4.66, 4.0, 0.12); g.fillStyle = ink('#7fa8d0', 'print'); for (let i = 0; i < 6; i++) D.ell(g, -1.3 + i * 0.42, 4.95, 0.1, 0.1);
  }, 4.3, 6.0),
  cloud: (w = 3.2) => piece((g, ink) => {
    g.fillStyle = ink('#8a7a6a'); D.rect(g, -0.05, 0, 0.1, 2.6);
    g.fillStyle = ink('#fbf6ee'); D.rect(g, -w / 2, 2.4, w, 0.7, 0.35); D.ell(g, -w * 0.18, 3.1, w * 0.24, 0.55); D.ell(g, w * 0.14, 3.25, w * 0.28, 0.7);
    g.fillStyle = ink('#e6dcd0', 'print'); D.rect(g, -w / 2 + 0.2, 2.45, w - 0.4, 0.14, 0.06);
  }, w + 0.3, 4.1),
  twinTowers: () => piece((g, ink) => {
    for (const x of [-1.2, 1.2]) {
      g.fillStyle = ink('#b8c0cc'); D.rect(g, x - 0.7, 0, 1.4, 6.5, 0.1);
      for (let k = 0; k < 4; k++) D.rect(g, x - 0.6 + k * 0.08, 6.4 + k * 0.6, 1.2 - k * 0.16, 0.66, 0.08);
      D.poly(g, [[x - 0.12, 8.6], [x + 0.12, 8.6], [x, 10.2]]);
      g.fillStyle = ink('#8e98a8', 'print'); for (let y = 0.4; y < 6.3; y += 0.45) D.rect(g, x - 0.6, y, 1.2, 0.08);
      g.fillStyle = ink('#ffd88a', 'print'); for (let y = 0.6; y < 6; y += 0.9) D.rect(g, x - 0.2, y, 0.4, 0.14);
    }
    g.fillStyle = ink('#9aa4b4'); D.rect(g, -0.5, 3.6, 1.0, 0.5, 0.05); D.rect(g, -0.7, 3.2, 0.2, 0.5); D.rect(g, 0.5, 3.2, 0.2, 0.5);
  }, 4.2, 10.4),
  box: (c = '#c89a62', label = '') => piece((g, ink) => {
    g.fillStyle = ink(c); D.rect(g, -0.75, 0, 1.5, 1.2, 0.05);
    g.fillStyle = ink(P2.shade(c, -0.18), 'print'); D.rect(g, -0.75, 1.0, 1.5, 0.12); D.rect(g, -0.1, 0.9, 0.2, 0.3);
  }, 1.6, 1.3, label ? (P) => text(P, label, 0, 0.5, 0.32, '#5a3a24') : null),
  suitcase: (c) => piece((g, ink) => { g.fillStyle = ink(P2.shade(c, -0.3)); D.rect(g, -0.3, 1.5, 0.6, 0.5, 0.1); g.fillStyle = ink(c); D.rect(g, -0.65, 0.1, 1.3, 1.55, 0.18); g.fillStyle = ink('#2a2420'); D.ell(g, -0.42, 0.08, 0.1, 0.1); D.ell(g, 0.42, 0.08, 0.1, 0.1);
    g.fillStyle = ink(P2.shade(c, 0.3), 'print'); D.rect(g, -0.65, 0.8, 1.3, 0.1); g.fillStyle = ink(C.cream, 'print'); D.ell(g, -0.25, 1.2, 0.16, 0.12); g.fillStyle = ink(C.rose, 'print'); heartPath(g, 0.3, 0.45, 0.13); }, 1.4, 2.05),
  cat: (coat, stripe, sit = true) => piece((g, ink) => {
    g.fillStyle = ink(coat); D.rect(g, 0.4, 0.1, 0.18, 1.1, 0.09); D.ell(g, 0, 0.55, 0.62, 0.55); D.ell(g, -0.08, 1.35, 0.5, 0.42);
    D.poly(g, [[-0.5, 1.5], [-0.42, 2.02], [-0.18, 1.7]]); D.poly(g, [[0.34, 1.5], [0.26, 2.02], [0.02, 1.7]]);
    g.fillStyle = ink(stripe, 'print'); for (const y of [0.4, 0.7, 0.95]) D.rect(g, -0.5, y, 1.0, 0.09, 0.04);
    g.fillStyle = ink('#f6ead8', 'print'); D.ell(g, -0.08, 1.22, 0.24, 0.16); D.ell(g, -0.08, 0.4, 0.3, 0.3);
    g.fillStyle = ink('#2a1810', 'print'); D.ell(g, -0.26, 1.42, 0.06, 0.08); D.ell(g, 0.1, 1.42, 0.06, 0.08); g.fillStyle = ink('#e88a8a', 'print'); D.ell(g, -0.08, 1.3, 0.05, 0.04);
  }, 1.4, 2.1),
  noodles: () => piece((g, ink) => {
    g.fillStyle = ink('#f3eadc'); D.poly(g, [[-1.0, 0.75], [1.0, 0.75], [0.6, 0.05], [-0.6, 0.05]]);
    g.fillStyle = ink(C.thread, 'print'); D.rect(g, -0.9, 0.5, 1.8, 0.1);
    g.fillStyle = ink('#f2d27a'); D.ell(g, 0, 0.8, 0.95, 0.24);
    g.fillStyle = ink('#e8b84a', 'print'); for (let i = -3; i <= 3; i++) D.rect(g, i * 0.22 - 0.03, 0.66, 0.06, 0.3);
    g.fillStyle = ink('#f8f2e6'); D.ell(g, 0.4, 0.92, 0.22, 0.14); g.fillStyle = ink(C.gold, 'print'); D.ell(g, 0.4, 0.92, 0.1, 0.07);
    g.fillStyle = ink('#6a4a36'); D.poly(g, [[-0.3, 0.9], [-0.22, 0.9], [-0.9, 2.0], [-0.98, 2.0]]); D.poly(g, [[-0.16, 0.9], [-0.08, 0.9], [-0.66, 2.05], [-0.74, 2.05]]);
  }, 2.1, 2.1),
  sofa: () => piece((g, ink) => {
    g.fillStyle = ink('#c87a6a'); D.rect(g, -2.0, 0.2, 4.0, 1.7, 0.4); g.fillStyle = ink('#d98c7a'); D.rect(g, -2.3, 0.2, 0.7, 1.1, 0.3); D.rect(g, 1.6, 0.2, 0.7, 1.1, 0.3);
    g.fillStyle = ink('#e8a090'); D.rect(g, -1.5, 0.5, 1.45, 0.6, 0.2); D.rect(g, 0.05, 0.5, 1.45, 0.6, 0.2);
    g.fillStyle = ink(C.gold); D.ell(g, -1.3, 1.45, 0.32, 0.28); g.fillStyle = ink(C.teal); D.ell(g, 1.3, 1.45, 0.32, 0.28);
    g.fillStyle = ink('#5a3a2a'); D.rect(g, -1.8, 0, 0.16, 0.25); D.rect(g, 1.64, 0, 0.16, 0.25);
  }, 4.7, 2.0),
  plant: () => piece((g, ink) => {
    g.fillStyle = ink('#c8784a'); D.poly(g, [[-0.4, 0], [0.4, 0], [0.5, 0.7], [-0.5, 0.7]]);
    g.fillStyle = ink(C.sageDeep); for (const [a, l] of [[-0.6, 1.6], [-0.2, 2.0], [0.25, 1.8], [0.65, 1.4]]) P2.fillLeaf(g, 0, 0.65, l, Math.PI / 2 + a, 0.32);
    g.fillStyle = ink(C.sage, 'print'); for (const [a, l] of [[-0.6, 1.2], [0.25, 1.3]]) P2.fillLeaf(g, 0, 0.7, l, Math.PI / 2 + a, 0.12);
  }, 2.6, 2.7),
  paifang: () => piece((g, ink) => {
    for (const x of [-2.6, -0.9, 0.9, 2.6]) { g.fillStyle = ink('#b83a2e'); D.rect(g, x - 0.2, 0, 0.4, x * x > 3 ? 3.6 : 4.4); g.fillStyle = ink('#3a2420'); D.rect(g, x - 0.28, 0, 0.56, 0.3, 0.04); }
    g.fillStyle = ink('#b83a2e'); D.rect(g, -3.0, 3.3, 6.0, 0.45); D.rect(g, -1.2, 4.1, 2.4, 0.5);
    g.fillStyle = ink('#3a5a52'); D.poly(g, [[-3.6, 3.7], [3.6, 3.7], [3.0, 4.15], [-3.0, 4.15]]); D.poly(g, [[-1.8, 4.55], [1.8, 4.55], [1.3, 5.2], [-1.3, 5.2]]);
    g.fillStyle = ink(C.gold, 'print'); D.rect(g, -3.0, 3.45, 6.0, 0.1); D.rect(g, -0.7, 4.18, 1.4, 0.34);
    g.fillStyle = ink('#2a4a42', 'print'); for (let x = -3.2; x < 3.2; x += 0.3) D.rect(g, x, 3.75, 0.1, 0.36);
  }, 7.4, 5.3),
  lanternPost: () => piece((g, ink) => {
    g.fillStyle = ink('#5a3a2a'); D.rect(g, -0.08, 0, 0.16, 3.4); D.rect(g, -0.08, 3.25, 1.0, 0.14);
    g.fillStyle = ink('#d8392e'); D.ell(g, 0.8, 2.75, 0.44, 0.52); g.fillStyle = ink(C.gold); D.rect(g, 0.62, 3.18, 0.36, 0.12); D.rect(g, 0.62, 2.2, 0.36, 0.12); D.rect(g, 0.76, 1.8, 0.08, 0.42);
    g.fillStyle = ink('#f06a4a', 'print'); D.ell(g, 0.8, 2.75, 0.2, 0.46);
  }, 2.9, 3.6),
  scripts: () => piece((g, ink) => {
    const books = [['#6a3a5a', 0], ['#2f5a52', 0.42], ['#b8485a', 0.84], ['#3c4a6a', 1.26]];
    books.forEach(([c, y], i) => { g.fillStyle = ink(c); D.rect(g, -1.0 + i * 0.06, y, 2.0, 0.44, 0.06); g.fillStyle = ink('#f6ecd8', 'print'); D.rect(g, -0.9 + i * 0.06, y + 0.06, 0.1, 0.32); });
    g.fillStyle = ink('#f6ecd8'); D.rect(g, -0.75, 1.7, 1.5, 1.9, 0.08); g.fillStyle = ink('#8a1e1e', 'print'); D.ell(g, 0.35, 2.0, 0.22, 0.22);
  }, 2.7, 3.8, (P) => { text(P, '剧本', 0, 3.1, 0.36, '#3a2420'); text(P, '杀', 0, 2.6, 0.36, '#8a1e1e'); }),
  ghost: () => piece((g, ink) => {
    g.fillStyle = ink('#f2eef0'); D.ell(g, 0, 2.2, 0.85, 0.9); D.poly(g, [[-0.85, 2.2], [0.85, 2.2], [0.95, 0.4], [0.6, 0.65], [0.3, 0.3], [0, 0.6], [-0.3, 0.3], [-0.6, 0.65], [-0.95, 0.4]]);
    g.fillStyle = ink('#24161a', 'print'); D.ell(g, -0.28, 2.3, 0.14, 0.22); D.ell(g, 0.28, 2.3, 0.14, 0.22); D.ell(g, 0, 1.7, 0.16, 0.2);
    g.fillStyle = ink('#c8b8c8', 'print'); D.ell(g, 0.45, 1.1, 0.25, 0.5);
  }, 2.1, 3.2),
  candles: () => piece((g, ink) => {
    g.fillStyle = ink('#b8a080'); D.rect(g, -0.75, 0, 1.5, 0.18, 0.06);
    for (const [x, h] of [[-0.5, 1.0], [0, 1.5], [0.48, 0.8]]) { g.fillStyle = ink('#f3e6cc'); D.rect(g, x - 0.17, 0, 0.34, h, 0.06); g.fillStyle = ink('#ffb24a'); P2.fillLeaf(g, x, h - 0.08, 0.5, Math.PI / 2, 0.45); g.fillStyle = ink('#fff0b0', 'print'); P2.fillLeaf(g, x, h + 0.04, 0.22, Math.PI / 2, 0.4); }
  }, 1.7, 2.0),
  cobweb: () => piece((g, ink) => {
    g.fillStyle = ink('#6a6070'); D.rect(g, -0.75, 0, 1.5, 1.7, 0.1); D.ell(g, 0, 1.7, 0.75, 0.6);
    g.fillStyle = ink('#4a4250', 'print'); D.rect(g, -0.75, 0, 1.5, 0.18);
    g.fillStyle = ink('#5f8a5a'); for (const x of [-0.6, -0.2, 0.3, 0.65]) P2.fillLeaf(g, x, 0, 0.5, Math.PI / 2 + x * 0.6, 0.35);
  }, 1.8, 2.4, (P) => text(P, 'R.I.P', 0, 1.5, 0.34, '#d8d0d8')),
  // the wedding is ocean-themed: shells, pearls, starfish, waves, a lighthouse and a sailboat
  arch: () => piece((g, ink) => {
    for (const sx of [-1, 1]) { g.fillStyle = ink('#f6f2ea'); D.rect(g, sx * 2.6 - 0.25, 0, 0.5, 4.8); g.fillStyle = ink('#bcd8e0', 'print'); for (let y = 0.4; y < 4.6; y += 0.5) D.rect(g, sx * 2.6 - 0.25, y, 0.5, 0.06); }
    const fl = []; for (let i = 0; i <= 22; i++) { const a = Math.PI * i / 22; fl.push([Math.cos(a) * 2.6, 4.6 + Math.sin(a) * 2.2]); }
    for (let i = 0; i < 9; i++) { fl.push([-2.6 + (i % 2) * 0.25 - 0.12, 0.6 + i * 0.5]); fl.push([2.6 - (i % 2) * 0.25 + 0.12, 0.8 + i * 0.5]); }
    g.fillStyle = ink(SEA.deep); for (const [x, y] of fl) D.ell(g, x * 1.05, y + 0.05, 0.42, 0.3, x);
    fl.forEach(([x, y], i) => {
      const c = [SEA.foam, SEA.aqua, SEA.sand, SEA.foam, SEA.mid][i % 5];
      if (i % 3 === 1) { shellPath(g, ink, x, y - 0.3, 0.42, c); return; }
      g.fillStyle = ink(c); D.ell(g, x, y, 0.36, 0.34); g.fillStyle = ink(P2.shade(c, -0.18), 'print'); D.ell(g, x, y, 0.13, 0.12);
    });
    g.fillStyle = ink('#fbf8f2', 'print'); for (let i = 1; i < 22; i += 2) { const a = Math.PI * i / 22; D.ell(g, Math.cos(a) * 2.25, 4.6 + Math.sin(a) * 1.85, 0.08, 0.08); }
    starfish(g, ink, -2.7, 5.6, 0.62, SEA.coral, 0.3); starfish(g, ink, 2.8, 5.4, 0.55, '#f2b05a', -0.4);
    g.fillStyle = ink(SEA.mid); D.rect(g, -2.0, 6.2, 4.0, 1.35, 0.2); g.fillStyle = ink('#fbf5ea'); D.rect(g, -1.86, 6.33, 3.72, 1.09, 0.14);
  }, 7.0, 7.7, (P) => text(P, '新婚快乐', 0, 6.88, 0.78, SEA.ink)),
  cake: () => piece((g, ink) => {
    g.fillStyle = ink('#c8d4d8'); D.rect(g, -1.2, 0, 2.4, 0.18, 0.06);
    [[1.0, 0.18, 0.9, SEA.mid], [0.75, 1.05, 0.8, SEA.aqua], [0.5, 1.82, 0.7, SEA.foam]].forEach(([w, y, h, c]) => {
      g.fillStyle = ink(c); D.rect(g, -w, y, w * 2, h, 0.1);
      g.fillStyle = ink('#fbf8f2', 'print'); for (let x = -w + 0.15; x < w; x += 0.3) D.ell(g, x, y + h - 0.05, 0.13, 0.1);
      g.fillStyle = ink('#ffffff', 'print'); D.ell(g, -w * 0.4, y + h * 0.4, 0.06, 0.06); D.ell(g, w * 0.5, y + h * 0.3, 0.05, 0.05);
    });
    shellPath(g, ink, -0.2, 2.45, 0.42, '#f6dcc8'); starfish(g, ink, 0.32, 2.75, 0.3, SEA.coral, 0.2);
  }, 2.5, 3.2),
  weddingChair: () => piece((g, ink) => { g.fillStyle = ink('#f6f2ea'); D.rect(g, -0.5, 0, 0.12, 1.0); D.rect(g, 0.38, 0, 0.12, 1.0); D.rect(g, -0.6, 0.9, 1.2, 0.16, 0.05); D.rect(g, -0.5, 1.0, 1.0, 1.0, 0.2); g.fillStyle = ink(SEA.aqua); D.ell(g, -0.2, 1.55, 0.22, 0.16, 0.5); D.ell(g, 0.2, 1.55, 0.22, 0.16, -0.5); g.fillStyle = ink(SEA.mid, 'print'); D.ell(g, 0, 1.55, 0.09, 0.09); g.fillStyle = ink(SEA.sand, 'print'); D.ell(g, 0, 1.2, 0.12, 0.08); }, 1.3, 2.1),
  heartFrame: () => piece((g, ink) => {
    g.fillStyle = ink('#c8a878'); D.rect(g, -0.1, 0, 0.2, 2.4);
    g.fillStyle = ink(SEA.mid); heartPath(g, 0, 3.3, 1.5);
    g.fillStyle = ink('#fbf5ea'); heartPath(g, 0, 3.36, 1.24);
    starfish(g, ink, 1.45, 4.25, 0.32, SEA.coral, 0.4);
  }, 5.0, 5.2, (P) => { text(P, 'Joey', 0, 3.5, 0.44, SEA.ink); text(P, '♥', 0, 3.02, 0.32, SEA.coral); text(P, '嘉豪', 0, 2.6, 0.4, SEA.ink); }),
  waves: (w = 15) => piece((g, ink) => {
    // three rows of scalloped paper waves, the back row tallest
    [[2.4, SEA.deep, 0], [1.7, SEA.mid, 0.45], [1.0, SEA.aqua, 0.9]].forEach(([h, c, off]) => {
      g.fillStyle = ink(c); D.rect(g, -w / 2, 0, w, h);
      for (let x = -w / 2 + 0.5 + off * 0.5; x < w / 2 - 0.3; x += 1.0) D.ell(g, x, h, 0.52, 0.42);
      g.fillStyle = ink('#fbf8f2', 'print'); for (let x = -w / 2 + 0.5 + off * 0.5; x < w / 2 - 0.3; x += 1.0) D.ell(g, x - 0.12, h + 0.22, 0.2, 0.07, -0.3);
    });
  }, 15.6, 3.2),
  lighthouse: () => piece((g, ink) => {
    g.fillStyle = ink('#b8a68a'); D.ell(g, 0, 0.42, 1.3, 0.4); D.rect(g, -1.3, 0, 2.6, 0.3);
    g.fillStyle = ink('#fbf5ea'); D.poly(g, [[-0.8, 0.3], [0.8, 0.3], [0.5, 4.6], [-0.5, 4.6]]);
    g.fillStyle = ink(SEA.coral); for (const [y0, y1] of [[1.0, 1.7], [2.4, 3.1], [3.8, 4.4]]) { const k0 = 0.8 - (y0 - 0.3) * 0.07, k1 = 0.8 - (y1 - 0.3) * 0.07; D.poly(g, [[-k0, y0], [k0, y0], [k1, y1], [-k1, y1]]); }
    g.fillStyle = ink('#3a4a58'); D.rect(g, -0.7, 4.55, 1.4, 0.18); D.rect(g, -0.42, 4.7, 0.84, 0.8);
    g.fillStyle = ink('#ffe08a', 'print'); D.rect(g, -0.3, 4.8, 0.6, 0.55);
    g.fillStyle = ink(SEA.coral); D.poly(g, [[-0.55, 5.5], [0.55, 5.5], [0, 6.1]]);
    g.fillStyle = ink('#3a4a58', 'print'); D.rect(g, -0.14, 2.0, 0.28, 0.4, 0.1);
  }, 3.3, 6.7),
  sailboat: () => piece((g, ink) => {
    g.fillStyle = ink('#9a6a4a'); D.poly(g, [[-1.6, 0.9], [1.6, 0.9], [1.1, 0], [-1.1, 0]]); g.fillStyle = ink('#fbf5ea', 'print'); D.rect(g, -1.4, 0.6, 2.8, 0.1);
    g.fillStyle = ink('#6a4a34'); D.rect(g, -0.06, 0.85, 0.12, 3.4);
    g.fillStyle = ink('#fbf8f2'); D.poly(g, [[0.0, 1.2], [0.0, 4.1], [1.5, 1.2]]); D.poly(g, [[0.0, 1.4], [0.0, 3.6], [-1.1, 1.4]]);
    g.fillStyle = ink(SEA.coral); D.poly(g, [[0.0, 4.2], [0.7, 4.0], [0.0, 3.8]]);
    g.fillStyle = ink(SEA.aqua, 'print'); D.rect(g, 0.2, 1.6, 1.0, 0.1); g.fillStyle = ink(SEA.coral, 'print'); heartPath(g, 0.5, 2.3, 0.18);
  }, 3.6, 4.6),
  bigShell: () => piece((g, ink) => { shellPath(g, ink, 0, 0, 1.3, '#f6dcc8'); g.fillStyle = ink('#fbf8f2'); D.ell(g, 0, 0.55, 0.28, 0.26); g.fillStyle = ink('#ffffff', 'print'); D.ell(g, -0.08, 0.63, 0.08, 0.08); }, 3.0, 2.3),
};

// ---- fill pieces: designed for a romantic storybook garden, printed a few times and stamped many ---------------------
const FILL = {
  blossom: (r) => {
    const h = 6.5 + r() * 2, w = h * 0.78, crown = r() < 0.5 ? C.blush : '#f2c4b8';
    const pts = P2.fromDrawing((g) => { D.rect(g, -0.32, 0, 0.64, h * 0.42, 0.1); for (let i = 0; i < 7; i++) { const a = Math.PI * (0.05 + 0.9 * i / 6); D.ell(g, Math.cos(a) * w * 0.32, h * 0.62 + Math.sin(a) * h * 0.2, w * 0.24, w * 0.22); } D.ell(g, 0, h * 0.6, w * 0.4, h * 0.22); }, { w: w * 1.22, h: h * 1.1, name: 'blossom' });
    const paint = (P) => {
      const { box } = P;
      P.fill(crown);
      P.layer((g) => { g.fillStyle = '#7a4a34'; D.rect(g, -0.32, -0.1, 0.64, h * 0.5, 0.1); P2.fillLimb(g, 0, h * 0.4, -w * 0.12, h * 0.5, -w * 0.28, h * 0.64, 0.24, 0.08); P2.fillLimb(g, 0, h * 0.42, w * 0.1, h * 0.52, w * 0.26, h * 0.68, 0.22, 0.08); }, '#7a4a34', { lip: 0.6 });
      P.layer((g) => { const rr = P2.rng(9); for (let i = 0; i < 9; i++) { g.fillStyle = P2.shade(crown, -0.12); D.ell(g, (rr() - 0.5) * w * 0.7, h * (0.5 + rr() * 0.3), w * 0.16, w * 0.13); } }, P2.shade(crown, -0.12), { lip: 0.8 });
      P.layer((g) => { const rr = P2.rng(11); for (let i = 0; i < 20; i++) { const x = (rr() - 0.5) * w * 0.82, y = h * (0.45 + rr() * 0.4); for (let q = 0; q < 5; q++) { g.fillStyle = rr() < 0.5 ? '#fbeee6' : C.rose; P2.fillLeaf(g, x, y, w * 0.07, q / 5 * Math.PI * 2 + rr(), 0.6); } } }, '#fbeee6', { lip: 0.9 });
      P.marks('dot', { color: C.gold, alpha: 0.7, size: 0.035, density: 0.35, region: { ...box, y0: box.y0 + box.h * 0.45 } });
      P.innerShade('#7a3a3a', { alpha: 0.3, blurPx: 8 });
    };
    return [pts, paint];
  },
  topiary: (r) => {
    const s = 0.9 + r() * 0.3, flower = r() < 0.5 ? C.rose : '#f6ead8';
    return piece((g, ink) => {
      g.fillStyle = ink('#c8784a'); D.poly(g, [[-0.55, 0], [0.55, 0], [0.7, 0.9], [-0.7, 0.9]]); g.fillStyle = ink('#a85a3a', 'print'); D.rect(g, -0.7, 0.72, 1.4, 0.16);
      g.fillStyle = ink('#6a4a30'); D.rect(g, -0.08, 0.85, 0.16, 1.4);
      g.fillStyle = ink(C.sageDeep); heartPath(g, 0, 3.1 * s, 1.15 * s);
      g.fillStyle = ink(C.sage); heartPath(g, -0.15, 3.25 * s, 0.75 * s);
      const rr = P2.rng(3); for (let i = 0; i < 9; i++) { g.fillStyle = ink(flower, 'print'); D.ell(g, (rr() - 0.5) * 1.6 * s, (2.4 + rr() * 1.3) * s, 0.13, 0.13); }
    }, 3.8 * s, 4.4 * s);
  },
  roseBush: (r) => {
    const w = 3.6 + r() * 1.6, n = 9;
    return piece((g, ink) => {
      g.fillStyle = ink(C.sageDeep); for (let i = 0; i < n; i++) { const a = Math.PI * i / (n - 1); D.ell(g, -Math.cos(a) * w * 0.38, w * 0.17 + Math.sin(a) * w * 0.22, w * 0.17, w * 0.16); } D.rect(g, -w * 0.45, 0, w * 0.9, w * 0.2, 0.2);
      g.fillStyle = ink(C.sage); for (let i = 0; i < 6; i++) P2.fillLeaf(g, -w * 0.35 + i * w * 0.14, 0.4, w * 0.18, Math.PI / 2 + (i - 2.5) * 0.25, 0.35);
      const rr = P2.rng(Math.round(w * 10)); for (let i = 0; i < 8; i++) { const x = (rr() - 0.5) * w * 0.75, y = w * 0.17 + rr() * w * 0.3, c = [C.rose, '#f6e6d8', C.roseDeep, '#f3c2bb'][i % 4]; g.fillStyle = ink(c); D.ell(g, x, y, 0.3, 0.28); g.fillStyle = ink(P2.shade(c, -0.25), 'print'); D.ell(g, x, y, 0.12, 0.11); }
    }, w * 1.18, w * 0.6 + 0.2);
  },
  tulips: (r) => {
    const c = [C.coral, C.rose, C.gold, C.lilac][Math.floor(r() * 4)];
    return piece((g, ink) => {
      g.fillStyle = ink(C.sageDeep); for (const [x, h] of [[-0.8, 1.6], [-0.3, 2.1], [0.2, 1.8], [0.7, 2.3], [1.1, 1.4]]) { D.rect(g, x - 0.05, 0, 0.1, h); P2.fillLeaf(g, x, 0.1, 0.9, Math.PI / 2 + (x > 0 ? -0.4 : 0.4), 0.3); }
      for (const [x, h] of [[-0.8, 1.6], [-0.3, 2.1], [0.2, 1.8], [0.7, 2.3], [1.1, 1.4]]) { g.fillStyle = ink(c); D.poly(g, [[x - 0.26, h], [x + 0.26, h], [x + 0.3, h + 0.5], [x + 0.12, h + 0.36], [x, h + 0.55], [x - 0.12, h + 0.36], [x - 0.3, h + 0.5]]); g.fillStyle = ink(P2.shade(c, 0.3), 'print'); D.ell(g, x - 0.08, h + 0.25, 0.06, 0.15); }
    }, 3.4, 3.2);
  },
  gift: (r) => {
    const c = [C.teal, C.rose, C.gold, C.lilac][Math.floor(r() * 4)], rib = c === C.gold ? C.roseDeep : C.cream, w = 1.4 + r() * 0.6;
    return piece((g, ink) => {
      g.fillStyle = ink(c); D.rect(g, -w / 2, 0, w, w * 0.8, 0.06); g.fillStyle = ink(P2.shade(c, 0.12)); D.rect(g, -w / 2 - 0.1, w * 0.8 - 0.05, w + 0.2, 0.32, 0.05);
      g.fillStyle = ink(rib); D.rect(g, -0.12, 0, 0.24, w * 0.8 + 0.27); D.ell(g, -0.3, w * 0.8 + 0.45, 0.3, 0.2, 0.4); D.ell(g, 0.3, w * 0.8 + 0.45, 0.3, 0.2, -0.4);
      g.fillStyle = ink(P2.shade(c, -0.15), 'print'); for (let i = 0; i < 4; i++) D.ell(g, -w * 0.3 + (i % 2) * w * 0.58, 0.25 + Math.floor(i / 2) * 0.35, 0.08, 0.08);
    }, w + 0.4, w * 0.8 + 0.8);
  },
  lantern: (r) => piece((g, ink) => {
    g.fillStyle = ink('#5a3a2a'); D.rect(g, -0.08, 0, 0.16, 2.6); D.rect(g, -0.3, 0, 0.6, 0.15, 0.05);
    g.fillStyle = ink(C.thread); heartPath(g, 0, 2.95, 0.62); g.fillStyle = ink('#f08a7a', 'print'); heartPath(g, 0, 3.0, 0.36);
    g.fillStyle = ink(C.gold); D.rect(g, -0.2, 2.25, 0.4, 0.12);
  }, 2.2, 3.7),
  candlesF: () => PR.candles(),
  tuft: (r) => piece((g, ink) => { const rr = P2.rng(4); g.fillStyle = ink('#8a9c6a'); for (let i = 0; i < 7; i++) P2.fillLeaf(g, (i - 3) * 0.18, 0, 1.0 + rr() * 0.6, Math.PI / 2 + (i - 3) * 0.2, 0.3); g.fillStyle = ink('#a9b880', 'print'); for (let i = 0; i < 3; i++) P2.fillLeaf(g, (i - 1) * 0.3, 0.05, 0.8, Math.PI / 2 + (i - 1) * 0.25, 0.14); }, 2.0, 1.8),
  pebbles: (r) => piece((g, ink) => { g.fillStyle = ink('#c8b8a6'); D.ell(g, -0.4, 0.3, 0.5, 0.32); g.fillStyle = ink('#b4a494'); D.ell(g, 0.35, 0.25, 0.4, 0.26); g.fillStyle = ink('#ddd0c0', 'print'); D.ell(g, -0.5, 0.4, 0.2, 0.08); }, 1.8, 0.7),
  // the ocean set, used round the wedding
  coral: (r) => {
    const c = [SEA.coral, '#f4a6a0', '#f2b05a'][Math.floor(r() * 3)], s = 0.9 + r() * 0.4;
    return piece((g, ink) => {
      g.fillStyle = ink(c);
      const br = (x, y, a, l, w, d) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; P2.fillLimb(g, x, y, (x + x2) / 2, (y + y2) / 2, x2, y2, w, w * 0.7); D.ell(g, x2, y2, w * 0.6, w * 0.6); if (d > 0) { br(x2, y2, a + 0.5, l * 0.7, w * 0.75, d - 1); br(x2, y2, a - 0.45, l * 0.7, w * 0.75, d - 1); } };
      D.ell(g, 0, 0.22, 0.5 * s, 0.2); br(0, 0.1, Math.PI / 2, 1.0 * s, 0.26 * s, 2); br(0, 0.1, Math.PI / 2 + 0.6, 0.8 * s, 0.22 * s, 1); br(0, 0.1, Math.PI / 2 - 0.6, 0.8 * s, 0.22 * s, 1);
      g.fillStyle = ink(P2.shade(c, 0.3), 'print'); const rr = P2.rng(5); for (let i = 0; i < 10; i++) D.ell(g, (rr() - 0.5) * 1.6 * s, (0.6 + rr() * 1.8) * s, 0.05, 0.05);
    }, 4.6 * s, 4.0 * s);
  },
  shells: (r) => piece((g, ink) => { shellPath(g, ink, -0.5, 0, 0.8, [SEA.sand, '#f6dcc8', SEA.foam][Math.floor(r() * 3)]); starfish(g, ink, 0.45, 0.4, 0.42, r() < 0.5 ? SEA.coral : '#f2b05a', r()); g.fillStyle = ink(SEA.sand); D.rect(g, -0.9, 0, 1.7, 0.12, 0.05); }, 2.2, 1.1),
  seaGrass: (r) => piece((g, ink) => { const rr = P2.rng(6); g.fillStyle = ink('#4f9a8a'); for (let i = 0; i < 6; i++) P2.fillLeaf(g, (i - 2.5) * 0.2, 0, 1.4 + rr() * 0.9, Math.PI / 2 + (i - 2.5) * 0.16, 0.22); g.fillStyle = ink(SEA.aqua, 'print'); for (let i = 0; i < 3; i++) P2.fillLeaf(g, (i - 1) * 0.3, 0.05, 1.0, Math.PI / 2 + (i - 1) * 0.2, 0.1); }, 2.0, 2.6),
  buoy: (r) => piece((g, ink) => { g.fillStyle = ink('#fbf5ea'); D.ell(g, 0, 0.75, 0.75, 0.75); g.fillStyle = ink(SEA.coral); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, 0.75); g.arc(0, 0.75, 0.75, i * Math.PI / 2, i * Math.PI / 2 + Math.PI / 4); g.closePath(); g.fill(); } g.fillStyle = ink(SEA.aqua); D.ell(g, 0, 0.75, 0.38, 0.38); g.fillStyle = ink(SEA.foam, 'print'); D.ell(g, 0, 0.75, 0.3, 0.3); }, 1.7, 1.6),
};
const OCEAN = { tulips: 'coral', roseBush: 'coral', gift: 'buoy', lantern: 'seaGrass', tuft: 'seaGrass', pebbles: 'shells', topiary: 'coral', candlesF: 'shells', blossom: 'coral' };
const seaKind = (k, x) => (x > ST[8].x - 15 ? OCEAN[k] || k : k);
// prints: 4 variants per kind, stamped
rnd = P2.rng(77);
const STAMP = {};
for (const [k, mk] of Object.entries(FILL)) STAMP[k] = Array.from({ length: k === 'blossom' ? 5 : 4 }, (_, i) => { const r = P2.rng(100 + i * 17 + k.length * 3); const [pts, paint] = mk(r); return { pts, mat: H.printed(pts, paint, { cross: k === 'blossom' || k === 'topiary' }) }; });
const stamp = (k, x, z, o = {}) => { k = seaKind(k, x); const v = STAMP[k][Math.floor(rnd() * STAMP[k].length)]; return H.popup(v.pts, null, { x, z, materials: v.mat, cross: (k === 'blossom' || k === 'topiary') ? true : false, yaw: (rnd() - 0.5) * 0.6, ...o }); };

// ---- the chapters ---------------------------------------------------------------------------------------------------
const glowers = [];
function put(si, pc, dx, dz, o = {}) {
  const [pts, paint] = pc, sc = (o.scale ?? 1) * (pc.fig ? 1.3 : 1);
  const s = ST[si], h = H.popup(pts, paint, { x: s.x + dx, z: s.z + dz, yaw: yawT(dx), ...o, scale: sc });
  s.pieces.push(h); return h;
}
function putNode(si, node, height, dx, dz, o = {}) { const s = ST[si]; const h = H.popup(null, null, { node, height, x: s.x + dx, z: s.z + dz, ...o }); s.pieces.push(h); return h; }
// the couple as Codex-drawn chibi papercraft cutouts (sprites/<who>-<chapter>.png); the drawn figure() is the fallback
const loadImg = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
const SPR = {};
await Promise.all(['jiahao', 'joey'].flatMap((who) => ST.map((_, i) => loadImg(`./sprites/${who}-${i + 1}.webp`).then((im) => { SPR[`${who}-${i}`] = im; }))));
const SPRITE_H = { 'jiahao-7': 3.9 };
function putSprite(si, who, dx, dz, o = {}, fallback = null) {
  const im = SPR[`${who}-${si}`];
  if (!im) return put(si, fallback || figure(who === 'joey' ? { she: true } : {}), dx, dz, o);
  const height = (SPRITE_H[`${who}-${si}`] ?? 5.0) * (o.scale ?? 1);
  const node = imageCard(im, { height, paper: H.paper, rim: 0, alphaTest: 0.5 });
  const { scale, ...rest } = o;
  return putNode(si, node, height, dx, dz, { yaw: yawT(dx), ...rest });
}
const flat = (c, marks = null) => (P) => { P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.1), 0.5); if (marks) marks(P); P.felt(0.5); P.innerShade(P2.shade(c, -0.5), { alpha: 0.3, blurPx: 8 }); };
const yawT = (dx) => -dx * 0.012;   // a gentle turn toward the frame's middle

// build progress on the intro button: yield a frame between the big sections so the page stays alive while it prints
const GO = document.getElementById('go');
const STEPS = 11; let stepN = 0;
async function tick() {
  stepN++;
  if (GO) GO.textContent = `纸页印刷中… ${Math.min(99, Math.round(stepN / STEPS * 100))}%`;
  // visible: wait one frame so the label paints; hidden (a background tab): a bare task yield, never a throttled frame
  if (document.hidden) await new Promise((r) => { const ch = new MessageChannel(); ch.port1.onmessage = () => r(); ch.port2.postMessage(0); });
  else await new Promise((r) => { requestAnimationFrame(() => setTimeout(r, 0)); setTimeout(r, 30); });   // a frame, or 30 ms at most
}
await tick();
// 0 · 狼人杀相遇
put(0, PR.sign('狼人杀 · 跨州赛', { w: 6, size: 0.62, post: 3.2 }), 0, -7, { yaw: 0 });
put(0, PR.wolfCard(), -6.5, -4.5, { yaw: 0.25 });
put(0, PR.witchCard(), 6.6, -4.2, { yaw: -0.25 });
put(0, PR.moon(), -4.2, -8, { scale: 0.8 });
put(0, PR.tableRound(), 0, -2.6, { yaw: 0 });
put(0, PR.chair('#6a4a5a'), -3.6, -3.2, { yaw: 0.3 }); put(0, PR.chair('#4a5a6a'), 3.6, -3.4, { yaw: -0.3 });
putSprite(0, 'jiahao', -1.9, 0.4, { yaw: 0.25 }, figure({ ...JIAHAO, top: '#3c5a52', stripe: '#2c4a42', hold: 'phone' }));
putSprite(0, 'joey', 1.9, 0.3, { yaw: -0.25 }, figure({ she: true, top: '#f3e2d8', skirt: '#d9a8a8' }));
put(0, PR.bubble('中学生？', { w: 2.6, stem: 3.6, size: 0.48 }), 3.2, -0.4, { yaw: -0.2 });
put(0, PR.bubble('我是好人！', { w: 2.8, stem: 3.3, size: 0.46, c: '#e6eef4', fg: '#34405e' }), -3.6, -0.2, { yaw: 0.2 });
put(0, PR.number(3, '#5a6a8a'), -5.5, -1.4); put(0, PR.number(7, C.roseDeep), 5.2, -1.6);
put(0, figure({ top: '#5a5a6a', bottom: '#2e2e3a' }), -7.6, -2.6, { yaw: 0.4, scale: 0.85 });
put(0, figure({ she: true, top: '#7a8a9a', skirt: '#4a5a6a' }), 7.8, -2.4, { yaw: -0.4, scale: 0.85 });

await tick();
// 1 · 从游戏聊到生活
put(1, PR.desk('#7fc0e0'), -5, -2.6, { yaw: 0.25 });
put(1, PR.desk('#f0b8c8', '#9fe0c0'), 5, -2.8, { yaw: -0.25 });
putSprite(1, 'jiahao', -5.2, 0.2, { yaw: 0.2 }, figure({ ...JIAHAO, top: '#2f6a5a', stripe: '#24564a' }));
putSprite(1, 'joey', 5.2, 0.1, { yaw: -0.2 }, figure({ she: true, top: '#f3d0d6', hold: 'phone' }));
put(1, PR.bubble('开黑吗？', { w: 2.5, stem: 2.6, heart: false }), -1.8, -1.2, { yaw: 0.1 });
put(1, PR.bubble('今天好累…', { w: 2.8, stem: 3.6, c: '#fde8e4' }), 1.6, -2.2, { yaw: -0.1 });
put(1, PR.bubble('早点睡', { w: 2.4, stem: 4.6, heart: true }), -0.4, -4.4, { yaw: 0 });
put(1, PR.heartStick(C.rose, 0.45, 2.6), 0.2, 0.6);
put(1, PR.sign('槟城 ⇄ 吉隆坡', { w: 4.8, size: 0.5, post: 2.2, bg: '#eef1f4', fg: '#34405e', border: '#5f7f9a' }), 0, -7.5);
put(1, PR.plant(), -8.4, -1.6); put(1, PR.plant(), 8.4, -1.8, { scale: 0.9 });

await tick();
// 2 · 星空下的告白 (night)
for (const [k, c] of [[0, '#4a5a8a'], [1, '#5f6a9a'], [2, '#7a7aa8']]) put(2, PR.skyline([c, P2.shade(c, 0.08), P2.shade(c, -0.06)], 12, 6.2 - k * 1.4, 30 + k), (k - 1) * 1.5, -9 + k * 1.6, { yaw: 0 });
put(2, PR.moon(), 6.5, -6.5, { scale: 1.1 });
[[-6, -4, 4.2], [-3.2, -6, 5.8], [3.2, -5, 6.2], [-8, -1.5, 3.4], [8.2, -2.4, 4.4], [0.6, -7.2, 7]].forEach(([dx, dz, st]) => put(2, PR.star(st), dx, dz, { sway: 0.4, scale: 1.4 }));
putSprite(2, 'jiahao', -1.0, 0.6, { yaw: 0.35 }, figure({ ...JIAHAO, top: '#2e2e36', hold: 'flowers' }));
putSprite(2, 'joey', 1.1, 0.5, { yaw: -0.35 }, figure({ she: true, top: '#f6eae0', skirt: '#e9b8b4' }));
put(2, PR.bubble('做我女朋友吧！', { w: 4.0, stem: 4.3, size: 0.52, heart: true }), -1.4, -1.2, { yaw: 0.1 });
put(2, PR.balloons([C.gold, C.rose, '#f6e6d8']), -5.2, -0.4, { sway: 0.5 });
put(2, PR.balloons([C.rose, C.gold, C.blush]), 5.4, -0.6, { sway: 0.5 });
put(2, PR.heartStick(C.thread, 0.6, 3.4), 0.1, -2.5, { sway: 0.3 });

await tick();
// 3 · 同款奶茶与第一束花
{
  const office = boxFold({ w: 5.4, d: 3.6, wallH: 7.4, roofH: 0.6, paper: H.paper, seed: 311, print: H.cardOpts(ST[3].x - 5.5, ST[3].z - 5), paints: {
    front: (P) => { const { box } = P; flat('#c9d2dc')(P); P.draw((g) => { g.fillStyle = '#ffd88a'; for (let y = box.y0 + 1.6; y < box.y1 - 0.5; y += 1.1) for (let x = box.x0 + 0.5; x < box.x1 - 0.6; x += 1.2) g.fillRect(x, y, 0.75, 0.62); g.fillStyle = '#5a6a7a'; g.fillRect(-0.7, box.y0, 1.4, 1.4); }); P.glow((g) => { g.fillStyle = '#fff'; for (let y = box.y0 + 1.6; y < box.y1 - 0.5; y += 1.1) for (let x = box.x0 + 0.5; x < box.x1 - 0.6; x += 1.2) g.fillRect(x, y, 0.75, 0.62); }); text(P, 'OFFICE', 0, box.y1 - 0.5, 0.42, '#5a6a7a'); },
    gable: (P) => { const { box } = P; flat('#b4bec8')(P); P.marks('window', { color: '#ffd88a', alpha: 0.8, size: 0.12 }); },
    roof: flat('#8a96a4'),
  } });
  const h = putNode(3, office, 8, -5.8, -5, { yaw: 0.25 }); H.glowing(h.group);
}
putSprite(3, 'jiahao', -1.6, 0.4, { yaw: 0.2 }, figure({ ...JIAHAO, top: '#e8c8b8', bottom: '#4a5a6a', hold: 'flowers' }));
putSprite(3, 'joey', 2.0, 0.2, { yaw: -0.2 }, figure({ she: true, top: '#f6dada', skirt: '#9ab0c8', hold: 'tea', wave: true }));
put(3, PR.milkTea(), 5.2, -2.2, { yaw: -0.2 }); put(3, PR.milkTea('#e0b090'), 7.0, -1.4, { yaw: -0.3, scale: 0.85 });
put(3, PR.bouquet(), -0.4, -3.6, { yaw: 0.05, scale: 1.1 });
put(3, PR.bubble('同款哦！', { w: 2.4, stem: 4.2 }), 3.8, -0.8, { yaw: -0.15 });
put(3, PR.bubble('好尴尬…但好开心', { w: 3.8, stem: 4.6, size: 0.42, heart: true }), -3.0, -0.8, { yaw: 0.15 });
put(3, PR.sign('同款奶茶', { w: 3.6, post: 1.0, size: 0.5, bg: '#f6ecd8', fg: '#7a4a2e', border: '#c89a6a' }), 6.0, -5.6, { yaw: -0.2 });

await tick();
// 4 · 不再异地
for (const [k, c] of [[0, '#c8b8b0'], [1, '#d8c8c0']]) put(4, PR.skyline([c, P2.shade(c, 0.06), P2.shade(c, -0.08)], 10, 4.6 - k * 1.3, 50 + k, false), (k - 1) * 2 + 3, -9 + k * 1.6);
put(4, PR.twinTowers(), 4.2, -6.5, { yaw: -0.1, scale: 0.9 });
put(4, PR.plane(), -5.0, -5.5, { yaw: 0.2, sway: 0.4 });
put(4, PR.cloud(3.4), -7.4, -3.4, { sway: 0.3 }); put(4, PR.cloud(2.6), -1.6, -6.6, { sway: 0.3 }); put(4, PR.cloud(3.0), 8.4, -3.0, { sway: 0.3 });
putSprite(4, 'jiahao', -1.6, 0.5, { yaw: 0.2 }, figure({ ...JIAHAO, top: '#3a5a8a', hold: 'case' }));
putSprite(4, 'joey', 1.6, 0.3, { yaw: -0.2 }, figure({ she: true, top: '#f2c8c4', wave: true }));
put(4, PR.box('#c89a62', 'KL'), -4.4, 0.2, { yaw: 0.3 }); put(4, PR.box('#b8885a'), -5.3, -1.0, { yaw: 0.2, scale: 1.15 }); put(4, PR.suitcase(C.rose), 4.4, 0.0, { yaw: -0.3 });
put(4, PR.sign('欢迎来到 KL', { w: 4.6, post: 1.4, size: 0.54, bg: '#eaf2ee', fg: '#2f5a52', border: C.teal }), -0.6, -3.8, { yaw: 0 });
put(4, PR.bubble('终于不再异地', { w: 3.4, stem: 4.2, heart: true, size: 0.44 }), 3.2, -1.2, { yaw: -0.15 });

await tick();
// 5 · 我们的家
{
  const home = boxFold({ w: 5.6, d: 4.2, wallH: 3.6, roofH: 2.6, paper: H.paper, seed: 511, print: H.cardOpts(ST[5].x - 4.5, ST[5].z - 5.5), paints: {
    front: (P) => { const { box } = P; flat('#f3e2cc', (Q) => Q.marks('dot', { color: '#e0b8a8', alpha: 0.4, size: 0.04, density: 0.3 }))(P);
      P.draw((g) => { g.fillStyle = '#4f8a8b'; g.fillRect(-0.55, box.y0, 1.1, 2.0); g.fillStyle = C.gold; g.beginPath(); g.arc(0.32, box.y0 + 1.0, 0.07, 0, 7); g.fill(); g.fillStyle = '#ffd88a'; heartPath(g, -1.75, box.y0 + 2.3, 0.55); heartPath(g, 1.75, box.y0 + 2.3, 0.55); });
      P.glow((g) => { g.fillStyle = '#fff'; heartPath(g, -1.75, box.y0 + 2.3, 0.55); heartPath(g, 1.75, box.y0 + 2.3, 0.55); }); },
    gable: (P) => { flat('#ecd8c0')(P); P.marks('window', { color: '#ffd88a', alpha: 0.7, size: 0.14 }); },
    roof: (P) => { flat(C.roseDeep)(P); P.marks('scallop', { color: P2.shade(C.roseDeep, -0.3), alpha: 0.6, size: 0.1 }); },
  } });
  const h = putNode(5, home, 6.2, -4.6, -5.6, { yaw: 0.2 }); H.glowing(h.group); H.lamp(ST[5].x - 4, 2, ST[5].z - 3, 0.8, 8);
}
put(5, PR.sofa(), 4.4, -3.8, { yaw: -0.2 });
putSprite(5, 'jiahao', -1.4, 0.4, { yaw: 0.2 }, figure({ ...JIAHAO, top: '#f0ece4', stripe: '#3a3a42' }));
putSprite(5, 'joey', 1.4, 0.3, { yaw: -0.2 }, figure({ she: true, top: '#f3e8e0', skirt: '#c8b8d8' }));
put(5, PR.noodles(), 3.4, 0.6, { yaw: -0.2 });
put(5, PR.cat('#e09a4a', '#b86a2a'), -3.6, 1.0, { yaw: 0.3 }); put(5, PR.cat('#e8dcd0', '#9a8a7a'), 5.8, -0.6, { yaw: -0.3, scale: 0.9 });
put(5, PR.bubble('比比，我好饿', { w: 3.2, stem: 3.9, size: 0.44 }), -2.6, -1.0, { yaw: 0.15 });
put(5, PR.bubble('我煮面给你吃', { w: 3.2, stem: 4.5, size: 0.44, heart: true }), 2.6, -1.4, { yaw: -0.15 });
put(5, PR.plant(), 7.6, -2.6); put(5, PR.plant(), -8.2, -2.0, { scale: 1.1 });

await tick();
// 6 · 一起去旅行 (China: 剧本杀, hanfu)
put(6, PR.paifang(), 0.5, -6.8, { yaw: 0 });
put(6, PR.lanternPost(), -5.0, -3.4, { yaw: 0.2 }); put(6, PR.lanternPost(), 5.6, -3.6, { yaw: -0.2 }); put(6, PR.lanternPost(), -7.6, -0.8, { yaw: 0.3, scale: 0.9 });
putSprite(6, 'joey', 1.4, 0.4, { yaw: -0.2 }, figure({ she: true, dress: 'hanfu', top: '#c8423a', sash: C.gold }));
putSprite(6, 'jiahao', -1.4, 0.5, { yaw: 0.2 }, figure({ ...JIAHAO, dress: 'hanfu', top: '#9ccab8', sash: '#f6ecd8' }));
put(6, PR.scripts(), 4.6, 0.2, { yaw: -0.25 });
put(6, PR.suitcase(C.teal), -4.4, 0.6, { yaw: 0.3 }); put(6, PR.suitcase(C.gold), -5.4, 1.2, { yaw: 0.2, scale: 0.8 });
put(6, PR.sign('剧本杀 · 恐怖密室', { w: 5.2, post: 1.4, size: 0.52, bg: '#f6ecd8', fg: '#8a1e1e', border: '#b83a2e' }), 6.6, -6.0, { yaw: -0.2 });
put(6, PR.bubble('下一站：密室！', { w: 3.4, stem: 4.4, size: 0.44 }), 0, -1.2);

await tick();
// 7 · 密室里的求婚 (spooky)
{
  const room = boxFold({ w: 6.4, d: 4.0, wallH: 4.2, roofH: 1.6, paper: H.paper, seed: 711, print: H.cardOpts(ST[7].x, ST[7].z - 6.5), paints: {
    front: (P) => { const { box } = P; flat('#3a2a34', (Q) => Q.marks('brick', { color: '#24161e', alpha: 0.6, size: 0.1 }))(P);
      P.draw((g) => { g.fillStyle = '#1a0e14'; g.fillRect(-0.8, box.y0, 1.6, 2.6); g.fillStyle = '#e04a4a'; g.fillRect(-2.6, box.y0 + 2.2, 0.9, 1.0); g.fillRect(1.7, box.y0 + 2.2, 0.9, 1.0); });
      P.glow((g) => { g.fillStyle = '#ff6a5a'; g.fillRect(-2.6, box.y0 + 2.2, 0.9, 1.0); g.fillRect(1.7, box.y0 + 2.2, 0.9, 1.0); });
      text(P, '恐怖密室', 0, box.y1 - 0.55, 0.5, '#e8c8b8'); },
    gable: (P) => flat('#2e2028', (Q) => Q.marks('brick', { color: '#1a0e14', alpha: 0.55, size: 0.1 }))(P),
    roof: (P) => { flat('#2a1e26')(P); P.marks('scallop', { color: '#140a10', alpha: 0.6, size: 0.1 }); },
  } });
  const h = putNode(7, room, 5.8, 0, -6.6, { yaw: 0 }); H.glowing(h.group);
  H.lamp(ST[7].x - 2, 2.2, ST[7].z - 3.8, 1.1, 9); H.lamp(ST[7].x + 2.2, 2.2, ST[7].z - 3.8, 1.1, 9);
}
put(7, PR.ghost(), -6.0, -3.4, { yaw: 0.3, sway: 0.4 }); put(7, PR.ghost(), 6.4, -3.0, { yaw: -0.3, sway: 0.4, scale: 0.85 });
put(7, PR.cobweb(), -8.2, -1.0, { yaw: 0.3 }); put(7, PR.cobweb(), 8.4, -1.2, { yaw: -0.3, scale: 0.9 });
putSprite(7, 'jiahao', -1.2, 0.6, { yaw: 0.3 }, figure({ ...JIAHAO, top: '#2a2a30', kneel: true, hold: 'ring' }));
putSprite(7, 'joey', 1.5, 0.4, { yaw: -0.3 }, figure({ she: true, top: '#2e2a30', skirt: '#4a3a44', blind: true }));
put(7, PR.candles(), -3.4, 0.9, { yaw: 0.2 }); put(7, PR.candles(), 3.8, 0.8, { yaw: -0.2 }); put(7, PR.candles(), 0.2, 2.0, { scale: 0.8 });
put(7, PR.bubble('嫁给我吧！', { w: 3.0, stem: 3.2, size: 0.52, heart: true, c: '#fde8e4' }), -2.2, -0.8, { yaw: 0.15 });
put(7, PR.heartStick(C.thread, 0.55, 3.8), 2.8, -1.4, { sway: 0.3 });
for (const [dx, dz] of [[-3.4, 0.9], [3.8, 0.8], [0.2, 2.0]]) H.lamp(ST[7].x + dx, 1.4, ST[7].z + dz, 0.5, 5);

await tick();
// 8 · 婚礼 · 新婚快乐
put(8, PR.arch(), 0, -3.4, { yaw: 0 });
putSprite(8, 'jiahao', 1.32, -1.6, { yaw: -0.05 }, figure({ ...JIAHAO, dress: 'blazer', bottom: '#2a2c30', reach: -1, hold: 'folder' }));
putSprite(8, 'joey', -1.32, -1.75, { yaw: 0.05 }, figure({ she: true, dress: 'gown', reach: 1, hold: 'bouquet' }));
put(8, PR.waves(), 0, -6.6, { yaw: 0, sway: 0.15 });
put(8, PR.waves(11), -10.5, -5.2, { yaw: 0.3, scale: 0.8, sway: 0.15 }); put(8, PR.waves(11), 10.5, -5.0, { yaw: -0.3, scale: 0.8, sway: 0.15 });
put(8, PR.lighthouse(), -8.6, -6.6, { yaw: 0.25 });
put(8, PR.sailboat(), 8.8, -6.2, { yaw: -0.25, sway: 0.25 });
put(8, PR.cake(), 5.6, -4.0, { yaw: -0.2 });
put(8, PR.heartFrame(), -6.0, -3.8, { yaw: 0.2 });
put(8, PR.bigShell(), -3.9, -3.9, { yaw: 0.15, scale: 0.8 }); put(8, PR.bigShell(), 3.9, -3.9, { yaw: -0.15, scale: 0.8 });
for (const sx of [-1, 1]) for (let r0 = 0; r0 < 3; r0++) for (let c0 = 0; c0 < 2; c0++) put(8, PR.weddingChair(), sx * (2.6 + c0 * 1.5), 1.2 + r0 * 1.7, { yaw: -sx * 0.15 });
put(8, PR.balloons([SEA.foam, SEA.aqua, SEA.mid]), -8.4, -1.6, { sway: 0.5 }); put(8, PR.balloons([SEA.aqua, SEA.foam, SEA.mid]), 8.4, -1.4, { sway: 0.5 });
put(8, PR.heartStick(SEA.aqua, 0.5, 3.0), -4.4, -0.8, { sway: 0.3 }); put(8, PR.heartStick(SEA.mid, 0.5, 3.4), 4.2, -1.0, { sway: 0.3 });

await tick();
// ---- the fill: groups of different garden pieces between the chapters, clearings at the stations -------------------
rnd = P2.rng(202);
const fillHinges = [], flowerSpots = [];
const nearStation = (x, z, m = 0) => ST.some((s) => Math.abs(x - s.x) < 9.5 + m && z > s.z - 9.5 - m && z < s.z + 2.6 + m);
const ph = [rnd() * 6, rnd() * 6, rnd() * 6];
const lush = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.11 + ph[0]) * Math.sin(z * 0.17 + ph[1]) + 0.17 * Math.sin(x * 0.23 + z * 0.13 + ph[2]);
const placed = [], trees = [];
const GROUP = ['roseBush', 'tulips', 'gift', 'lantern', 'tuft', 'pebbles', 'topiary', 'candlesF'];
for (let gz = -34; gz <= 22; gz += 3.2) for (let gx = -164; gx <= 164; gx += 3.2) {
  const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6, l = lush(x, z);
  if (thread.dist(x, z) < 2.2 || l < 0.3 || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2.6)) continue;
  const near = nearStation(x, z), edge = nearStation(x, z, 3);
  if (near) continue;
  placed.push([x, z]);
  if (l > 0.56 && !edge && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > 5)) { trees.push([x, z]); fillHinges.push(stamp('blossom', x, z, { sway: 0.6, scale: 0.9 + rnd() * 0.3 })); continue; }
  const n = 2 + Math.floor(rnd() * 3), used = new Set();
  for (let k = 0; k < n; k++) {
    let kind; do kind = GROUP[Math.floor(rnd() * GROUP.length)]; while (used.has(kind) && used.size < GROUP.length);
    used.add(kind);
    if (edge && (kind === 'topiary' || kind === 'lantern')) kind = 'tuft';
    const a = rnd() * 6.28, rr = 0.6 + rnd() * 1.3, px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr * 0.7;
    if (thread.dist(px, pz) < 1.6 || nearStation(px, pz)) continue;
    const sw = kind === 'tulips' || kind === 'tuft' || kind === 'roseBush' ? 0.6 : 0;
    fillHinges.push(stamp(kind, px, pz, { sway: sw, scale: 0.8 + rnd() * 0.35, yaw: (rnd() - 0.5) * 0.5 }));
    if (kind === 'tulips' || kind === 'roseBush') flowerSpots.push([px, pz]);
  }
}
// a ring of low dressing round every chapter's stage (never in front of the couple)
rnd = P2.rng(404);
const RING = ['tuft', 'tulips', 'roseBush', 'pebbles', 'gift', 'tuft', 'candlesF', 'tulips', 'roseBush', 'tuft', 'pebbles', 'lantern'];
ST.forEach((s, i) => {
  for (let k = 0; k < 16; k++) {
    const a = Math.PI * (0.85 + 1.3 * k / 15) + (rnd() - 0.5) * 0.15, rx = 9.6 + rnd() * 2.2, rz = 6.2 + rnd() * 2;
    const x = s.x + Math.cos(a) * rx, z = s.z - 3.2 - Math.sin(a) * rz * -1;
    if (thread.dist(x, z) < 1.8) continue;
    const kind = RING[(k + i * 5) % RING.length];
    fillHinges.push(stamp(kind, x, z, { sway: kind === 'tuft' || kind === 'tulips' ? 0.6 : 0, scale: 0.75 + rnd() * 0.3 }));
    if (kind === 'tulips' || kind === 'roseBush') flowerSpots.push([x, z]);
  }
});
// big blossoms and bushes in the front row: they overlap the bottom edge, blurred, at every chapter
rnd = P2.rng(303);
ST.forEach((s, i) => {
  for (const [dx, dz, kind, sc] of [[-12, 12, 'blossom', 1.5], [-5, 13.5, 'roseBush', 1.8], [6, 13, 'topiary', 1.6], [13, 11.5, 'blossom', 1.6], [1, 15, 'tulips', 1.9]]) {
    const x = s.x + dx + (rnd() - 0.5) * 3, z = s.z + dz;
    if (thread.dist(x, z) < 2.5) continue;
    fillHinges.push(stamp(kind, x, z, { sway: 0.5, scale: sc }));
  }
});

// ---- light over time, camera path, chapters rising, captions, music ------------------------------------------------
const AZ = ST.map((_, i) => (i % 2 ? 0.1 : -0.1));
const tgtOf = (i) => [ST[i].x, 1.6, ST[i].z - 1.4];
const lerp = (a, b, k) => a + (b - a) * k;
function cam(t) {
  const n = ST.length;
  let tgt, azim, dist, pitch;
  if (t < hs(0)) { tgt = tgtOf(0); azim = AZ[0] - 0.12; dist = 31 + (hs(0) - t) * 1.6; pitch = 46; }
  else if (t >= END) { const k = smootherstep(END, END + OUTRO, t), T = tgtOf(n - 1); tgt = [T[0], T[1] + 1.5 * k, T[2] - 2 * k]; azim = AZ[n - 1] + 0.12 - 0.12 * k; dist = 28 + 20 * k; pitch = 46 + 4 * k; }
  else {
    const i = Math.min(n - 1, Math.floor((t - INTRO) / (HOLD + GLIDE))), tt = t - hs(i);
    if (tt < HOLD) { const u = tt / HOLD; tgt = tgtOf(i); azim = AZ[i] - 0.12 + 0.24 * u; dist = 31 - 3 * u; pitch = 46; }
    else { const k = smootherstep(0, 1, (tt - HOLD) / GLIDE), a = tgtOf(i), b = tgtOf(i + 1), bump = Math.sin(Math.PI * k);
      tgt = [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; azim = lerp(AZ[i] + 0.12, AZ[i + 1] - 0.12, k); dist = lerp(28, 31, k) + 7 * bump; pitch = 46 + 3 * bump; }
  }
  const pr = pitch * Math.PI / 180;
  const pos = [tgt[0] + Math.sin(azim) * Math.cos(pr) * dist, tgt[1] + Math.sin(pr) * dist, tgt[2] + Math.cos(azim) * Math.cos(pr) * dist];
  return { tgt, pos, yaw: azim, dist, pitchDeg: pitch };
}
{ const chk = checkContinuity(cam, { duration: END + OUTRO + 1, fps: 60 }); if (!chk.ok) console.warn('camera path jumps', chk.issues); }

let started = AUTO, t0 = 0, now = 0;
const storyT = () => (started ? now - t0 : 0);
// a chapter jump glides the camera from where it was instead of cutting
let camFrom = null, camBlend = 1, lastCam = null;
const lerp3 = (a, b, k) => a.map((v, n) => v + (b[n] - v) * k);
H.setCameraController((time, dt, ctx) => {
  let c = cam(storyT());
  if (camBlend < 1 && camFrom) {
    camBlend = Math.min(1, camBlend + dt / 1.8);
    const k = camBlend * camBlend * (3 - 2 * camBlend);
    c = { pos: lerp3(camFrom.pos, c.pos, k), tgt: lerp3(camFrom.tgt, c.tgt, k) };
  }
  lastCam = { pos: [...c.pos], tgt: [...c.tgt] };
  // a tall phone screen sees a thin slice of the 16:9 framing: pull back so both of them stay in frame (about ±6.5 wide)
  const asp = ctx.camera.aspect || (innerWidth / innerHeight);
  const back = Math.max(1, 0.95 / asp);
  const pos = back > 1 ? c.pos.map((v, n) => c.tgt[n] + (v - c.tgt[n]) * back) : c.pos;
  ctx.target.set(...c.tgt); ctx.camera.position.set(...pos); ctx.camera.lookAt(ctx.target);
  ctx.setFocus(c.tgt[0], 1.4, c.tgt[2] + 1.2);
  ctx.fitShadow(ctx.lights, ctx.target);
});

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const bump = (i, t) => sm(hs(i) - GLIDE * 0.9, hs(i) - 0.2, t) * (1 - sm(hs(i) + HOLD + 0.2, hs(i) + HOLD + GLIDE * 0.9, t));
let lastMood = '';
function lightAt(t) {
  const night = bump(2, t), spooky = bump(7, t), gold = sm(hs(8) - GLIDE * 0.9, hs(8) - 0.2, t);
  let key;
  if (spooky > 0.001) { H.mixMood('day', 'spooky', spooky * 0.92); key = 's' + spooky.toFixed(3); }
  else if (night > 0.001) { H.mixMood('day', 'night', night * 0.85); key = 'n' + night.toFixed(3); }
  else if (gold > 0.001) { H.mixMood('day', 'golden', gold * 0.35); key = 'g' + gold.toFixed(3); }
  else key = 'd';
  if (key === 'd' && lastMood !== 'd') H.mixMood('day', 'day', 0);
  lastMood = key;
  return Math.max(night, spooky);
}

// life
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 52, wind: [0.9, 0.4], box: { w: 12, d: 10, h: 4.5 } });
life.fallers({ count: 55, cut: 'petal', colors: ['#f3c2bb', '#fbeee6', '#e9a3a3', '#f6e6d8'], size: [0.08, 0.13], land: 10 });
life.flyers({ count: 9, colors: ['#fff6e0', '#f3c2bb', '#c9d6ec', '#f6c64a'], size: 0.16, anchors: flowerSpots.slice(0, 60), roam: 1.6 });
life.flock({ size: 5, height: 4.2, every: 16, colors: ['#fbf8f2', '#f2eee6'] });
life.motes({ count: 40, colors: ['#ffe9a0', '#fff4c8'], glow: 1.6, rise: 0.05, height: [0.5, 3.5], day: 0, night: 1 });
const confetti = life.bursts({ capacity: 260, colors: ['#e2b04a', C.thread, '#fbf5ea', '#c9d6ec', '#f3c2bb'], size: [0.1, 0.16] });
life.reset(H.target);
H.onRestart(() => life.reset(H.target));

// chapters rising (my own cue list on story time, so the reader's click starts the film)
const UI = { cap: document.getElementById('cap'), ch: document.getElementById('capCh'), tx: document.getElementById('capTx'), tag: document.getElementById('tag'), dots: document.getElementById('dots'), end: document.getElementById('end'), intro: document.getElementById('intro'), mute: document.getElementById('mute'), endPaper: document.querySelector('#end .paper') };
ST.forEach(() => UI.dots.appendChild(document.createElement('i')));
if (CAPTURE) document.body.classList.add('capture');
let raised = new Set(), fillUp = false, capIdx = -1, booms = 0;
function raise(i) {
  raised.add(i);
  const hs0 = ST[i].pieces.slice().sort((a, b) => b.z - a.z);
  hs0.forEach((h, k) => H.fold(h, true, 0.05 + k * 0.07));
}
function showCap(i) {
  if (i === capIdx) return; capIdx = i;
  if (i < 0) { UI.cap.classList.remove('on'); return; }
  UI.cap.classList.remove('on');
  if (CAPTURE) { UI.ch.textContent = ST[i].t; UI.tx.textContent = ST[i].s; }
  else setTimeout(() => { if (capIdx !== i) return; UI.ch.textContent = ST[i].t; UI.tx.textContent = ST[i].s; UI.cap.classList.add('on'); }, 260);
  [...UI.dots.children].forEach((d, k) => d.classList.toggle('on', k <= i));
}
H.onStep((time, dt) => {
  now = time;
  const t = storyT();
  if (!fillUp && time > 0.2) { fillUp = true; fillHinges.forEach((h, k) => h.set(1, 0.1 + (k % 40) * 0.03)); }
  if (started) {
    ST.forEach((s, i) => { if (!raised.has(i) && t >= (i === 0 ? 0.6 : hs(i) - 1.2)) raise(i); });
    let ci = -1; ST.forEach((s, i) => { if (t >= hs(i) + 0.15 && t < hs(i) + HOLD - 0.1) ci = i; });
    if (t >= END) ci = -1;
    showCap(ci);
    if (t >= hs(8) + 1.0 && booms < 3 && t >= hs(8) + 1.0 + booms * 1.6) {
      const s = ST[8]; confetti.spawn([s.x + (booms - 1) * 2.4, 6.5, s.z - 1], { count: 80, speed: [1.6, 3.0], upBoost: 1.4, life: [2.2, 3.4] }); booms++;
      if (booms === 1) music.chime([72, 76, 79, 84, 88]);
    }
    UI.end.classList.toggle('show', t > END + 1.8);
    if (CAPTURE) {   // the caption folds down and the end card rises on the story clock
      let k = 0;
      if (ci >= 0) { const a0 = hs(ci) + 0.15, a1 = hs(ci) + HOLD - 0.1; k = Math.min(sm(a0 + 0.26, a0 + 0.8, t), 1 - sm(a1 - 0.35, a1, t)); }
      UI.cap.style.opacity = k > 0.02 ? Math.min(1, k * 3) : 0;
      UI.cap.style.transform = `translateX(-50%) perspective(900px) rotateX(${-92 * (1 - k)}deg)`;
      const e = sm(END + 1.8, END + 2.9, t);
      UI.end.style.opacity = e; UI.endPaper.style.transform = `perspective(900px) rotateX(${88 * (1 - e)}deg)`;
    }
  }
  const nightK = lightAt(t);
  life.setNight(nightK);
  life.update(dt, H.target);
});

// music: a gentle felt-piano waltz of C - G - Am - F, started by the reader's click
const bar = (chord, bass, mel) => ({ beats: 4, chord, bass: [[0, bass], [2, bass + 7]], melody: mel });
const BARS = [
  bar([60, 64, 67], 48, [[0, 76], [1, 74], [2, 72], [3, 74]]),
  bar([59, 62, 67], 43, [[0, 74], [1.5, 71], [2, 67], [3, 71]]),
  bar([57, 60, 64], 45, [[0, 72], [1, 76], [2, 79], [3, 77]]),
  bar([53, 57, 60], 41, [[0, 77], [1, 76], [2, 72], [3.5, 74]]),
  bar([60, 64, 67], 48, [[0, 76], [1, 79], [2, 84], [3, 83]]),
  bar([59, 62, 67], 43, [[0, 81], [1, 79], [2, 74], [3, 76]]),
  bar([57, 60, 64], 45, [[0, 72], [1.5, 76], [2, 77], [3, 76]]),
  bar([53, 57, 60, 65], 41, [[0, 72], [2, 72]]),
];
const music = new FeltPianoPlayer({ bpm: 70, gain: 0.5, bars: BARS });
// the same waltz offline for the video export (capture.py --audio), with the wedding chime as bells
H.setMusicRenderer((sec, sr, from) => renderScoreOffline({
  bpm: 70, gain: 0.5, bars: BARS,
  bells: [72, 76, 79, 84, 88].map((midi, k) => ({ t: hs(8) + 1.0 + k * 0.18, midi, vel: 0.7 })),
}, sec, { sampleRate: sr, from }));
let muted = false;
function begin() {
  if (started) return;
  started = true; t0 = now;
  UI.intro.style.opacity = 0; setTimeout(() => UI.intro.remove(), 800);
  UI.tag.classList.add('show'); UI.dots.classList.add('show'); UI.mute.style.display = 'flex';
  try { music.unlock(); music.start(); } catch (e) { console.warn(e); }
}
if (AUTO) { UI.intro.remove(); UI.tag.classList.add('show'); UI.dots.classList.add('show'); }
if (!AUTO) { document.getElementById('go').addEventListener('click', (e) => { e.stopPropagation(); begin(); }); UI.intro.addEventListener('click', begin); }
document.getElementById('again').addEventListener('click', () => {
  UI.end.classList.remove('show');
  ST.forEach((s, i) => { if (i) s.pieces.forEach((h) => h.set(0, 0)); });
  raised = new Set([0]); capIdx = -2; booms = 0; t0 = now - INTRO + 0.4;
});
// click a page dot to jump straight to that chapter
function jumpTo(i) {
  if (!started) begin();
  UI.end.classList.remove('show');
  ST.forEach((s, k) => {
    if (k > i && raised.has(k)) { s.pieces.forEach((h) => h.set(0, 0)); raised.delete(k); }
    if (k <= i && !raised.has(k)) raise(k);
  });
  if (i < 8) booms = 0;
  capIdx = -2; t0 = now - hs(i) - 0.2;
  if (lastCam) { camFrom = lastCam; camBlend = 0; }
}
[...UI.dots.children].forEach((d, k) => {
  d.title = ST[k].t;
  d.addEventListener('pointerdown', (e) => e.stopPropagation());
  d.addEventListener('click', (e) => { e.stopPropagation(); jumpTo(k); });
});
UI.mute.addEventListener('click', () => { muted = !muted; music.setMuted(muted); UI.mute.style.opacity = muted ? 0.5 : 1; });

H.onRestart(() => { [...UI.dots.children].forEach((d) => d.classList.remove('on')); raised = new Set(); fillUp = false; booms = 0; capIdx = -2; now = 0; if (AUTO) t0 = 0; lastMood = 'x'; });
window.__story = { ST, hs, END, cam };
H.start();
if (GO) { GO.textContent = '▶ 翻开故事'; GO.disabled = false; UI.intro.classList.add('ready'); }
