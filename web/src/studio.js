/* ===================== Reel engine (canvas) =====================
   Same JSON as the repo's videos/<slug>.json. Draws every frame on a 1080x1920 canvas
   (x2 for 4K) and encodes it in the phone's own browser. */
const W = 1080, H = 1920, SAFE = { top: 230, bottom: 470, left: 72, right: 150 };
const CW = W - SAFE.left - SAFE.right, CX = SAFE.left + CW / 2, CAP_Y = 1352;
const JAK = '"Plus Jakarta Sans", Inter, sans-serif', INTER = 'Inter, sans-serif', MONO = '"JetBrains Mono", monospace', SERIF = '"Playfair Display", Georgia, serif';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgba = (h, a) => { if (!h || h[0] !== '#') return h; const [r, g, b] = hexRgb(h); return `rgba(${r},${g},${b},${a})`; };
const lum = (h) => { const c = hexRgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const EASE = {
  cubic: (t) => 1 - (1 - t) ** 3,
  back: (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; },
  elastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 2 ** (-9 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3.2) + 1),
  quint: (t) => 1 - (1 - t) ** 5,
};
const MOTIONS = {
  smooth: { ease: EASE.cubic, dur: 0.75, stagger: 0.12, punch: 0.03, tr: ['blur-fade', 'slide-up', 'zoom'] },
  punchy: { ease: EASE.back, dur: 0.5, stagger: 0.08, punch: 0.09, tr: ['zoom', 'wipe', 'slide-up'] },
  bouncy: { ease: EASE.elastic, dur: 0.9, stagger: 0.1, punch: 0.06, tr: ['slide-left', 'zoom', 'slide-up'] },
  snappy: { ease: EASE.quint, dur: 0.38, stagger: 0.06, punch: 0.05, tr: ['wipe', 'slide-left', 'zoom'] },
};
const BGS = ['orbs', 'mesh', 'rays', 'waves', 'bokeh', 'grid', 'aurora'];

const THEMES = {
  'luxury-white-gold': { dark: false, bg: ['#FFFFFF', '#FBFCFE', '#F2F5FB'], orbs: ['#2563EB', '#D97706', '#1E3A8A'], orbA: 0.11, pattern: 'dots', text: '#0B1533', sub: '#475569', accent: '#1D4ED8', accent2: '#D97706', power: '#B45309', danger: '#DC2626', success: '#059669', card: 'soft', radius: 40, btn: ['#1D4ED8', '#1E3A8A'], btnText: '#FFFFFF', head: [JAK, 800, false], cap: ['pill', 'rgba(11,21,51,0.92)', '#FFFFFF', '#FBBF24'], motion: 'smooth', bgs: ['orbs', 'rays', 'mesh'], glow: false },
  'apple-minimal': { dark: false, bg: ['#F5F5F7', '#FFFFFF'], orbs: ['#A1A1AA', '#E4E4E7', '#D4D4D8'], orbA: 0.16, pattern: 'none', text: '#1D1D1F', sub: '#6E6E73', accent: '#0071E3', accent2: '#1D1D1F', power: '#0071E3', danger: '#FF3B30', success: '#34C759', card: 'solid', radius: 44, btn: ['#1D1D1F', '#000000'], btnText: '#FFFFFF', head: [JAK, 800, false], cap: ['bare', 'transparent', '#1D1D1F', '#0071E3'], motion: 'smooth', bgs: ['orbs', 'mesh', 'waves'], glow: false },
  'viral-dark-neon': { dark: true, bg: ['#1B1F3B', '#0B0D17', '#05060B'], radial: true, orbs: ['#22D3EE', '#A855F7', '#6366F1'], orbA: 0.24, pattern: 'lines', text: '#F8FAFC', sub: '#A5B4FC', accent: '#22D3EE', accent2: '#A855F7', power: '#22D3EE', danger: '#F43F5E', success: '#4ADE80', card: 'glassDark', radius: 36, btn: ['#22D3EE', '#A855F7'], btnText: '#05060B', head: [JAK, 800, true], cap: ['box', 'rgba(5,6,11,0.82)', '#F8FAFC', '#22D3EE'], motion: 'punchy', bgs: ['grid', 'rays', 'aurora', 'orbs'], glow: true },
  'bold-creator': { dark: true, bg: ['#0A0A0A', '#141414'], orbs: ['#FACC15', '#FDE047', '#EAB308'], orbA: 0.1, pattern: 'lines', text: '#FFFFFF', sub: '#D4D4D4', accent: '#FACC15', accent2: '#FFFFFF', power: '#FACC15', danger: '#EF4444', success: '#FACC15', card: 'brutal', radius: 20, btn: ['#FACC15', '#EAB308'], btnText: '#0A0A0A', head: [JAK, 800, true], cap: ['box', '#FACC15', '#0A0A0A', '#B91C1C'], motion: 'snappy', bgs: ['grid', 'rays', 'waves'], glow: false },
  'festive-premium': { dark: true, bg: ['#3B0A12', '#1A0508', '#0D0204'], radial: true, orbs: ['#F59E0B', '#DC2626', '#FDE68A'], orbA: 0.22, pattern: 'dots', text: '#FFF7ED', sub: '#FCD9A8', accent: '#F59E0B', accent2: '#DC2626', power: '#FBBF24', danger: '#F87171', success: '#34D399', card: 'glassWarm', radius: 40, btn: ['#FBBF24', '#D97706'], btnText: '#1A0508', head: [JAK, 800, false], cap: ['pill', 'rgba(26,5,8,0.85)', '#FFF7ED', '#FBBF24'], motion: 'bouncy', bgs: ['bokeh', 'rays', 'orbs'], glow: true },
  'saas-glass': { dark: false, bg: ['#EEF2FF', '#F8FAFC', '#ECFEFF'], orbs: ['#6366F1', '#06B6D4', '#8B5CF6'], orbA: 0.22, pattern: 'dots', text: '#111827', sub: '#4B5563', accent: '#4F46E5', accent2: '#06B6D4', power: '#4F46E5', danger: '#E11D48', success: '#10B981', card: 'glassLight', radius: 36, btn: ['#4F46E5', '#06B6D4'], btnText: '#FFFFFF', head: [JAK, 800, false], cap: ['pill', 'rgba(255,255,255,0.9)', '#111827', '#4F46E5'], motion: 'smooth', bgs: ['mesh', 'grid', 'orbs', 'aurora'], glow: false },
  'sunset-pop': { dark: false, bg: ['#FFF1E6', '#FFE4EC', '#F3E8FF'], orbs: ['#FB7185', '#F97316', '#A855F7'], orbA: 0.24, pattern: 'none', text: '#2A0E2E', sub: '#6B3A5E', accent: '#E11D74', accent2: '#F97316', power: '#E11D74', danger: '#DC2626', success: '#16A34A', card: 'glassLight', radius: 48, btn: ['#F97316', '#E11D74', '#A855F7'], btnText: '#FFFFFF', head: [JAK, 800, false], cap: ['box', '#2A0E2E', '#FFFFFF', '#FDBA74'], motion: 'bouncy', bgs: ['mesh', 'bokeh', 'waves'], glow: false },
  'emerald-fintech': { dark: true, bg: ['#053B2F', '#03211B', '#010F0C'], radial: true, orbs: ['#10B981', '#34D399', '#0EA5E9'], orbA: 0.2, pattern: 'lines', text: '#ECFDF5', sub: '#A7F3D0', accent: '#34D399', accent2: '#0EA5E9', power: '#6EE7B7', danger: '#FB7185', success: '#34D399', card: 'glassGreen', radius: 32, btn: ['#34D399', '#059669'], btnText: '#022C22', head: [JAK, 800, false], cap: ['pill', 'rgba(1,15,12,0.85)', '#ECFDF5', '#6EE7B7'], motion: 'smooth', bgs: ['aurora', 'grid', 'orbs', 'waves'], glow: true },
};
const THEME_IDS = Object.keys(THEMES);
const FONTS = { bold: [JAK, 800], clean: [INTER, 700], tech: [MONO, 800], classic: [SERIF, 700] };

function cardStyle(kind, th, r) {
  const a = th.accent;
  const K = {
    soft: { fill: 'rgba(255,255,255,0.92)', stroke: 'rgba(15,23,42,0.08)', sw: 2, sh: ['rgba(15,23,42,0.12)', 50, 22] },
    solid: { fill: th.dark ? '#16181F' : '#FFFFFF', stroke: th.dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)', sw: 2, sh: [th.dark ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.1)', 46, 18] },
    glassDark: { fill: 'rgba(17,20,40,0.74)', stroke: 'rgba(165,180,252,0.22)', sw: 2, sh: ['rgba(0,0,0,0.55)', 50, 20] },
    glassWarm: { fill: 'rgba(60,12,20,0.72)', stroke: 'rgba(251,191,36,0.38)', sw: 2, sh: ['rgba(0,0,0,0.5)', 50, 20] },
    glassGreen: { fill: 'rgba(6,48,38,0.7)', stroke: 'rgba(52,211,153,0.25)', sw: 2, sh: ['rgba(0,0,0,0.5)', 50, 20] },
    glassLight: { fill: 'rgba(255,255,255,0.68)', stroke: 'rgba(255,255,255,0.95)', sw: 2, sh: [rgba(a, 0.16), 44, 16] },
    glass: th.dark ? { fill: 'rgba(255,255,255,0.08)', stroke: 'rgba(255,255,255,0.16)', sw: 2, sh: ['rgba(0,0,0,0.5)', 50, 20] } : { fill: 'rgba(255,255,255,0.62)', stroke: 'rgba(255,255,255,0.9)', sw: 2, sh: [rgba(a, 0.16), 44, 16] },
    outline: { fill: th.dark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.25)', stroke: rgba(a, 0.7), sw: 3, sh: null },
    brutal: { fill: th.dark ? '#171717' : '#FFFFFF', stroke: a, sw: 4, sh: null, solid: a },
  }[kind] || {};
  return { ...K, r };
}

function applyStyle(base, st, rnd) {
  const t = JSON.parse(JSON.stringify(base));
  if (!st) return t;
  const ok = (h) => typeof h === 'string' && /^#[0-9a-fA-F]{6}$/.test(h);
  if (st.background) {
    const b = (Array.isArray(st.background) ? st.background : [st.background]).filter(ok);
    if (b.length) {
      t.bg = b; t.radial = b.length > 2 && rnd() > 0.5;
      t.dark = b.reduce((s, c) => s + lum(c), 0) / b.length < 0.3;
      if (!ok(st.text)) t.text = t.dark ? '#F8FAFC' : '#0F172A';
      if (!ok(st.subtext)) t.sub = t.dark ? 'rgba(248,250,252,0.72)' : 'rgba(15,23,42,0.66)';
      if (!st.cards) t.card = 'glass';
      t.cap = t.dark ? ['pill', 'rgba(0,0,0,0.72)', '#FFFFFF', t.cap[3]] : ['pill', 'rgba(255,255,255,0.92)', t.text, t.cap[3]];
    }
  }
  if (ok(st.text)) t.text = st.text;
  if (ok(st.subtext)) t.sub = st.subtext;
  if (ok(st.accent)) {
    const a2 = ok(st.accent2) ? st.accent2 : st.accent, hi = ok(st.highlight) ? st.highlight : st.accent;
    Object.assign(t, { accent: st.accent, power: hi, orbs: [st.accent, a2, hi], btn: [st.accent, a2], btnText: lum(st.accent) > 0.45 ? '#0A0A0A' : '#FFFFFF' });
    t.cap[3] = hi;
  }
  if (ok(st.accent2)) t.accent2 = st.accent2;
  if (ok(st.highlight)) { t.power = st.highlight; t.cap[3] = st.highlight; }
  if (FONTS[st.font]) t.head = [...FONTS[st.font], t.head[2]];
  if (typeof st.uppercase === 'boolean') t.head[2] = st.uppercase;
  if (st.cards) t.card = st.cards;
  if (st.corners) t.radius = { sharp: 12, soft: t.radius, round: 52 }[st.corners] ?? t.radius;
  if (typeof st.glow === 'boolean') t.glow = st.glow;
  if (st.pattern) t.pattern = st.pattern;
  if (st.captions) {
    const c = st.captions;
    t.cap = [c, c === 'bare' ? 'transparent' : t.dark ? 'rgba(0,0,0,0.72)' : c === 'box' ? t.text : 'rgba(255,255,255,0.92)', c === 'bare' ? t.text : t.dark || c === 'box' ? '#FFFFFF' : t.text, t.cap[3]];
  }
  if (BGS.includes(st.bg)) t.bgs = [st.bg];
  if (MOTIONS[st.motion]) t.motion = st.motion;
  return t;
}

/* ---------- text ---------- */
function richWords(text, upper) {
  const out = []; let power = false;
  for (const raw of String(text || '').replace(/\s+/g, ' ').trim().split(' ')) {
    if (!raw) continue;
    const opens = raw.startsWith('*'), closes = /\*[.,!?…:;"'”)]*$/.test(raw) && !(opens && raw === '*');
    if (opens) power = true;
    let w = raw.replace(/\*/g, '');
    if (upper) w = w.toUpperCase();
    if (w) out.push({ w, power });
    if (closes) power = false;
  }
  return out;
}
const plain = (s) => String(s || '').replace(/\*/g, '');
function layout(ctx, words, font, maxW) {
  ctx.font = font;
  const sp = ctx.measureText(' ').width, lines = []; let line = [], lw = 0;
  for (const wd of words) {
    const ww = ctx.measureText(wd.w).width;
    if (line.length && lw + sp + ww > maxW) { lines.push({ words: line, width: lw }); line = []; lw = 0; }
    lw += (line.length ? sp : 0) + ww; line.push({ ...wd, width: ww });
  }
  if (line.length) lines.push({ words: line, width: lw });
  return { lines, sp };
}
function fit(ctx, words, fam, weight, maxW, maxLines, size, min) {
  for (let s = size; s >= min; s -= 4) {
    const L = layout(ctx, words, `${weight} ${s}px ${fam}`, maxW);
    if (L.lines.length <= maxLines && L.lines.every((l) => l.width <= maxW)) return { ...L, size: s };
  }
  const L = layout(ctx, words, `${weight} ${min}px ${fam}`, maxW); return { ...L, size: min };
}
/* draws rich text; anim(i) → {a, dy, s} per word index (optional) */
function drawText(ctx, R, L, x, y, opt = {}) {
  const { align = 'center', color = R.th.text, power = R.th.power, lh = 1.08, anim, fam = R.th.head[0], weight = R.th.head[1], underline = false } = opt;
  const size = L.size, lineH = size * lh; let idx = 0;
  ctx.textBaseline = 'alphabetic';
  L.lines.forEach((ln, li) => {
    let cx = align === 'center' ? x - ln.width / 2 : x;
    const by = y + li * lineH + size * 0.8;
    for (const wd of ln.words) {
      const A = anim ? anim(idx) : { a: 1, dy: 0, s: 1 };
      if (A.a > 0.001) {
        ctx.save(); ctx.globalAlpha *= A.a;
        ctx.translate(cx + wd.width / 2, by + A.dy - size * 0.3); ctx.scale(A.s, A.s); ctx.translate(-(cx + wd.width / 2), -(by - size * 0.3));
        ctx.font = `${weight} ${size}px ${fam}`; ctx.fillStyle = wd.power ? power : color;
        if (wd.power && R.th.glow) { ctx.shadowColor = rgba(power, 0.6); ctx.shadowBlur = 30; }
        ctx.fillText(wd.w, cx, by);
        ctx.shadowBlur = 0;
        if (wd.power && underline) { ctx.fillStyle = rgba(power, 0.85); const u = clamp(A.u ?? 1); rr(ctx, cx, by + size * 0.12, wd.width * u, Math.max(6, size * 0.07), 4); ctx.fill(); }
        ctx.restore();
      }
      cx += wd.width + L.sp; idx++;
    }
  });
  return L.lines.length * lineH;
}

/* ---------- shapes ---------- */
function rr(ctx, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function grad(ctx, cols, x, y, w, h) { const g = ctx.createLinearGradient(x, y, x + w, y + h); cols.forEach((c, i) => g.addColorStop(cols.length === 1 ? 0 : i / (cols.length - 1), c)); return g; }
function card(ctx, R, x, y, w, h, r) {
  const c = cardStyle(R.th.card, R.th, r ?? R.th.radius);
  if (c.solid) { ctx.fillStyle = c.solid; rr(ctx, x + 10, y + 10, w, h, c.r); ctx.fill(); }
  if (c.sh) { ctx.shadowColor = c.sh[0]; ctx.shadowBlur = c.sh[1]; ctx.shadowOffsetY = c.sh[2]; }
  ctx.fillStyle = c.fill; rr(ctx, x, y, w, h, c.r); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  if (c.stroke) { ctx.lineWidth = c.sw; ctx.strokeStyle = c.stroke; ctx.stroke(); }
}
const PATHS = {};
function icon(ctx, name, cx, cy, size, color, sw = 2.3) {
  const list = ICON_PATHS[name] || ICON_PATHS.sparkles;
  const ps = PATHS[name] || (PATHS[name] = list.map((d) => new Path2D(d)));
  ctx.save(); ctx.translate(cx - size / 2, cy - size / 2); ctx.scale(size / 24, size / 24);
  ctx.lineWidth = sw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = color;
  ps.forEach((p) => ctx.stroke(p)); ctx.restore();
}
function badgeIcon(ctx, R, name, cx, cy, size, p = 1) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(p, p); ctx.rotate((1 - p) * -0.4);
  if (R.th.glow) { ctx.shadowColor = rgba(R.th.accent, 0.7); ctx.shadowBlur = 50; } else { ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; }
  ctx.fillStyle = grad(ctx, R.th.btn, -size / 2, -size / 2, size, size); rr(ctx, -size / 2, -size / 2, size, size, size * 0.3); ctx.fill();
  ctx.shadowColor = 'transparent';
  icon(ctx, name, 0, 0, size * 0.5, R.th.btnText, 2.4); ctx.restore();
}
function pill(ctx, R, text, cx, y, o = {}) {
  const fs = o.size || 30, fam = o.fam || INTER;
  ctx.font = `700 ${fs}px ${fam}`;
  const label = o.upper === false ? text : text.toUpperCase();
  const tw = ctx.measureText(label).width + (o.icon ? fs * 1.3 : 0), w = tw + fs * 1.6, h = fs * 2;
  const x = o.left ? cx : cx - w / 2;
  ctx.fillStyle = o.bg || (R.th.dark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.06)'); rr(ctx, x, y, w, h, h / 2); ctx.fill();
  if (o.border) { ctx.strokeStyle = o.border; ctx.lineWidth = 2; ctx.stroke(); }
  let tx = x + fs * 0.8;
  if (o.icon) { icon(ctx, o.icon, tx + fs * 0.45, y + h / 2, fs * 0.95, o.color || R.th.sub, 2.6); tx += fs * 1.3; }
  ctx.fillStyle = o.color || R.th.sub; ctx.textBaseline = 'middle'; ctx.fillText(label, tx, y + h / 2 + 1); ctx.textBaseline = 'alphabetic';
  return { w, h };
}

/* ---------- timeline ---------- */
const MIN = { 'hook-slam': 2.4, 'problem-callout': 3, 'feature-cards': 3, 'mockup-showcase': 3.2, 'offer-price-reveal': 3.6, 'steps-timeline': 3, 'cta-outro': 4 };
const words = (s) => plain(s).replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
function autoSec(sc) {
  if (sc.duration) return +sc.duration;
  let m = MIN[sc.type] || 3;
  if (sc.type === 'feature-cards') m = 1.6 + (sc.items || []).length * 0.55;
  if (sc.type === 'steps-timeline') m = 1.6 + (sc.steps || []).length * 0.75;
  return Math.min(8, Math.max(m, words(sc.say).length * 0.34 + 0.7));
}
function buildTimeline(cfg, voiceSec) {
  const fps = cfg.fps || 30, ov = Math.round(fps * 0.4);
  let secs = cfg.scenes.map(autoSec);
  if (voiceSec) { // stretch / squeeze scenes so the reel ends just after the voice
    const spoken = cfg.scenes.map((s) => Math.max(1, words(s.narration || s.say).length));
    const tot = spoken.reduce((a, b) => a + b, 0), target = voiceSec + 0.35 + 0.9;
    secs = spoken.map((n, i) => Math.max(i === 0 ? 1.6 : 2, (n / tot) * target));
    const sum = secs.reduce((a, b) => a + b, 0); secs = secs.map((s) => (s * target) / sum);
  }
  let t = 0;
  const scenes = secs.map((s) => { const d = Math.round(s * fps); const r = { start: t, end: t + d }; t += d; return r; });
  const lines = [];
  cfg.scenes.forEach((sc, i) => {
    const ws = richWords(sc.say, false); if (!ws.length) return;
    const a = scenes[i].start + Math.round(fps * 0.18), b = scenes[i].end - Math.round(fps * 0.22);
    const wt = ws.map((w) => w.w.length + 2.5), sum = wt.reduce((x, y) => x + y, 0);
    let cur = a, line = [];
    const flush = () => { if (line.length) lines.push({ start: line[0].start, end: line[line.length - 1].end, words: line }); line = []; };
    ws.forEach((w, k) => {
      const len = ((b - a) * wt[k]) / sum, cw = { ...w, start: Math.round(cur), end: Math.round(cur + len) }; cur += len;
      const chars = line.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
      if (line.length >= 3 || (line.length && chars > 18)) flush();
      line.push(cw); if (/[.,!?…]$/.test(w.w)) flush();
    });
    flush();
  });
  return { fps, ov, total: t, scenes, lines };
}

/* ---------- prepare a reel ---------- */
function prepare(cfg, opts = {}) {
  if (!cfg || !Array.isArray(cfg.scenes) || !cfg.scenes.length) throw new Error('JSON mein "scenes" list nahi mili.');
  const slug = String(cfg.slug || cfg.title || 'reel').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'reel';
  const seed = hash(slug) + (opts.shuffle || 0) * 7919;
  const rnd = rng(seed);
  const tid = THEMES[cfg.theme] ? cfg.theme : THEME_IDS[seed % THEME_IDS.length];
  const th = applyStyle(THEMES[tid], cfg.style, rnd);
  if (opts.shuffle) { th.motion = cfg.style?.motion && MOTIONS[cfg.style.motion] ? cfg.style.motion : Object.keys(MOTIONS)[Math.floor(rnd() * 4)]; }
  const bg = th.bgs.length === 1 ? th.bgs[0] : th.bgs[Math.floor(rnd() * th.bgs.length)];
  const M = MOTIONS[th.motion];
  const trOff = Math.floor(rnd() * 3);
  const trs = cfg.scenes.map((s, i) => s.transition || cfg.transition || M.tr[(i + trOff) % M.tr.length]);
  const tl = buildTimeline(cfg, opts.voiceSec);
  const orbs = th.orbs.map((c, i) => ({ c, x: 0.15 + rnd() * 0.7, y: 0.12 + rnd() * 0.76, r: 420 + rnd() * 320, sp: 0.15 + rnd() * 0.25, ph: rnd() * 6.28 }));
  const parts = Array.from({ length: 26 }, () => ({ x: rnd() * W, y: rnd() * H, r: 2 + rnd() * 5, sp: 8 + rnd() * 26, ph: rnd() * 6.28, c: th.orbs[Math.floor(rnd() * th.orbs.length)] }));
  const bokeh = Array.from({ length: 14 }, () => ({ x: rnd() * W, y: rnd() * H, r: 40 + rnd() * 120, sp: 6 + rnd() * 16, ph: rnd() * 6.28, c: th.orbs[Math.floor(rnd() * th.orbs.length)] }));
  const hookAlign = rnd() > 0.6 ? 'left' : 'center';
  return { cfg: { ...cfg, slug }, slug, tid, th, M, bg, trs, tl, orbs, parts, bokeh, hookAlign, rnd };
}

/* ---------- background ---------- */
function drawBg(ctx, R, f) {
  const th = R.th, t = f / R.tl.fps;
  let g;
  if (th.radial) { g = ctx.createRadialGradient(W * 0.5, H * 0.05, 0, W * 0.5, H * 0.4, H * 1.05); } else g = ctx.createLinearGradient(0, 0, W * 0.25, H);
  th.bg.forEach((c, i) => g.addColorStop(th.bg.length === 1 ? 0 : i / (th.bg.length - 1), c));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const A = th.orbA ?? 0.2, aM = th.dark ? 1 : 0.85;
  const blob = (x, y, r, c, a) => { const gg = ctx.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, rgba(c, a)); gg.addColorStop(0.45, rgba(c, a * 0.45)); gg.addColorStop(1, rgba(c, 0)); ctx.fillStyle = gg; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); };
  if (R.bg === 'orbs' || R.bg === 'mesh') {
    const k = R.bg === 'mesh' ? 1.7 : 1;
    R.orbs.forEach((o) => blob(o.x * W + Math.sin(t * o.sp + o.ph) * 120, o.y * H + Math.cos(t * o.sp * 0.8 + o.ph) * 160, o.r * k, o.c, A * (R.bg === 'mesh' ? 1.35 : 1) * aM));
  }
  if (R.bg === 'rays') {
    blob(W * 0.5, -60, 900, th.accent, A * 1.1);
    ctx.save(); ctx.translate(W / 2, -120); ctx.rotate(t * 0.05);
    for (let i = 0; i < 14; i++) { ctx.rotate((Math.PI * 2) / 14); ctx.fillStyle = rgba(i % 2 ? th.accent : th.accent2.startsWith('#') ? th.accent2 : th.accent, A * 0.35); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, 2400); ctx.lineTo(90, 2400); ctx.fill(); }
    ctx.restore();
  }
  if (R.bg === 'waves') {
    R.orbs.forEach((o, i) => {
      ctx.fillStyle = rgba(o.c, A * 0.55 * aM); ctx.beginPath(); const base = H * (0.7 + i * 0.08);
      ctx.moveTo(0, H); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, base + Math.sin(x / (180 + i * 40) + t * (0.8 + i * 0.3) + o.ph) * (40 + i * 10));
      ctx.lineTo(W, H); ctx.fill();
    });
    blob(W * 0.8, H * 0.15, 520, th.accent, A * 0.8);
  }
  if (R.bg === 'bokeh') R.bokeh.forEach((b) => { const y = (b.y - t * b.sp * 6 + H * 2) % (H + 300) - 150; blob(b.x + Math.sin(t * 0.5 + b.ph) * 30, y, b.r, b.c, A * 1.3 * aM); });
  if (R.bg === 'aurora') {
    R.orbs.forEach((o, i) => {
      ctx.save(); ctx.globalAlpha = A * 1.4 * aM; ctx.fillStyle = grad(ctx, [rgba(o.c, 0), rgba(o.c, 0.9), rgba(o.c, 0)], 0, 0, 0, 500);
      ctx.beginPath(); const y0 = H * (0.12 + i * 0.13);
      ctx.moveTo(0, y0); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, y0 + Math.sin(x / 260 + t * 0.6 + o.ph) * 90);
      for (let x = W; x >= 0; x -= 30) ctx.lineTo(x, y0 + 260 + Math.sin(x / 200 + t * 0.5 + o.ph) * 70);
      ctx.translate(0, y0 - 100); ctx.fill(); ctx.restore();
    });
  }
  if (R.bg === 'grid') {
    blob(W * 0.5, H * 0.35, 800, th.accent, A * 0.9 * aM);
    ctx.save(); ctx.strokeStyle = rgba(th.accent, th.dark ? 0.22 : 0.16); ctx.lineWidth = 2;
    const hz = H * 0.66, off = (t * 60) % 80;
    for (let i = 0; i < 22; i++) { const y = hz + ((i * 80 + off) ** 1.35) / 9; if (y > H) break; ctx.globalAlpha = clamp((y - hz) / 400); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.globalAlpha = 1; for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 22, hz); ctx.lineTo(W / 2 + i * 260, H); ctx.stroke(); }
    ctx.restore();
  }
  if (th.pattern === 'dots') { ctx.fillStyle = th.dark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)'; for (let y = 20; y < H; y += 44) for (let x = 20; x < W; x += 44) ctx.fillRect(x, y, 3, 3); }
  if (th.pattern === 'lines' && R.bg !== 'grid') { ctx.strokeStyle = th.dark ? 'rgba(255,255,255,0.045)' : 'rgba(15,23,42,0.05)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let x = 0; x < W; x += 90) { ctx.moveTo(x, 0); ctx.lineTo(x, H); } for (let y = 0; y < H; y += 90) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke(); }
  R.parts.forEach((p) => {
    const y = (p.y - t * p.sp + H * 4) % H, tw = 0.5 + 0.5 * Math.sin(t * 2 + p.ph);
    ctx.fillStyle = rgba(p.c, (th.dark ? 0.55 : 0.3) * tw); ctx.beginPath(); ctx.arc(p.x, y, p.r, 0, 6.283); ctx.fill();
  });
}

/* ---------- scenes ---------- */
// scene clock helpers: lt = seconds since scene start
function mk(R, lt) {
  const M = R.M;
  const pop = (delay = 0, dur = M.dur) => clamp(M.ease(clamp((lt - delay) / dur)), -0.2, 1.3);
  const lin = (delay = 0, dur = 0.5) => clamp((lt - delay) / dur);
  const wordAnim = (base, step = M.stagger) => (i) => { const p = pop(base + i * step); return { a: clamp(p * 1.4), dy: (1 - p) * 60, s: 0.85 + 0.15 * p, u: lin(base + i * step + 0.3, 0.35) }; };
  return { pop, lin, wordAnim };
}
const SCENES = {
  'hook-slam'(ctx, R, s, lt) {
    const { pop, wordAnim } = mk(R, lt), left = R.hookAlign === 'left';
    const x = left ? SAFE.left + 10 : CX, mw = CW - 20;
    const L = fit(ctx, richWords(s.text, R.th.head[2]), R.th.head[0], R.th.head[1], mw, 4, 132, 64);
    const th = L.lines.length * L.size * 1.08;
    let y = 790 - th / 2 + 60;
    const punch = 1 + R.M.punch * Math.max(0, Math.sin(clamp((lt - 0.35) / 0.4) * Math.PI));
    if (s.icon || !s.kicker) badgeIcon(ctx, R, s.icon || 'zap', left ? x + 75 : x, y - 230, 150, pop(0.05));
    if (s.kicker) { const p = pop(0.2); ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(0, (1 - p) * 30); pill(ctx, R, plain(s.kicker), x, y - 120, { left, size: 30 }); ctx.restore(); }
    ctx.save(); ctx.translate(x, y + th / 2); ctx.scale(punch, punch); ctx.translate(-x, -(y + th / 2));
    drawText(ctx, R, L, x, y, { align: left ? 'left' : 'center', anim: wordAnim(0.28), underline: true });
    ctx.restore();
  },
  'problem-callout'(ctx, R, s, lt) {
    const { pop, lin, wordAnim } = mk(R, lt), th = R.th;
    let y = 400;
    const p0 = pop(0); ctx.save(); ctx.globalAlpha = clamp(p0); pill(ctx, R, 'Reality check', CX, y, { icon: 'flame', color: th.danger, bg: rgba(th.danger, 0.12), size: 28 }); ctx.restore();
    y += 100;
    const L = fit(ctx, richWords(s.title, th.head[2]), th.head[0], th.head[1], CW, 3, 84, 52);
    y += drawText(ctx, R, L, CX, y, { anim: wordAnim(0.12) }) + 50;
    const box = (txt, ok, delay) => {
      const p = pop(delay); if (p <= 0) return;
      const fs = 40, Lb = layout(ctx, richWords(txt, false), `600 ${fs}px ${INTER}`, CW - 190);
      const h = Math.max(130, Lb.lines.length * fs * 1.25 + 70);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate((1 - p) * (ok ? 120 : -120), 0);
      card(ctx, R, SAFE.left, y, CW, h, Math.min(th.radius, 36));
      const c = ok ? th.success : th.danger;
      ctx.fillStyle = rgba(c, 0.14); rr(ctx, SAFE.left + 30, y + h / 2 - 34, 68, 68, 20); ctx.fill();
      icon(ctx, ok ? 'check' : 'x', SAFE.left + 64, y + h / 2, 40, c, 3);
      Lb.size = fs; drawText(ctx, R, Lb, SAFE.left + 125, y + h / 2 - (Lb.lines.length * fs * 1.25) / 2, { align: 'left', fam: INTER, weight: 600, lh: 1.25, color: ok ? th.text : th.sub, power: th.power });
      if (!ok) { const k = lin(delay + 0.45, 0.4); ctx.strokeStyle = th.danger; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); const lw = Math.min(Lb.lines[0].width, CW - 190); ctx.moveTo(SAFE.left + 120, y + h / 2 + 2); ctx.lineTo(SAFE.left + 120 + lw * k, y + h / 2 - 2); ctx.stroke(); }
      ctx.restore(); y += h + 28;
    };
    if (s.myth) box(s.myth, false, 0.45);
    if (s.truth) box(s.truth, true, s.myth ? 1.1 : 0.45);
    if (s.stat) {
      const p = pop(0.5), v = Number(s.stat.value) || 0, cur = v * EASE.cubic(lin(0.5, 1.2));
      ctx.save(); ctx.globalAlpha = clamp(p);
      const str = `${s.stat.prefix || ''}${Number.isInteger(v) ? Math.round(cur).toLocaleString('en-IN') : cur.toFixed(1)}${s.stat.suffix || ''}`;
      ctx.font = `800 190px ${th.head[0]}`; ctx.textAlign = 'center'; ctx.fillStyle = grad(ctx, th.btn, CX - 300, y, 600, 200);
      if (th.glow) { ctx.shadowColor = rgba(th.accent, 0.6); ctx.shadowBlur = 50; }
      ctx.fillText(str, CX, y + 190); ctx.shadowBlur = 0;
      ctx.font = `600 40px ${INTER}`; ctx.fillStyle = th.sub; ctx.fillText(plain(s.stat.label), CX, y + 260); ctx.textAlign = 'left'; ctx.restore();
    }
  },
  'feature-cards'(ctx, R, s, lt) {
    const { pop, wordAnim } = mk(R, lt), th = R.th, items = (s.items || []).slice(0, 6);
    let y = 360;
    const L = fit(ctx, richWords(s.title, th.head[2]), th.head[0], th.head[1], CW, 2, 84, 52);
    y += drawText(ctx, R, L, CX, y, { anim: wordAnim(0) }) + 50;
    const lay = s.layout || (items.length <= 3 ? 'list' : 'bento');
    if (lay === 'pills') {
      let x = SAFE.left, row = 0; const rows = [[]];
      ctx.font = `700 40px ${INTER}`;
      items.forEach((it) => { const w = ctx.measureText(plain(it.title)).width + 130; if (x + w > SAFE.left + CW) { rows.push([]); x = SAFE.left; } rows[rows.length - 1].push({ it, w }); x += w + 20; });
      rows.forEach((r, ri) => {
        const tw = r.reduce((a, b) => a + b.w, 0) + (r.length - 1) * 20; let xx = CX - tw / 2;
        r.forEach(({ it, w }, k) => {
          const p = pop(0.3 + (row + k) * R.M.stagger * 1.4); ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(xx + w / 2, y + 50); ctx.scale(0.6 + 0.4 * p, 0.6 + 0.4 * p); ctx.translate(-(xx + w / 2), -(y + 50));
          card(ctx, R, xx, y, w, 100, 50); icon(ctx, it.icon || 'check', xx + 52, y + 50, 40, th.accent, 2.6);
          ctx.font = `700 40px ${INTER}`; ctx.fillStyle = th.text; ctx.textBaseline = 'middle'; ctx.fillText(plain(it.title), xx + 88, y + 52); ctx.textBaseline = 'alphabetic'; ctx.restore(); xx += w + 20;
        });
        row += r.length; y += 124;
      });
      return;
    }
    const cells = [];
    if (lay === 'list') { const h = Math.min(170, (1180 - y) / items.length - 22); items.forEach((it, i) => cells.push({ it, x: SAFE.left, y: y + i * (h + 22), w: CW, h, row: true })); }
    else { // bento: first wide, rest 2 per row
      const gap = 22, hw = (CW - gap) / 2, h = items.length > 4 ? 200 : 230; let yy = y;
      items.forEach((it, i) => {
        if (i === 0 && items.length % 2 === 1) { cells.push({ it, x: SAFE.left, y: yy, w: CW, h, row: true }); yy += h + gap; return; }
        const k = items.length % 2 === 1 ? i - 1 : i; cells.push({ it, x: SAFE.left + (k % 2) * (hw + gap), y: yy, w: hw, h }); if (k % 2) yy += h + gap;
      });
    }
    cells.forEach((c, i) => {
      const p = pop(0.3 + i * R.M.stagger * 1.6); if (p <= 0) return;
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(0, (1 - p) * 90);
      card(ctx, R, c.x, c.y, c.w, c.h, Math.min(th.radius, 40));
      const ic = 76, ix = c.x + 30, iy = c.row ? c.y + c.h / 2 - ic / 2 : c.y + 30;
      ctx.fillStyle = rgba(th.accent, 0.14); rr(ctx, ix, iy, ic, ic, 22); ctx.fill(); icon(ctx, c.it.icon || 'sparkles', ix + ic / 2, iy + ic / 2, 42, th.accent, 2.5);
      const tx = c.row ? ix + ic + 28 : ix, maxW = c.row ? c.w - (tx - c.x) - 30 : c.w - 60;
      const T = fit(ctx, richWords(c.it.title, false), th.head[0], 800, maxW, 1, 44, 28);
      const ty = c.row ? c.y + c.h / 2 - (c.it.text ? 44 : 22) : iy + ic + 22;
      drawText(ctx, R, T, tx, ty, { align: 'left', weight: 800 });
      if (c.it.text) { const D = fit(ctx, richWords(c.it.text, false), INTER, 500, maxW, c.row ? 1 : 2, 30, 22); drawText(ctx, R, D, tx, ty + T.size + 12, { align: 'left', fam: INTER, weight: 500, color: th.sub, lh: 1.2 }); }
      ctx.restore();
    });
  },
  'mockup-showcase'(ctx, R, s, lt) {
    const { pop, lin, wordAnim } = mk(R, lt), th = R.th, laptop = s.device === 'laptop';
    let y = 330;
    const L = fit(ctx, richWords(s.title, th.head[2]), th.head[0], th.head[1], CW, 2, 76, 48);
    y += drawText(ctx, R, L, CX, y, { anim: wordAnim(0) }) + 18;
    if (s.subtitle) { const S = fit(ctx, richWords(s.subtitle, false), INTER, 500, CW, 2, 36, 26); y += drawText(ctx, R, S, CX, y, { fam: INTER, weight: 500, color: th.sub, lh: 1.25, anim: wordAnim(0.2, 0.03) }); }
    y += 40;
    const p = pop(0.25, R.M.dur * 1.3), float = Math.sin(lt * 1.6) * 10;
    const Wd = laptop ? 820 : 400, Hd = laptop ? 520 : Math.min(800, 1260 - y);
    const x = CX - Wd / 2, yy = y + (1 - p) * 300 + float;
    ctx.save(); ctx.globalAlpha = clamp(p * 1.5);
    ctx.shadowColor = th.glow ? rgba(th.accent, 0.45) : 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 80; ctx.shadowOffsetY = 40;
    ctx.fillStyle = '#0B0B0F'; rr(ctx, x, yy, Wd, Hd, laptop ? 26 : 64); ctx.fill(); ctx.shadowColor = 'transparent';
    const pad = laptop ? 18 : 16, sx = x + pad, sy = yy + pad, sw = Wd - 2 * pad, sh = Hd - 2 * pad;
    ctx.save(); rr(ctx, sx, sy, sw, sh, laptop ? 12 : 50); ctx.clip();
    ctx.fillStyle = th.dark ? '#0B0F1A' : '#F8FAFC'; ctx.fillRect(sx, sy, sw, sh);
    const sc = s.screen || {}, ink = th.dark ? '#FFFFFF' : '#0F172A', cardBg = th.dark ? '#161C2C' : '#FFFFFF';
    let cy = sy + (laptop ? 34 : 70);
    ctx.font = `800 ${laptop ? 30 : 32}px ${INTER}`; ctx.fillStyle = ink; ctx.fillText(plain(sc.appName || s.title).slice(0, 22), sx + 26, cy + 20); cy += 50;
    const mets = (sc.metrics || []).slice(0, 2);
    if (mets.length) {
      const mw = (sw - 52 - 14 * (mets.length - 1)) / mets.length;
      mets.forEach((m, i) => {
        const q = pop(0.55 + i * 0.15); ctx.save(); ctx.globalAlpha = clamp(q); ctx.translate(0, (1 - q) * 30);
        const mx = sx + 26 + i * (mw + 14);
        ctx.fillStyle = i === 0 ? grad(ctx, th.btn, mx, cy, mw, 110) : cardBg; rr(ctx, mx, cy, mw, 110, 20); ctx.fill();
        ctx.fillStyle = i === 0 ? th.btnText : ink; ctx.font = `800 40px ${INTER}`; ctx.fillText(plain(m.value).slice(0, 10), mx + 18, cy + 56);
        ctx.globalAlpha *= 0.75; ctx.font = `600 22px ${INTER}`; ctx.fillText(plain(m.label).slice(0, 16), mx + 18, cy + 92); ctx.restore();
      });
      cy += 130;
    }
    const chH = laptop ? 140 : 170; ctx.fillStyle = cardBg; rr(ctx, sx + 26, cy, sw - 52, chH, 20); ctx.fill();
    const bars = 7, bw = (sw - 52 - 40) / bars;
    for (let i = 0; i < bars; i++) { const hgt = (0.3 + 0.7 * ((i * 37) % 10) / 10) * (chH - 40) * EASE.cubic(lin(0.7 + i * 0.06, 0.6)); ctx.fillStyle = i === bars - 1 ? th.accent : rgba(th.accent, 0.35); rr(ctx, sx + 46 + i * bw, cy + chH - 20 - hgt, bw - 12, hgt, 8); ctx.fill(); }
    cy += chH + 18;
    (sc.rows || []).slice(0, 4).forEach((r, i) => {
      const q = pop(0.9 + i * 0.12); if (q <= 0 || cy + 64 > sy + sh) return;
      ctx.save(); ctx.globalAlpha = clamp(q); ctx.translate((1 - q) * 80, 0);
      ctx.fillStyle = cardBg; rr(ctx, sx + 26, cy, sw - 52, 62, 16); ctx.fill();
      icon(ctx, 'check', sx + 56, cy + 31, 26, th.success, 3);
      ctx.font = `600 ${laptop ? 22 : 21}px ${INTER}`; ctx.fillStyle = th.dark ? '#E2E8F0' : '#334155'; ctx.fillText(plain(r).slice(0, 30), sx + 82, cy + 39); ctx.restore(); cy += 74;
    });
    ctx.restore();
    if (!laptop) { ctx.fillStyle = '#000'; rr(ctx, CX - 60, yy + 26, 120, 34, 17); ctx.fill(); }
    else { ctx.fillStyle = '#1F2028'; rr(ctx, x - 50, yy + Hd, Wd + 100, 26, 12); ctx.fill(); }
    ctx.restore();
  },
  'offer-price-reveal'(ctx, R, s, lt) {
    const { pop, lin } = mk(R, lt), th = R.th;
    let y = 420;
    if (s.label) { const p = pop(0); ctx.save(); ctx.globalAlpha = clamp(p); pill(ctx, R, plain(s.label), CX, y, { icon: 'gift', color: th.accent, bg: rgba(th.accent, 0.13), size: 30 }); ctx.restore(); y += 110; }
    if (s.oldPrice) {
      const p = pop(0.15); ctx.save(); ctx.globalAlpha = clamp(p) * 0.75; ctx.font = `800 96px ${th.head[0]}`; ctx.textAlign = 'center'; ctx.fillStyle = th.sub;
      const ow = ctx.measureText(plain(s.oldPrice)).width; ctx.fillText(plain(s.oldPrice), CX, y + 90);
      const k = lin(0.55, 0.35); ctx.strokeStyle = th.danger; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(CX - ow / 2 - 10, y + 62); ctx.lineTo(CX - ow / 2 - 10 + (ow + 20) * k, y + 50); ctx.stroke(); ctx.restore(); ctx.textAlign = 'left'; y += 140;
    }
    const p = pop(0.75, R.M.dur * 1.2); if (p > 0) {
      const ch = 330; ctx.save(); ctx.globalAlpha = clamp(p * 1.4); ctx.translate(CX, y + ch / 2); ctx.scale(0.5 + 0.5 * p, 0.5 + 0.5 * p); ctx.translate(-CX, -(y + ch / 2));
      card(ctx, R, SAFE.left + 30, y, CW - 60, ch, th.radius);
      ctx.save(); rr(ctx, SAFE.left + 30, y, CW - 60, ch, th.radius); ctx.clip(); const sh = lin(1.3, 0.9); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.translate(SAFE.left - 200 + sh * (CW + 400), y); ctx.rotate(0.35); ctx.fillRect(0, -200, 70, 800); ctx.restore();
      const L = fit(ctx, [{ w: plain(s.newPrice), power: false }], th.head[0], 800, CW - 160, 1, 220, 90);
      ctx.font = `800 ${L.size}px ${th.head[0]}`; ctx.textAlign = 'center'; ctx.fillStyle = grad(ctx, th.btn, CX - 300, y, 600, ch);
      if (th.glow) { ctx.shadowColor = rgba(th.accent, 0.65); ctx.shadowBlur = 60; }
      ctx.fillText(plain(s.newPrice), CX, y + ch / 2 + L.size * 0.36); ctx.shadowBlur = 0; ctx.textAlign = 'left';
      if (s.badge) { const b = pop(1.2); ctx.save(); ctx.translate(SAFE.left + CW - 70, y - 10); ctx.rotate(0.22 - (1 - b)); ctx.scale(b, b); ctx.fillStyle = th.danger; ctx.beginPath(); ctx.arc(0, 0, 92, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; const bt = plain(s.badge).split(' '); ctx.font = `900 ${bt.join(' ').length > 7 ? 30 : 38}px ${INTER}`; bt.slice(0, 2).forEach((w, i, a) => ctx.fillText(w, 0, 12 + (i - (a.length - 1) / 2) * 38)); ctx.restore(); }
      ctx.restore(); y += ch + 40;
    }
    if (s.note) { const q = pop(1.4); ctx.save(); ctx.globalAlpha = clamp(q); const L = fit(ctx, richWords(s.note, false), INTER, 600, CW, 2, 42, 30); drawText(ctx, R, L, CX, y, { fam: INTER, weight: 600, color: th.text }); ctx.restore(); y += 100; }
    if (s.urgency) { const q = pop(1.7), pulse = 1 + 0.04 * Math.sin(lt * 7); ctx.save(); ctx.globalAlpha = clamp(q); ctx.translate(CX, y + 30); ctx.scale(pulse, pulse); ctx.translate(-CX, -(y + 30)); pill(ctx, R, plain(s.urgency), CX, y, { icon: 'clock', color: th.danger, bg: rgba(th.danger, 0.12), size: 30 }); ctx.restore(); }
  },
  'steps-timeline'(ctx, R, s, lt) {
    const { pop, lin, wordAnim } = mk(R, lt), th = R.th, steps = (s.steps || []).slice(0, 4);
    let y = 380;
    const L = fit(ctx, richWords(s.title, th.head[2]), th.head[0], th.head[1], CW, 2, 84, 52);
    y += drawText(ctx, R, L, CX, y, { anim: wordAnim(0) }) + 60;
    const gap = 36, h = Math.min(190, (1250 - y - gap * (steps.length - 1)) / steps.length), lx = SAFE.left + 46;
    ctx.strokeStyle = rgba(th.accent, 0.35); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx, y + h / 2); ctx.lineTo(lx, y + h / 2 + (steps.length - 1) * (h + gap) * EASE.cubic(lin(0.3, steps.length * 0.6))); ctx.stroke();
    steps.forEach((st, i) => {
      const p = pop(0.35 + i * 0.55); if (p <= 0) return; const yy = y + i * (h + gap);
      ctx.save(); ctx.globalAlpha = clamp(p);
      ctx.save(); ctx.translate(lx, yy + h / 2); ctx.scale(p, p); if (th.glow) { ctx.shadowColor = rgba(th.accent, 0.7); ctx.shadowBlur = 30; }
      ctx.fillStyle = grad(ctx, th.btn, -44, -44, 88, 88); ctx.beginPath(); ctx.arc(0, 0, 44, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = th.btnText; ctx.font = `800 40px ${INTER}`; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), 0, 14); ctx.restore(); ctx.textAlign = 'left';
      ctx.translate((1 - p) * 120, 0);
      const cx = lx + 80; card(ctx, R, cx, yy, SAFE.left + CW - cx, h, Math.min(th.radius, 32));
      const T = fit(ctx, richWords(st.title, false), th.head[0], 800, SAFE.left + CW - cx - 60, 1, 44, 28);
      const ty = yy + h / 2 - (st.text ? T.size * 0.9 + 6 : T.size * 0.55);
      drawText(ctx, R, T, cx + 32, ty, { align: 'left', weight: 800 });
      if (st.text) { const D = fit(ctx, richWords(st.text, false), INTER, 500, SAFE.left + CW - cx - 64, 1, 30, 22); drawText(ctx, R, D, cx + 32, ty + T.size + 10, { align: 'left', fam: INTER, weight: 500, color: th.sub }); }
      ctx.restore();
    });
  },
  'cta-outro'(ctx, R, s, lt, f) {
    const { pop, wordAnim } = mk(R, lt), th = R.th, b = R.cfg.brand || {};
    let y = 340;
    const name = b.name || '';
    if (name) {
      const p = pop(0); const ini = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
      ctx.save(); ctx.translate(CX, y + 75); ctx.scale(p, p);
      if (th.glow) { ctx.shadowColor = rgba(th.accent, 0.7); ctx.shadowBlur = 50; } else { ctx.shadowColor = 'rgba(0,0,0,0.2)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; }
      ctx.fillStyle = grad(ctx, th.btn, -75, -75, 150, 150); rr(ctx, -75, -75, 150, 150, 42); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.fillStyle = th.btnText; ctx.font = `800 64px ${th.head[0]}`; ctx.textAlign = 'center'; ctx.fillText(ini, 0, 23); ctx.restore(); ctx.textAlign = 'left';
      y += 190; ctx.save(); ctx.globalAlpha = clamp(pop(0.15)); ctx.font = `700 32px ${INTER}`; ctx.fillStyle = th.sub; ctx.textAlign = 'center'; ctx.letterSpacing = '6px'; ctx.fillText(name.toUpperCase(), CX, y + 20); ctx.letterSpacing = '0px'; ctx.textAlign = 'left'; ctx.restore(); y += 70;
    } else y += 120;
    const L = fit(ctx, richWords(s.headline, th.head[2]), th.head[0], th.head[1], CW, 3, 88, 52);
    y += drawText(ctx, R, L, CX, y, { anim: wordAnim(0.25) }) + 50;
    const cta = plain(s.cta || (s.keyword ? `Comment "${s.keyword}"` : 'Follow karo'));
    const p = pop(0.6); if (p > 0) {
      ctx.font = `800 46px ${INTER}`; const bw = Math.min(CW, ctx.measureText(cta).width + 160), bh = 112, pulse = 1 + 0.035 * Math.sin(lt * 6);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(CX, y + bh / 2); ctx.scale(p * pulse, p * pulse); ctx.translate(-CX, -(y + bh / 2));
      ctx.shadowColor = th.glow ? rgba(th.accent, 0.7) : rgba(th.btn[0], 0.4); ctx.shadowBlur = 50; ctx.shadowOffsetY = 14;
      ctx.fillStyle = grad(ctx, th.btn, CX - bw / 2, y, bw, bh); rr(ctx, CX - bw / 2, y, bw, bh, bh / 2); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.fillStyle = th.btnText; ctx.textAlign = 'center'; ctx.fillText(cta, CX - 18, y + 72); icon(ctx, 'zap', CX + ctx.measureText(cta).width / 2 + 16, y + bh / 2, 40, th.btnText, 2.6); ctx.textAlign = 'left';
      // tap hand
      const tp = clamp((lt - 1.2) % 1.6 / 0.4); ctx.globalAlpha = clamp(p) * (1 - tp * 0.3); icon(ctx, 'target', CX + bw / 2 - 40, y + bh + 10 - 10 * Math.sin(tp * Math.PI), 46, th.text, 2.4);
      ctx.restore(); y += bh + 46;
    }
    if (s.keyword) { ctx.save(); ctx.globalAlpha = clamp(pop(0.8)); ctx.font = `600 34px ${INTER}`; ctx.textAlign = 'center'; ctx.fillStyle = th.sub; ctx.fillText(`Comment "${plain(s.keyword)}" & get details`, CX, y + 10); ctx.textAlign = 'left'; ctx.restore(); y += 50; }
    const rows = [[s.website || b.website, 'globe'], [(s.whatsapp || b.whatsapp) && `WhatsApp ${s.whatsapp || b.whatsapp}`, 'message'], [s.handle || b.handle, 'camera']].filter((r) => r[0]);
    rows.forEach(([t, ic], i) => {
      const q = pop(1 + i * 0.15); if (q <= 0) return; ctx.save(); ctx.globalAlpha = clamp(q); ctx.translate(0, (1 - q) * 40);
      const w = 560, x = CX - w / 2; card(ctx, R, x, y, w, 76, 22); icon(ctx, ic, x + 40, y + 38, 32, th.accent, 2.4);
      ctx.font = `600 30px ${MONO}`; ctx.fillStyle = th.text; ctx.textBaseline = 'middle'; ctx.fillText(plain(t).slice(0, 26), x + 76, y + 40); ctx.textBaseline = 'alphabetic'; ctx.restore(); y += 92;
    });
  },
};

/* ---------- overlays ---------- */
function drawTop(ctx, R) {
  const tb = R.cfg.topBar === false ? null : R.cfg.topBar || (R.cfg.brand?.website ? { text: R.cfg.brand.website } : null);
  if (!tb) return; const th = R.th;
  if (tb.text) pill(ctx, R, plain(tb.text), SAFE.left, 150, { left: true, upper: false, size: 26, fam: MONO, color: th.text, bg: th.dark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.75)' });
  if (tb.badge) { ctx.font = `700 26px ${INTER}`; const w = ctx.measureText(plain(tb.badge).toUpperCase()).width + 42; pill(ctx, R, plain(tb.badge), W - SAFE.right - w, 150, { left: true, size: 26, color: th.btnText, bg: grad(ctx, th.btn, 0, 0, W, 0) }); }
}
function drawCaptions(ctx, R, f) {
  const th = R.th, [style, bg, txt, act] = th.cap;
  const ln = R.tl.lines.find((l) => f >= l.start - 2 && f <= l.end + 6); if (!ln) return;
  const ap = clamp((f - ln.start + 2) / 5);
  ctx.font = `800 60px ${th.head[0]}`;
  const ws = ln.words.map((w) => ({ ...w, t: th.head[2] ? w.w.toUpperCase() : w.w })), gap = 22;
  ws.forEach((w) => (w.width = ctx.measureText(w.t).width));
  const tw = ws.reduce((a, b) => a + b.width, 0) + gap * (ws.length - 1), bw = tw + 64, bh = 100;
  ctx.save(); ctx.globalAlpha = ap; ctx.translate(CX, CAP_Y); ctx.scale(0.85 + 0.15 * ap, 0.85 + 0.15 * ap); ctx.translate(-CX, -CAP_Y);
  if (style !== 'bare') { ctx.fillStyle = bg; if (style === 'box') ctx.rotate(-0.012); rr(ctx, CX - bw / 2, CAP_Y - bh / 2, bw, bh, style === 'pill' ? bh / 2 : 16); ctx.fill(); if (style === 'box') ctx.rotate(0.012); }
  let x = CX - tw / 2; ctx.textBaseline = 'middle';
  ws.forEach((w) => {
    const on = f >= w.start && f < w.end, said = f >= w.start, k = on ? 1.08 : 1;
    ctx.save(); ctx.globalAlpha = ap * (said ? 1 : 0.5); ctx.translate(x + w.width / 2, CAP_Y + (on ? -3 : 0)); ctx.scale(k, k);
    ctx.fillStyle = on || w.power ? act : txt;
    if (style === 'bare') { ctx.shadowColor = th.dark ? '#000' : '#fff'; ctx.shadowBlur = 18; } else if (on && th.glow) { ctx.shadowColor = act; ctx.shadowBlur = 24; }
    ctx.fillText(w.t, -w.width / 2, 4); ctx.restore(); x += w.width + gap;
  });
  ctx.textBaseline = 'alphabetic'; ctx.restore();
}
function drawProgress(ctx, R, f) {
  const th = R.th, k = f / Math.max(1, R.tl.total - 1);
  ctx.fillStyle = th.dark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)'; ctx.fillRect(0, 0, W, 9);
  ctx.fillStyle = grad(ctx, th.btn, 0, 0, W, 0); rr(ctx, 0, 0, W * k, 9, 4); ctx.fill();
}

/* ---------- one frame ---------- */
function drawFrame(ctx, R, f, scale = 1) {
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
  drawBg(ctx, R, f);
  const { scenes, ov, fps, total } = R.tl;
  R.cfg.scenes.forEach((s, i) => {
    const sc = scenes[i], first = i === 0, last = i === scenes.length - 1;
    const from = first ? 0 : sc.start - ov, to = last ? total : sc.end + ov;
    if (f < from || f >= to) return;
    const inP = first ? 1 : clamp((f - from) / (2 * ov)), outP = last ? 0 : clamp((f - (sc.end - ov)) / (2 * ov));
    const tr = R.trs[i], nextTr = R.trs[i + 1] || tr, e = EASE.cubic(inP), q = EASE.cubic(outP);
    ctx.save();
    if (tr === 'wipe' && inP < 1) { ctx.beginPath(); ctx.rect(0, 0, W * e, H); ctx.clip(); }
    else if (tr === 'slide-up') ctx.translate(0, (1 - e) * 280);
    else if (tr === 'slide-left') ctx.translate((1 - e) * 340, 0);
    else if (tr === 'zoom') { ctx.translate(W / 2, H / 2); ctx.scale(0.82 + 0.18 * e, 0.82 + 0.18 * e); ctx.translate(-W / 2, -H / 2); }
    else if (tr === 'blur-fade') { ctx.translate(W / 2, H / 2); ctx.scale(1.06 - 0.06 * e, 1.06 - 0.06 * e); ctx.translate(-W / 2, -H / 2); }
    if (tr !== 'wipe' && tr !== 'none') ctx.globalAlpha = e;
    if (q > 0) {
      ctx.globalAlpha *= 1 - q;
      if (nextTr === 'slide-up') ctx.translate(0, -q * 200); else if (nextTr === 'slide-left') ctx.translate(-q * 260, 0);
      else if (nextTr === 'zoom') { ctx.translate(W / 2, H / 2); ctx.scale(1 + q * 0.12, 1 + q * 0.12); ctx.translate(-W / 2, -H / 2); }
    }
    try { (SCENES[s.type] || SCENES['hook-slam'])(ctx, R, s, (f - sc.start) / fps, f); } catch (err) { console.warn(s.type, err); }
    ctx.restore();
  });
  ctx.globalAlpha = 1;
  drawTop(ctx, R);
  const cur = R.tl.scenes.findIndex((sc) => f >= sc.start && f < sc.end);
  if (R.cfg.captions !== false && R.cfg.scenes[cur]?.type !== 'cta-outro') drawCaptions(ctx, R, f); // CTA card already says it
  if (R.cfg.progressBar !== false) drawProgress(ctx, R, f);
}

/* ===================== audio ===================== */
async function decodeFile(file) {
  const AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
  try { return await ac.decodeAudioData(await file.arrayBuffer()); } finally { ac.close?.(); }
}
async function mixAudio(R, opt) {
  const { voice, music, whoosh } = opt; if (!voice && !music && !whoosh) return null;
  const sr = 48000, dur = R.tl.total / R.tl.fps, len = Math.ceil(dur * sr);
  const oc = new OfflineAudioContext(2, len, sr);
  if (voice) { const s = oc.createBufferSource(); s.buffer = voice; s.connect(oc.destination); s.start(0.35); }
  if (music) {
    const s = oc.createBufferSource(), g = oc.createGain(); s.buffer = music; s.loop = true; g.gain.value = voice ? 0.12 : 0.4;
    g.gain.setValueAtTime(g.gain.value, Math.max(0, dur - 1.2)); g.gain.linearRampToValueAtTime(0, dur); s.connect(g).connect(oc.destination); s.start(0);
  }
  if (whoosh) {
    const nb = oc.createBuffer(1, sr * 0.6, sr), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    R.tl.scenes.slice(1).forEach((sc) => {
      const t0 = Math.max(0, (sc.start - R.tl.ov) / R.tl.fps), s = oc.createBufferSource(), bp = oc.createBiquadFilter(), g = oc.createGain();
      s.buffer = nb; bp.type = 'bandpass'; bp.Q.value = 1.4; bp.frequency.setValueAtTime(400, t0); bp.frequency.exponentialRampToValueAtTime(3200, t0 + 0.35);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(voice ? 0.1 : 0.16, t0 + 0.12); g.gain.linearRampToValueAtTime(0, t0 + 0.5);
      s.connect(bp).connect(g).connect(oc.destination); s.start(t0); s.stop(t0 + 0.6);
    });
  }
  return oc.startRendering();
}

/* ===================== export ===================== */
async function pickVideo(w, h, fps) {
  if (typeof VideoEncoder === 'undefined') return null;
  const big = w * h > 2.2e6;
  const list = big ? ['avc1.640034', 'avc1.640033', 'avc1.4d0033'] : fps > 30 ? ['avc1.64002a', 'avc1.4d002a'] : ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'avc1.640029'];
  for (const codec of list) {
    const cfg = { codec, width: w, height: h, bitrate: big ? 30e6 : 10e6, framerate: fps, avc: { format: 'avc' } };
    try { if ((await VideoEncoder.isConfigSupported(cfg)).supported) return cfg; } catch {}
  }
  return null;
}
async function pickAudio() {
  if (typeof AudioEncoder === 'undefined') return null;
  for (const [codec, mux] of [['mp4a.40.2', 'aac'], ['opus', 'opus']]) {
    const cfg = { codec, sampleRate: 48000, numberOfChannels: 2, bitrate: 160000 };
    try { if ((await AudioEncoder.isConfigSupported(cfg)).supported) return { cfg, mux }; } catch {}
  }
  return null;
}
async function canDo4K() { return !!(await pickVideo(2160, 3840, 30)); }

async function exportWebCodecs(R, scale, audioBuf, onProgress, signal) {
  const fps = R.tl.fps, w = W * scale, h = H * scale, total = R.tl.total;
  const vcfg = await pickVideo(w, h, fps); if (!vcfg) return null;
  const acfg = audioBuf ? await pickAudio() : null;
  if (audioBuf && !acfg) return null; // let the recorder path keep the sound
  const target = new Mp4Muxer.ArrayBufferTarget();
  const muxer = new Mp4Muxer.Muxer({ target, fastStart: 'in-memory', video: { codec: 'avc', width: w, height: h, frameRate: fps }, ...(acfg ? { audio: { codec: acfg.mux, sampleRate: 48000, numberOfChannels: 2 } } : {}) });
  let err = null;
  const ve = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => (err = e) });
  ve.configure(vcfg);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d', { alpha: false });
  for (let f = 0; f < total; f++) {
    if (signal?.aborted) throw new Error('Cancelled');
    if (err) throw err;
    drawFrame(ctx, R, f, scale);
    const vf = new VideoFrame(cv, { timestamp: Math.round((f * 1e6) / fps), duration: Math.round(1e6 / fps) });
    ve.encode(vf, { keyFrame: f % (fps * 2) === 0 }); vf.close();
    while (ve.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 4));
    if (f % 6 === 0) { onProgress(f / total * (acfg ? 0.92 : 0.98)); await new Promise((r) => setTimeout(r, 0)); }
  }
  await ve.flush(); ve.close();
  if (acfg) {
    const ae = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: (e) => (err = e) });
    ae.configure(acfg.cfg);
    const L = audioBuf.getChannelData(0), Rr = audioBuf.numberOfChannels > 1 ? audioBuf.getChannelData(1) : L, N = 4800;
    for (let i = 0; i < L.length; i += N) {
      const n = Math.min(N, L.length - i), d = new Float32Array(n * 2); d.set(L.subarray(i, i + n), 0); d.set(Rr.subarray(i, i + n), n);
      const ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round((i / 48000) * 1e6), data: d });
      ae.encode(ad); ad.close();
    }
    await ae.flush(); ae.close();
  }
  if (err) throw err;
  muxer.finalize(); onProgress(1);
  return { blob: new Blob([target.buffer], { type: 'video/mp4' }), ext: 'mp4', how: `H.264${acfg ? ' + ' + acfg.mux.toUpperCase() : ''}` };
}

async function exportRecorder(R, scale, audioBuf, onProgress, signal) { // real-time fallback (older iPhones)
  const fps = R.tl.fps, cv = document.createElement('canvas'); cv.width = W * scale; cv.height = H * scale;
  const ctx = cv.getContext('2d'); drawFrame(ctx, R, 0, scale);
  const stream = cv.captureStream(fps);
  let ac, src;
  if (audioBuf) { ac = new (window.AudioContext || window.webkitAudioContext)(); await ac.resume(); const dst = ac.createMediaStreamDestination(); src = ac.createBufferSource(); src.buffer = audioBuf; src.connect(dst); dst.stream.getAudioTracks().forEach((t) => stream.addTrack(t)); }
  const types = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
  const mime = types.find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)); if (!mime) throw new Error('Is browser mein video banana support nahi hai. Chrome ya Safari try karo.');
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: scale > 1 ? 30e6 : 10e6 }), parts = [];
  rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
  const done = new Promise((r) => (rec.onstop = r));
  rec.start(500); src?.start();
  const t0 = performance.now(), total = R.tl.total;
  await new Promise((res, rej) => {
    const tick = () => {
      if (signal?.aborted) { rec.stop(); return rej(new Error('Cancelled')); }
      const f = Math.min(total - 1, Math.floor(((performance.now() - t0) / 1000) * fps));
      drawFrame(ctx, R, f, scale); onProgress(f / total);
      if (f >= total - 1) return setTimeout(res, 200);
      requestAnimationFrame(tick);
    };
    tick();
  });
  rec.stop(); await done; ac?.close();
  const mp4 = mime.startsWith('video/mp4');
  return { blob: new Blob(parts, { type: mp4 ? 'video/mp4' : 'video/webm' }), ext: mp4 ? 'mp4' : 'webm', how: 'live recording' };
}

/* ===================== ElevenLabs (works only where the browser may call it) ===================== */
const EL_VOICES = { male: 'nPczCjzI2devNBz1zQrb', female: 'EXAVITQu4vr4xnAQ5Lt8' };
const voiceScript = (cfg) => cfg.scenes.map((s) => plain(s.narration || s.say)).filter(Boolean).join('\n');
async function elevenLabs(key, cfg, voiceIdIn) {
  const v = cfg.voice || {}, id = (voiceIdIn || '').trim() || (v.voice && !EL_VOICES[v.voice] ? v.voice : EL_VOICES[v.voice] || EL_VOICES.male);
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(id)}?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text: voiceScript(cfg).replace(/\n/g, ' ... '), model_id: v.model || 'eleven_multilingual_v2', voice_settings: { stability: v.stability ?? 0.45, similarity_boost: v.similarity ?? 0.8, style: v.style ?? 0.3, use_speaker_boost: true, speed: v.speed ?? 1.05 } }),
  });
  if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 140)}`);
  return new File([await r.blob()], 'voice.mp3', { type: 'audio/mpeg' });
}

/* ===================== JSON in ===================== */
function parseReels(txt) {
  let s = String(txt || '').trim().replace(/^```(?:json)?/i, '').replace(/```\s*$/, '').trim();
  const a = s.search(/[[{]/); if (a < 0) throw new Error('Koi JSON nahi mila. Claude ka poora jawab paste karo.');
  const open = s[a], close = open === '[' ? ']' : '}', b = s.lastIndexOf(close);
  s = s.slice(a, b + 1).replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, '$1');
  let v; try { v = JSON.parse(s); } catch (e) { throw new Error('JSON adhoora ya galat hai (' + e.message.slice(0, 60) + '). Claude se bolo: "only valid minified JSON again".'); }
  if (v && Array.isArray(v.reels)) v = v.reels;
  const list = Array.isArray(v) ? v : [v];
  list.forEach((c, i) => { if (!c || !Array.isArray(c.scenes) || !c.scenes.length) throw new Error(`Reel ${i + 1} mein "scenes" nahi hai.`); });
  return list;
}

/* ===================== the compact prompt ===================== */
function buildPrompt({ topic, style, n, last }) {
  const many = n > 1;
  return `You write configs for my Reel Studio (9:16 Instagram reels). Reply with ONLY ${many ? 'a minified JSON array of ' + n + ' reels' : 'minified JSON'} — no prose, no code fence.
Topic: ${topic || '<my topic>'}
Look: ${style || 'you choose, to fit the topic'}${last ? `\nLast theme I used: ${last} (don't repeat it)` : ''}
Language: Hinglish in Roman script (match my words if I wrote English).
Reel: {"slug":"kebab-case","theme":T,"style":S,"brand":{"name","website"?,"whatsapp"?,"handle"?},"scenes":[5-6 scenes]}${many ? '\nEach reel: different theme, bg, motion, hook angle and scene order.' : ''}
T: luxury-white-gold|apple-minimal|viral-dark-neon|bold-creator|festive-premium|saas-glass|sunset-pop|emerald-fintech (fit the topic)
S: {"bg":"orbs|mesh|rays|waves|bokeh|grid|aurora","motion":"smooth|punchy|bouncy|snappy"} plus, only if I described a look: "background":["#hex","#hex"],"accent","accent2","highlight":"#hex","font":"bold|clean|tech|classic","cards":"glass|solid|outline|brutal","corners":"sharp|soft|round","glow":bool,"captions":"pill|box|bare"
Scenes (first hook-slam, last cta-outro). Every scene has "say": caption 4-12 words, wrap 1 power word in *stars*.
{"type":"hook-slam","kicker"?,"text"(3-7 words,≤48ch,1 *star*),"icon"}
{"type":"problem-callout","title","myth"?,"truth"?,"stat"?:{"value":n,"prefix"?,"suffix"?,"label"}}
{"type":"feature-cards","title","layout":"bento|list|pills","items":[2-6 {"icon","title"≤26,"text"?≤40}]}
{"type":"mockup-showcase","title","subtitle"?,"device":"phone|laptop","screen":{"appName","metrics":[≤2 {"label","value"}],"rows":[≤4]}}
{"type":"offer-price-reveal","label"?,"oldPrice"?,"newPrice","badge"?,"note"?,"urgency"?}
{"type":"steps-timeline","title","steps":[2-4 {"title","text"?}]}
{"type":"cta-outro","headline","cta","keyword"?,"website"?,"whatsapp"?}
icon: sparkles zap rocket star heart shield clock gift tag percent check trending-up users phone globe smartphone laptop coffee shopping-bag truck wallet chart message camera map-pin calendar graduation-cap dumbbell home car utensils scissors stethoscope code bot flame crown lock bell target lightbulb award music
Hook = scroll-stopper (bold claim, question, shocking number or "Stop doing X"). Titles ≤7 words. Missing phone/site: +91 90000 00000 / yourbrand.in. Optional "narration" per scene only if the spoken line should differ from "say" (Hindi words in Devanagari).`;
}
