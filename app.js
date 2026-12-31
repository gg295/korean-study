{
// ---------- storage ----------
// Version 1 shares this site's browser storage, so version 2 uses its own names. On first run it copies version 1's data and never writes to it.
const KEY = "kstudy2.v1", V1KEY = "kstudy.v1";
const DEF = { xp: 0, streak: 0, lastDay: "", days: {}, done: {}, words: {},
  settings: { sound: true, auto: true, rate: 0.9, goal: 30 } };
let S;
try { S = Object.assign(structuredClone(DEF), JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(V1KEY) || "{}")); }
catch { S = structuredClone(DEF); }
S.settings = Object.assign({}, DEF.settings, S.settings);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
save();

const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return today(d); };
if (S.lastDay && S.lastDay !== today() && S.lastDay !== yesterday()) { S.streak = 0; save(); }

// ---------- helpers ----------
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const norm = s => s.replace(/[\s.,!?~·]/g, "").toLowerCase();
const SPK = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
const TURTLE = '<svg viewBox="0 0 24 24"><path d="M12 6c-4 0-7 3-7.5 6H3v2h2l-1 3h2l1-2h10l1 2h2l-1-3h2v-2h-1.5C19 9 16 6 12 6zm8-1a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/></svg>';
const ICON = {
  vocab: '<svg viewBox="0 0 24 24"><path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-3a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h4z"/></svg>',
  grammar: '<svg viewBox="0 0 24 24"><path d="M14 2 4 14h7l-1 8 10-12h-7z"/></svg>',
  dialog: '<svg viewBox="0 0 24 24"><path d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4V5a2 2 0 0 1 0-2z"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 2 3 7 7 .6-5.3 4.6L18.4 21 12 17.3 5.6 21l1.7-6.8L2 9.6 9 9z"/></svg>'
};
const CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z"/></svg>';

// ---------- course index ----------
const LESSONS = [], ALLWORDS = [];
for (const u of COURSE) for (const l of u.lessons) {
  l.unit = u; LESSONS.push(l);
  if (l.words) l.w = l.words.map(s => { const [ko, en] = s.split("|"); const w = { ko, en, lesson: l }; ALLWORDS.push(w); return w; });
}
const sentencesOf = l => l.sentences || [];
const TR = new Map(), RTR = new Map();
const addTr = (ko, en) => { if (!TR.has(ko)) TR.set(ko, en); if (!RTR.has(en)) RTR.set(en, ko); };
ALLWORDS.forEach(w => addTr(w.ko, w.en));
LESSONS.forEach(l => { (l.sentences || []).forEach(s => addTr(s.ko, s.en)); (l.lines || []).forEach(x => addTr(x[1], x[2])); });

// how alike two Korean strings look and sound (syllable count, shared syllables, shared jamo)
const syl = s => [...s.replace(/[^\uAC00-\uD7A3]/g, "")];
const jamo = c => { const n = c.charCodeAt(0) - 0xAC00; return [n / 588 | 0, (n % 588) / 28 | 0, n % 28]; };
function alike(a, b) {
  const A = syl(a), B = syl(b);
  let sc = 0;
  for (let i = 0; i < Math.min(A.length, B.length); i++) {
    const [l1, v1, t1] = jamo(A[i]), [l2, v2, t2] = jamo(B[i]);
    sc += (l1 === l2) + (v1 === v2) + 0.5 * (t1 === t2);
  }
  sc += 1.5 * A.filter(c => B.includes(c)).length;
  return sc - 3 * Math.abs(A.length - B.length);
}
// pick n distractors close in length (within 1 syllable if possible) and similar in sound
function similar(ko, cands, n) {
  const len = syl(ko).length;
  const uniq = [...new Set(cands)].filter(c => c !== ko && TR.get(c) !== TR.get(ko));
  let pool = uniq.filter(c => Math.abs(syl(c).length - len) <= 1);
  if (pool.length < n) pool = uniq.filter(c => Math.abs(syl(c).length - len) <= 2);
  if (pool.length < n) pool = uniq;
  const ranked = pool.map(c => [c, alike(ko, c) + Math.random() * 2]).sort((x, y) => y[1] - x[1]).map(x => x[0]);
  return pick(ranked.slice(0, Math.max(n * 2, 5)), n);
}

// ---------- audio ----------
let voice = null;
const loadVoice = () => { const vs = speechSynthesis?.getVoices?.() || []; voice = vs.find(v => /ko[-_]KR/i.test(v.lang)) || vs.find(v => /^ko/i.test(v.lang)) || null; };
if ("speechSynthesis" in window) { loadVoice(); speechSynthesis.onvoiceschanged = loadVoice; }
const canSpeak = () => "speechSynthesis" in window;
function speak(text, slow) {
  if (!canSpeak()) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ko-KR"; if (voice) u.voice = voice;
    u.rate = slow ? 0.6 : S.settings.rate;
    speechSynthesis.speak(u);
  } catch {}
}
let actx;
function beep(ok) {
  if (!S.settings.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = ok ? [660, 880] : [300, 220];
    notes.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = f; o.type = ok ? "sine" : "square";
      g.gain.setValueAtTime(0.0001, actx.currentTime + i * 0.12);
      g.gain.exponentialRampToValueAtTime(ok ? 0.2 : 0.06, actx.currentTime + i * 0.12 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + i * 0.12 + 0.15);
      o.connect(g).connect(actx.destination); o.start(actx.currentTime + i * 0.12); o.stop(actx.currentTime + i * 0.12 + 0.16);
    });
  } catch {}
}

// ---------- word memory (simple spaced repetition) ----------
const GAP = [0, 1, 2, 4, 7, 14]; // days
const wst = ko => S.words[ko] || (S.words[ko] = { s: 0, due: 0 });
function markWord(ko, ok) {
  const w = wst(ko);
  w.s = ok ? Math.min(5, w.s + 1) : Math.max(0, w.s - 2);
  w.due = Date.now() + GAP[w.s] * 864e5;
}


// ---------- mascot ----------
// Several mascots can be stored (MS). M is the one in use; "random" picks a new one each lesson.
const MKEY = "kstudy.mascot", MSKEY = "kstudy.mascots";
const okImgs = x => Array.isArray(x) ? x.filter(u => typeof u === "string" && u.startsWith("data:image/")) : [];
const normM = d => ({ name: String(d?.name || "산타").slice(0, 20), happy: okImgs(d?.happy), neutral: okImgs(d?.neutral), upset: okImgs(d?.upset), body: okImgs(d?.body) });
const DRAWN = normM({});
// Mascot photos live in IndexedDB (room for large, high-quality images); older versions used localStorage.
let MS = [];
const idb = (() => {
  let dbp;
  const openDb = name => new Promise((res, rej) => { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const run = (db, mode, fn) => new Promise((res, rej) => { const t = db.transaction("kv", mode), q = fn(t.objectStore("kv")); t.oncomplete = () => res(q?.result); t.onerror = t.onabort = () => rej(t.error); });
  // First run only: copy mascots and background from version 1's database.
  const seed = async db => {
    if (await run(db, "readonly", st => st.get("seeded"))) return;
    const old = await openDb("kstudy");
    const mascots = await run(old, "readonly", st => st.get("mascots")), bg = await run(old, "readonly", st => st.get("bg"));
    old.close();
    await run(db, "readwrite", st => { if (mascots) st.put(mascots, "mascots"); if (bg) st.put(bg, "bg"); st.put(true, "seeded"); });
  };
  const open = () => dbp || (dbp = openDb("kstudy2").then(async db => { try { await seed(db); } catch {} return db; }));
  const tx = (mode, fn) => open().then(db => run(db, mode, fn));
  return { get: k => tx("readonly", st => st.get(k)), set: (k, v) => tx("readwrite", st => st.put(v, k)) };
})();
// A mascot pack file in the app's folder, in the same format as Settings › Import mascot pack, is the default for everyone.
// Mascots imported or edited on the device ("own") win over it; ones copied from version 1 don't. Without the file, nothing changes.
const PACK_FILE = "fictional-mascots.json";
let own = false, repoPack = [];
const parsePack = d => (d?.type === "kstudy-mascot-set" ? (Array.isArray(d.mascots) ? d.mascots : []) : d?.type === "kstudy-mascot" ? [d] : []).map(normM);
const photoCount = m => m.happy.length + m.neutral.length + m.upset.length + m.body.length;
async function loadRepoPack() {
  try { const r = await fetch(PACK_FILE); if (r.ok) return parsePack(await r.json()).filter(photoCount); } catch {}
  return [];
}
function useRepoPack() {
  MS = structuredClone(repoPack);
  const sig = MS.map(m => m.name).join("|");
  if (S.settings.pack !== sig) { S.settings.pack = sig; S.settings.mascot = "random"; save(); }
}
async function loadMascots() {
  try { own = !!(await idb.get("own")); } catch {}
  repoPack = await loadRepoPack();
  if (repoPack.length && !own) { useRepoPack(); chooseMascot(); return; }
  try { const v = await idb.get("mascots"); if (Array.isArray(v)) MS = v.map(normM); } catch {}
  if (!MS.length) {
    let legacy = [];
    try { legacy = (JSON.parse(localStorage.getItem(MSKEY) || "[]") || []).map(normM); } catch {}
    if (!legacy.length) { try { const old = JSON.parse(localStorage.getItem(MKEY) || "null"); if (old) legacy = [normM(old)]; } catch {} }
    legacy = legacy.filter(m => m.happy.length + m.neutral.length + m.upset.length + m.body.length);
    if (legacy.length) { MS = legacy; try { await idb.set("mascots", MS); } catch {} }
  }
  chooseMascot();
}
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
let M = DRAWN;
let hasBg = false, bgUrl = null;
function chooseMascot() {
  const pickId = S.settings.mascot ?? "random";
  if (!MS.length || pickId === "drawn") M = DRAWN;
  else if (pickId === "random") M = MS.length > 1 ? pick(MS.filter(x => x !== M), 1)[0] : MS[0];
  else M = MS[+pickId] || MS[0];
}
const saveM = async () => {
  if (M === DRAWN && (M.happy.length + M.neutral.length + M.upset.length + M.body.length)) { MS.push(M); S.settings.mascot = String(MS.length - 1); save(); }
  try { await idb.set("mascots", MS); await idb.set("own", true); own = true; return true; } catch { return false; }
};
const hasPhotos = () => M.happy.length + M.neutral.length + M.upset.length + M.body.length > 0;
async function toBody(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, 1600 / img.height, 1100 / img.width);
    const c = document.createElement("canvas"); c.width = img.width * k | 0; c.height = img.height * k | 0;
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/webp", 0.92);
  } finally { URL.revokeObjectURL(url); }
}
function face(mood) {
  const mouth = { happy: "M38 62q12 12 24 0", neutral: "M40 64h20", upset: "M38 68q12-10 24 0" }[mood];
  const brow = mood === "upset" ? '<path d="M33 40l12 4M67 40l-12 4" stroke="#3a1d10" stroke-width="3" stroke-linecap="round"/>' : "";
  return `<svg viewBox="0 0 100 100" class="face"><circle cx="50" cy="56" r="34" fill="#ffd9b8"/><path d="M14 36Q50-6 86 36z" fill="#cd2e3a"/><rect x="12" y="32" width="76" height="10" rx="5" fill="#fff"/><circle cx="88" cy="22" r="7" fill="#fff"/>${brow}<circle cx="39" cy="52" r="4" fill="#3a1d10"/><circle cx="61" cy="52" r="4" fill="#3a1d10"/><circle cx="31" cy="62" r="5" fill="#ff9aa2" opacity=".6"/><circle cx="69" cy="62" r="5" fill="#ff9aa2" opacity=".6"/><path d="${mouth}" stroke="#3a1d10" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`;
}
function mascot(mood = "neutral", cls = "") {
  const list = M[mood].length ? M[mood] : mood === "upset" ? M.neutral.concat(M.happy) : mood === "neutral" ? M.happy.concat(M.upset) : M.neutral.concat(M.upset);
  const img = list.length ? `<img src="${esc(pick(list, 1)[0])}" alt="${esc(M.name)}">` : face(mood);
  const st = mood === "happy" ? pick(["✨", "💖", "🎉", "⭐", "🥰", "💯", "🌟"], 3) : mood === "upset" ? pick(["💢", "😤", "💧", "❗", "😠"], 3) : [];
  return `<div class="av ${mood} ${cls}">${img}${st.map((x, i) => `<span class="stk s${i}" aria-hidden="true">${x}</span>`).join("")}</div>`;
}
const qHead = (text, mood = "neutral") => `<div class="mrow">${mascot(mood)}<div class="bubble"><small>${esc(M.name)}</small>${esc(text)}</div></div>`;
const CHEER = [["잘했어요!", "Well done!"], ["최고예요!", "You're the best!"], ["대박!", "Amazing!"], ["완벽해요!", "Perfect!"], ["맞아요!", "That's right!"], ["화이팅!", "Keep going!"]];
const SCOLD = [["아이고…", "Oh no…"], ["다시 해 봐요!", "Try again!"], ["집중하세요!", "Focus!"], ["틀렸어요!", "That's wrong!"], ["에이~", "Come on~"]];
async function toSquare(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const S2 = Math.min(800, img.width, img.height), c = document.createElement("canvas"); c.width = c.height = S2;
    const s = Math.min(img.width, img.height), sx = (img.width - s) / 2, sy = Math.max(0, (img.height - s) / 4);
    c.getContext("2d").drawImage(img, sx, sy, s, s, 0, 0, S2, S2);
    return c.toDataURL("image/jpeg", 0.92);
  } finally { URL.revokeObjectURL(url); }
}

// ---------- step builders ----------
function mcMeaning(w, pool) {
  return { t: "mc", q: "What does this mean?", ko: w.ko, choices: shuffle([w.en, ...similar(w.ko, ALLWORDS.map(x => x.ko), 3).map(k => TR.get(k))]), answer: w.en, word: w.ko };
}
function mcKorean(w, pool) {
  return { t: "mc", q: "Which one means this?", en: w.en, kochoices: true, choices: shuffle([w.ko, ...similar(w.ko, ALLWORDS.map(x => x.ko), 3)]), answer: w.ko, word: w.ko };
}
function mcListen(w, pool) {
  if (!canSpeak()) return mcMeaning(w, pool);
  return { t: "mc", q: "What do you hear?", listen: w.ko, kochoices: true, choices: shuffle([w.ko, ...similar(w.ko, ALLWORDS.map(x => x.ko), 3)]), answer: w.ko, word: w.ko };
}
const typeStep = w => ({ t: "type", q: "Write this in Korean", en: w.en, answer: w.ko, word: w.ko });
const matchStep = ws => ({ t: "match", q: "Tap the matching pairs", pairs: ws.map(w => [w.ko, w.en]) });

function sentSteps(s, pool, kind) {
  const all = pool.length > 3 ? pool : sentencesOf({ sentences: pool });
  if (kind === "fill") {
    const shown = s.ko.replace(s.blank, "____");
    return { t: "mc", q: "Fill in the blank", fill: shown, sub: s.en, kochoices: true, choices: shuffle([s.blank, ...s.opts]), answer: s.blank, say: s.ko, isFill: true, full: s.ko };
  }
  if (kind === "meaning") {
    return { t: "mc", q: "What does this mean?", ko: s.ko, choices: shuffle([s.en, ...pick(all.filter(x => x.en !== s.en).map(x => x.en), 2)]), answer: s.en };
  }
  // build
  const toks = s.ko.replace(/[.?!,]/g, "").split(" ");
  const extra = pick(all.filter(x => x !== s).flatMap(x => x.ko.replace(/[.?!,]/g, "").split(" ")).filter(t => !toks.includes(t)), Math.min(3, Math.max(1, 6 - toks.length)));
  return { t: "build", q: "Write this in Korean", en: s.en, answer: toks, tiles: shuffle([...toks, ...extra]), say: s.ko };
}

function buildLesson(l) {
  const first = !S.done[l.id];
  const steps = [];
  if (l.type === "vocab") {
    const pool = l.w.length >= 6 ? l.w : ALLWORDS;
    if (first) {
      for (let i = 0; i < l.w.length; i += 5) {
        const g = l.w.slice(i, i + 5);
        g.forEach(w => steps.push({ t: "teach", w }));
        if (g.length >= 3) steps.push(matchStep(g));
        g.forEach((w, k) => steps.push([mcMeaning, mcKorean, mcListen][k % 3](w, pool)));
      }
      pick(l.w, 2).forEach(w => steps.push(typeStep(w)));
    } else {
      const ws = shuffle(l.w);
      steps.push(matchStep(ws.slice(0, 5)));
      ws.slice(0, 10).forEach((w, k) => steps.push([mcMeaning, mcKorean, mcListen, mcMeaning, typeStep][k % 5](w, pool)));
      return [steps[0], ...shuffle(steps.slice(1))];
    }
  } else if (l.type === "grammar") {
    if (first || Math.random() < 0.5) steps.push({ t: "tips", title: l.title, tips: l.tips });
    const ss = shuffle(l.sentences);
    ss.forEach((s, i) => steps.push(sentSteps(s, l.sentences, first ? ["fill", "fill", "build", "meaning"][i % 4] : ["fill", "build", "build", "meaning"][i % 4])));
  } else if (l.type === "dialog") {
    const lines = l.lines.map(([who, ko, en]) => ({ who, ko, en }));
    steps.push({ t: "dialog", lines });
    const sent = lines.map(x => ({ ko: x.ko, en: x.en }));
    const others = LESSONS.filter(x => x.type === "dialog").flatMap(x => x.lines.map(y => y[1]));
    const qs = [];
    for (let i = 1; i < lines.length; i++) {
      qs.push({ t: "mc", q: "Choose the best reply", ctx: lines[i - 1], kochoices: true,
        choices: shuffle([lines[i].ko, ...pick(others.filter(o => o !== lines[i].ko && o !== lines[i - 1].ko), 2)]), answer: lines[i].ko, say: lines[i].ko });
    }
    steps.push(...qs);
    pick(sent.filter(s => s.ko.split(" ").length <= 7), 3).forEach(s => steps.push(sentSteps(s, sent, "build")));
    pick(sent, 2).forEach(s => steps.push(sentSteps(s, sent, "meaning")));
  }
  return steps;
}

function buildPractice() {
  const seen = ALLWORDS.filter(w => S.words[w.ko]);
  const base = seen.length >= 8 ? seen : ALLWORDS.filter(w => w.lesson.unit.id === "u7");
  const now = Date.now();
  const ws = [...base].sort((a, b) => {
    const A = wst(a.ko), B = wst(b.ko);
    return (A.due > now) - (B.due > now) || A.s - B.s || Math.random() - 0.5;
  }).slice(0, 12);
  const steps = [matchStep(pick(ws, 5))];
  ws.forEach((w, k) => steps.push([mcListen, mcKorean, typeStep, mcMeaning][k % 4](w, ALLWORDS)));
  const sents = LESSONS.filter(l => l.type === "grammar" && S.done[l.id]).flatMap(l => l.sentences);
  pick(sents, 3).forEach(s => steps.push(sentSteps(s, sents, "build")));
  return [steps[0], ...shuffle(steps.slice(1))];
}

// ---------- numbers practice ----------
function numSteps(set) {
  const items = [], seenKo = new Set();
  for (let k = 0; items.length < 10 && k < 200; k++) { const it = set.gen(); if (!seenKo.has(it.ko)) { seenKo.add(it.ko); items.push(it); } }
  const pool = []; for (let k = 0; k < 60; k++) pool.push(set.gen());
  const others = (it, n) => {
    const seen = new Set([it.ko, it.en]), out = [];
    const ranked = pool.map(x => [x, alike(it.ko, x.ko) + Math.random() * 2]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    for (const x of ranked) { if (out.length >= n) break; if (!seen.has(x.ko) && !seen.has(x.en)) { seen.add(x.ko); seen.add(x.en); out.push(x); } }
    return out;
  };
  const tr = list => Object.fromEntries(list.flatMap(x => [[x.ko, x.en], [x.en, x.ko]]));
  const steps = [{ t: "tips", title: set.title, tips: set.tips }];
  items.forEach((it, i) => {
    const o = others(it, 3), all = [it, ...o];
    const kind = ["ko", "en", "listen", "type", "ko", "en", "type", "listen", "ko", "type"][i];
    if (kind === "ko") steps.push({ t: "mc", q: "Which is the Korean for this?", en: it.en, kochoices: true, choices: shuffle(all.map(x => x.ko)), answer: it.ko, say: it.ko, trmap: tr(all) });
    else if (kind === "en") steps.push({ t: "mc", q: "What does this mean?", ko: it.ko, choices: shuffle(all.map(x => x.en)), answer: it.en, trmap: tr(all) });
    else if (kind === "listen" && canSpeak()) steps.push({ t: "mc", q: "What do you hear?", listen: it.ko, choices: shuffle(all.map(x => x.en)), answer: it.en, trmap: tr(all) });
    else steps.push({ t: "type", q: "Write this in Korean", en: it.en, answer: it.ko, alts: it.alts || [] });
  });
  return steps;
}
function startNumbers(id) {
  const set = NUMSETS.flatMap(g => g.sets).find(s => s.id === id);
  if (set) startLesson({ id: set.id, title: set.title }, false, numSteps(set));
}

// ---------- lesson runner ----------
let R = null; // running lesson
window.kdebug = () => R;
const L = $("#lesson");

function startLesson(l, practice, custom) {
  if ((S.settings.mascot ?? "random") === "random") chooseMascot();
  const steps = custom || (practice ? buildPractice() : buildLesson(l));
  R = { l, practice, steps, i: 0, total: steps.length, right: 0, tries: 0, combo: 0, retried: new Set() };
  L.hidden = false; document.body.style.overflow = "hidden";
  history.pushState({ lesson: 1 }, "");
  renderStep();
}
function quitLesson(fromPop) {
  try { window.speechSynthesis?.cancel(); } catch {}
  R = null; L.hidden = true; L.innerHTML = ""; document.body.style.overflow = "";
  if (!fromPop && history.state?.lesson) history.back();
  render();
}
addEventListener("popstate", () => { if (R) quitLesson(true); });

function shell(body, foot) {
  const pct = Math.round(100 * R.i / R.steps.length);
  L.innerHTML = `<div class="lhead"><button class="x" id="quit" aria-label="Quit lesson">${CLOSE}</button><div class="prog ${R.combo >= 3 ? "hot" : ""}"><i style="width:${pct}%"></i></div><span class="cmb ${R.combo >= 2 ? "on" : ""}" id="cmb">${R.combo >= 2 ? `🔥 x${R.combo}` : ""}</span></div>
  <div class="lbody">${body}</div><div class="lfoot" id="foot"><div class="in">${foot}</div></div>`;
  $("#quit").onclick = () => quitLesson();
  L.querySelectorAll("[data-say]").forEach(b => b.onclick = () => speak(b.dataset.say, b.classList.contains("slow")));
}
const spkBtn = (t, cls = "") => `<button class="spk ${cls}" data-say="${esc(t)}" aria-label="Play audio">${cls.includes("slow") ? TURTLE : SPK}</button>`;

function renderStep() {
  if (R.i >= R.steps.length) return finish();
  const st = R.steps[R.i];
  const cont = '<button class="big" id="go">Continue</button>';
  if (st.t === "teach") {
    shell(`<div class="teach">${mascot("happy", "mid")}<span class="tag">New word</span><div class="ko">${esc(st.w.ko)}</div><div class="en">${esc(st.w.en)}</div>
      <div class="row" style="justify-content:center;margin-top:22px;gap:14px">${spkBtn(st.w.ko)}${spkBtn(st.w.ko, "slow")}</div></div>`, cont);
    wst(st.w.ko); save();
    if (S.settings.auto) speak(st.w.ko);
    $("#go").onclick = next;
  } else if (st.t === "tips") {
    shell(`${qHead(st.title + ": read these tips")}<div class="tips">${st.tips.map(([h, p]) => `<h3>${esc(h)}</h3><p>${esc(p)}</p>`).join("")}</div>`, cont);
    $("#go").onclick = next;
  } else if (st.t === "dialog") {
    shell(`${qHead("Read the conversation first. Tap a line to hear it.")}<div class="dlg">${st.lines.map(x => `<div class="bub">${spkBtn(x.ko)}<div><div class="who">${esc(x.who)}</div><div class="ko">${esc(x.ko)}</div><div class="en">${esc(x.en)}</div></div></div>`).join("")}</div>`, cont);
    $("#go").onclick = next;
  } else if (st.t === "mc") renderMC(st);
  else if (st.t === "match") renderMatch(st);
  else if (st.t === "build") renderBuild(st);
  else if (st.t === "type") renderType(st);
}
const checkFoot = '<button class="big" id="go" disabled>Check</button>';

function renderMC(st) {
  let top = "";
  if (st.listen) top = `<div style="display:flex;justify-content:center;gap:14px;align-items:center">${spkBtn(st.listen, "huge")}${spkBtn(st.listen, "slow")}</div>`;
  else if (st.ko) top = `<div class="prompt">${spkBtn(st.ko)}<div class="ko">${esc(st.ko)}</div></div>`;
  else if (st.en) top = `<div class="prompt"><div class="en">${esc(st.en)}</div></div>`;
  else if (st.fill) top = `<div class="prompt"><div><div class="ko">${esc(st.fill).replace("____", '<span class="blank">&nbsp;</span>')}</div><div class="note">${esc(st.sub)}</div></div></div>`;
  else if (st.ctx) top = `<div class="prompt">${spkBtn(st.ctx.ko)}<div><div class="note">${esc(st.ctx.who)}</div><div class="ko" style="font-size:22px">${esc(st.ctx.ko)}</div><div class="note">${esc(st.ctx.en)}</div></div></div>`;
  shell(`${qHead(st.q)}${top}<div class="choices">${st.choices.map((c, i) => `<button class="ch ${st.kochoices ? "ko" : ""}" data-i="${i}">${esc(c)}</button>`).join("")}</div>`, checkFoot);
  const say = st.listen || st.ko || st.ctx?.ko;
  if (S.settings.auto && say) setTimeout(() => speak(say), 250);
  let sel = null;
  L.querySelectorAll(".ch").forEach(b => b.onclick = () => {
    L.querySelectorAll(".ch").forEach(x => x.classList.remove("sel"));
    b.classList.add("sel"); sel = st.choices[+b.dataset.i]; $("#go").disabled = false;
    if (st.kochoices && !st.ctx) speak(sel);
  });
  $("#go").onclick = () => {
    const ok = sel === st.answer;
    L.querySelectorAll(".ch").forEach(b => { const c = st.choices[+b.dataset.i]; b.disabled = true;
      if (c === st.answer) b.classList.add("right"); else if (c === sel) b.classList.add("wrong");
      const tr = st.trmap ? st.trmap[c] : st.isFill ? (c === st.answer ? "✓ " : "✗ ") + (window.GLOSS?.[c] || (c === st.answer ? "correct" : "doesn't fit here")).replace(/^✗ /, "") : st.kochoices ? TR.get(c) : RTR.get(c);
      if (tr) b.insertAdjacentHTML("beforeend", `<small class="tr">${esc(tr)}</small>`); });
    hitFx(L.querySelector(".ch.sel"), ok);
    const ansTr = st.trmap ? `${st.answer} · ${st.trmap[st.answer]}` : st.isFill ? `${st.full} · ${st.sub}` : st.kochoices ? `${st.answer}${TR.get(st.answer) ? " · " + TR.get(st.answer) : ""}` : `${st.answer}${RTR.get(st.answer) ? " · " + RTR.get(st.answer) : ""}`;
    result(ok, ansTr, st.word, st.say || (st.kochoices ? st.answer : st.ko));
  };
}

function renderMatch(st) {
  const left = shuffle(st.pairs.map(p => p[0])), right = shuffle(st.pairs.map(p => p[1]));
  shell(`${qHead(st.q)}<div class="match">${left.map((k, i) => `<button class="ch ko" data-k="${esc(k)}" style="grid-column:1;grid-row:${i + 1}">${esc(k)}</button>`).join("")}
    ${right.map((e, i) => `<button class="ch" data-e="${esc(e)}" style="grid-column:2;grid-row:${i + 1}">${esc(e)}</button>`).join("")}</div>`, '<button class="big" id="go" disabled>Continue</button>');
  const map = Object.fromEntries(st.pairs);
  let a = null, b = null, left_ = st.pairs.length, miss = false;
  const tryPair = () => {
    if (!a || !b) return;
    const k = a.dataset.k, e = b.dataset.e;
    if (map[k] === e) {
      [a, b].forEach(x => { x.classList.remove("sel"); x.classList.add("right"); x.disabled = true; });
      markWord(k, true); beep(true); left_--; hitFx(b, true);
      if (!left_) { R.right++; R.tries++; R.combo = miss ? 0 : (R.combo || 0) + 1; comboMeter(); save(); $("#go").disabled = false; $("#go").textContent = "Continue"; $("#go").onclick = next; }
    } else {
      miss = true; beep(false); buzz([50, 40, 50]); const aa = a, bb = b;
      [aa, bb].forEach(x => x.classList.add("wrong")); setTimeout(() => [aa, bb].forEach(x => x.classList.remove("wrong", "sel")), 500);
    }
    a = b = null;
  };
  L.querySelectorAll(".ch[data-k]").forEach(x => x.onclick = () => { L.querySelectorAll(".ch[data-k]").forEach(y => y.classList.remove("sel")); x.classList.add("sel"); a = x; speak(x.dataset.k); tryPair(); });
  L.querySelectorAll(".ch[data-e]").forEach(x => x.onclick = () => { L.querySelectorAll(".ch[data-e]").forEach(y => y.classList.remove("sel")); x.classList.add("sel"); b = x; tryPair(); });
}

function renderBuild(st) {
  shell(`${qHead(st.q)}<div class="prompt"><div class="en">${esc(st.en)}</div></div>
    <div class="answer" id="ans"></div><div class="bank">${st.tiles.map((t, i) => `<button class="tk" data-i="${i}">${esc(t)}</button>`).join("")}</div>`, checkFoot);
  const chosen = [];
  const ans = $("#ans");
  const draw = () => {
    ans.innerHTML = chosen.map((i, n) => `<button class="tk" data-n="${n}">${esc(st.tiles[i])}</button>`).join("");
    ans.querySelectorAll(".tk").forEach(b => b.onclick = () => { const i = chosen.splice(+b.dataset.n, 1)[0]; L.querySelector(`.bank .tk[data-i="${i}"]`).classList.remove("used"); draw(); });
    $("#go").disabled = !chosen.length;
  };
  L.querySelectorAll(".bank .tk").forEach(b => b.onclick = () => { if (b.classList.contains("used")) return; b.classList.add("used"); chosen.push(+b.dataset.i); speak(st.tiles[+b.dataset.i]); draw(); });
  $("#go").onclick = () => {
    const got = chosen.map(i => st.tiles[i]).join(" ");
    const ok = norm(got) === norm(st.answer.join(" "));
    L.querySelectorAll(".tk").forEach(b => b.disabled = true);
    R.combo = ok ? R.combo : 0; hitFx($("#ans"), ok);
    result(ok, `${st.say} · ${st.en}`, null, st.say, got);
  };
}

function renderType(st) {
  shell(`${qHead(st.q)}<div class="prompt"><div class="en">${esc(st.en)}</div></div>
    <input class="typein" id="tin" lang="ko" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="한국어로 쓰세요">
    <div id="hintbox"></div>
    <div class="row" style="margin-top:10px"><button class="big ghost" id="hint">Hint</button></div>
    <button class="skip" id="skip">Can't type Korean right now</button>`, checkFoot);
  const tin = $("#tin");
  let hints = 0;
  const S_ = [...st.answer];
  $("#hint").onclick = () => {
    hints++; st.hinted = true;
    const box = $("#hintbox");
    if (hints === 1) {
      const show = Math.max(1, Math.ceil(syl(st.answer).length / 3));
      let n = 0;
      box.innerHTML = `<div class="hint">${S_.map(c => c === " " ? "&nbsp;&nbsp;" : /[\uAC00-\uD7A3]/.test(c) && n++ < show ? `<b>${esc(c)}</b>` : /[\uAC00-\uD7A3]/.test(c) ? "<i>_</i>" : esc(c)).join("")}</div>`;
      $("#hint").textContent = "More help";
    } else {
      const extra = pick(ALLWORDS.flatMap(w => syl(w.ko)).filter(c => !S_.includes(c)).sort(() => 0), 40);
      const close = extra.map(c => [c, alike(S_.find(x => /[\uAC00-\uD7A3]/.test(x)) || c, c)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
      const tiles = shuffle([...syl(st.answer), ...close]);
      box.innerHTML = `<p class="note">Tap the syllables in order:</p><div class="bank">${tiles.map(c => `<button class="tk">${esc(c)}</button>`).join("")}<button class="tk" data-sp="1">␣</button><button class="tk" data-bk="1">⌫</button></div>`;
      box.querySelectorAll(".tk").forEach(b => b.onclick = () => {
        if (b.dataset.bk) tin.value = [...tin.value].slice(0, -1).join(""); else tin.value += b.dataset.sp ? " " : b.textContent;
        tin.oninput();
      });
      $("#hint").parentNode.remove();
    }
  };
  tin.oninput = () => $("#go").disabled = !tin.value.trim();
  tin.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); if (!e.isComposing && tin.value.trim() && !$("#go").disabled) $("#go").click(); } };
  $("#skip").onclick = () => { R.steps[R.i] = mcKorean(ALLWORDS.find(w => w.ko === st.answer) || { ko: st.answer, en: st.en }, ALLWORDS); renderStep(); };
  let second = false;
  $("#go").onclick = () => {
    const okv = v => [st.answer, ...(st.alts || [])].some(a => norm(v) === norm(a));
    const ok = okv(tin.value);
    if (!ok && !second) {
      const d = nearDiff(tin.value, st.answer);
      if (d) {
        hitFx(tin, false);
        second = true;
        $("#hintbox").insertAdjacentHTML("afterbegin", `<div class="near"><b>Almost! Try once more.</b><div class="diff">${d}</div></div>`);
        beep(false); tin.focus();
        return;
      }
    }
    hitFx(tin, ok);
    tin.disabled = true; const h = $("#hint"); if (h) h.disabled = true; result(ok, `${st.answer}${(st.alts || []).filter(a => norm(a) !== norm(st.answer)).map(a => " (or " + a + ")").join("")} · ${st.en}`, st.hinted ? null : st.word, st.answer, tin.value.trim()); };
}

// syllable-level alignment: green for right syllables, amber for wrong, missing or extra ones.
// Returns HTML when the typed answer is at most 2 syllables off (and at least one is right), else null.
function nearDiff(typed, answer) {
  const a = [...typed.replace(/\s/g, "")], b = [...answer.replace(/\s/g, "")];
  const D = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => i ? (j ? 0 : i) : j));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  const dist = D[a.length][b.length];
  if (!dist || dist > 2 || b.length < 2) return null;
  const out = []; let i = a.length, j = b.length, same = 0;
  while (i || j) {
    if (i && j && D[i][j] === D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      const m = a[i - 1] === b[j - 1]; same += m;
      out.unshift(`<span class="${m ? "g" : "a"}">${esc(a[i - 1])}</span>`); i--; j--;
    } else if (i && D[i][j] === D[i - 1][j] + 1) { out.unshift(`<span class="a x">${esc(a[i - 1])}</span>`); i--; }
    else { out.unshift('<span class="a">_</span>'); j--; }
  }
  return same ? out.join("") : null;
}
// ---------- hit feedback: pop, hitmarker, +XP, vibration, combo meter, streak banners ----------
function buzz(p) { try { navigator.vibrate?.(p); } catch {} }
function hitFx(el, ok) {
  if (!el) return;
  el.classList.remove("hitpop", "misshake"); void el.offsetWidth;
  el.classList.add(ok ? "hitpop" : "misshake");
  if (!ok) { buzz([50, 40, 50]); return; }
  buzz(R && R.combo >= 2 ? [20, 30, 40] : 25);
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const hm = document.createElement("div"); hm.className = "hm"; hm.innerHTML = "<i></i><i></i><i></i><i></i>";
  hm.style.left = x + "px"; hm.style.top = y + "px";
  const pl = document.createElement("div"); pl.className = "plus"; pl.textContent = "+" + (R && R.combo >= 2 ? 10 + 5 * Math.min(R.combo, 6) : 10);
  pl.style.left = Math.min(innerWidth - 40, r.right - 30) + "px"; pl.style.top = y + "px";
  document.body.append(hm, pl); setTimeout(() => { hm.remove(); pl.remove(); }, 950);
}
const STREAKS = { 3: ["3 연속!", "STREAK"], 5: ["5 연속! 대박!", "UNSTOPPABLE"], 7: ["7 연속!", "ON FIRE"], 10: ["10 연속! 천재!", "LEGENDARY"], 15: ["15 연속!", "GODLIKE"] };
function comboMeter() {
  const c = $("#cmb"), pr = L.querySelector(".prog");
  if (!c || !R) return;
  c.textContent = R.combo >= 2 ? `🔥 x${R.combo}` : "";
  c.classList.toggle("on", R.combo >= 2);
  pr?.classList.toggle("hot", R.combo >= 3);
  if (R.combo >= 2) { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }
  const sb = STREAKS[R.combo];
  if (sb) {
    const b = document.createElement("div"); b.className = "banner"; b.innerHTML = `<b>${sb[0]}<small>${sb[1]}</small></b>`;
    document.body.append(b); setTimeout(() => b.remove(), 1600); buzz([30, 40, 30, 40, 60]);
  }
}
function result(ok, answer, word, say, yours) {
  R.tries++;
  R.combo = ok ? (R.combo || 0) + 1 : 0;
  if (ok) R.right++;
  else if (!R.retried.has(R.i)) { R.retried.add(R.steps.length); R.steps.push(R.steps[R.i]); }
  if (word) markWord(word, ok);
  save(); beep(ok);
  if (say) setTimeout(() => speak(say), 200);
  const foot = $("#foot");
  foot.className = "lfoot " + (ok ? "ok" : "bad");
  const [k, e] = pick(ok ? CHEER : SCOLD, 1)[0];
  foot.querySelector(".in").innerHTML = `<div class="fbrow">${mascot(ok ? "happy" : "upset", "pop")}<div class="fb"><b>${k} <small>${e}</small></b>${yours != null && !ok ? `<span class="yours">You wrote: ${esc(yours)}</span>` : ""}<span>${ok ? "" : "Answer: "}${esc(answer)}</span></div></div><button class="big" id="go">Continue</button>`;
  if (ok && R.combo >= 3) showCombo(foot);
  comboMeter();
  const shownAt = Date.now();
  $("#go").onclick = () => { if (Date.now() - shownAt > 400) next(); };
}
function bodyImg(cls) { return M.body?.length ? `<img class="${cls}" src="${esc(pick(M.body, 1)[0])}" alt="${esc(M.name)}">` : ""; }
function showCombo(foot) {
  const img = bodyImg("cbody") || mascot("happy", "huge");
  const st = pick(["✨", "💖", "🎉", "⭐", "🔥", "💯", "🌟", "🥰"], 5);
  const el = document.createElement("div");
  el.className = "combo"; el.style.bottom = foot.offsetHeight + "px";
  el.innerHTML = `${img}${st.map((x, i) => `<span class="stk c${i}" aria-hidden="true">${x}</span>`).join("")}<div class="cbadge">${R.combo}연속! <small>${R.combo} in a row</small></div>`;
  L.appendChild(el);
  foot.querySelector(".fb b").innerHTML = `${R.combo}연속! 대박! <small>${R.combo} in a row!</small>`;
}
function next() { R.i++; renderStep(); }

function finish() {
  const acc = R.tries ? Math.round(100 * R.right / R.tries) : 100;
  const gain = 10 + (acc === 100 ? 5 : 0) + (R.practice ? 0 : 0);
  const d = today();
  S.xp += gain; S.days[d] = (S.days[d] || 0) + gain;
  if (S.lastDay !== d) { S.streak = S.lastDay === yesterday() ? S.streak + 1 : 1; S.lastDay = d; }
  if (!R.practice) S.done[R.l.id] = (S.done[R.l.id] || 0) + 1;
  save(); beep(true);
  const good = acc >= 60;
  L.innerHTML = `<div class="lbody"><div class="done">${good && M.body?.length ? bodyImg("dbody") : mascot(good ? "happy" : "upset", "huge pop")}<h1>${acc === 100 ? "완벽해요! Perfect!" : good ? "Lesson complete!" : "다음엔 더 잘해요!"}</h1>
    <p class="note">${R.practice ? "Practice session" : esc(R.l.title)}</p>
    <div class="cards"><div class="tile"><b>+${gain}</b><small>XP</small></div><div class="tile"><b>${acc}%</b><small>accuracy</small></div>
    <div class="tile"><b>${S.streak}</b><small>day streak</small></div><div class="tile"><b>${S.days[d]}/${S.settings.goal}</b><small>today's goal</small></div></div>
    </div></div><div class="lfoot"><div class="in"><button class="big" id="go">Continue</button></div></div>`;
  $("#go").onclick = () => quitLesson();
}

// ---------- screens ----------
let tab = "learn";
function header() {
  $("#streak b").textContent = S.streak;
  $("#xp b").textContent = S.days[today()] || 0;
}
function render() {
  header();
  document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === tab));
  const v = $("#view");
  if (tab === "learn") v.innerHTML = learnView();
  if (tab === "practice") v.innerHTML = practiceView();
  if (tab === "words") v.innerHTML = wordsView();
  if (tab === "settings") v.innerHTML = settingsView();
  bind();
}
function learnView() {
  const t = S.days[today()] || 0, g = S.settings.goal;
  const nextL = LESSONS.find(l => !S.done[l.id] && l.unit.id === "u7") || LESSONS.find(l => !S.done[l.id]);
  const greet = t >= g ? ["오늘 목표 달성! 대박!", "Daily goal done!", "happy"] : t ? ["조금만 더! 화이팅!", "A little more, you can do it!", "happy"] : ["오늘도 공부해요!", "Let's study today!", "neutral"];
  let html = `<div class="mrow home">${bodyImg("hbody") || mascot(greet[2])}<div class="bubble"><small>${esc(M.name)}</small>${greet[0]}<br><span class="note">${greet[1]}</span></div></div><div class="goal"><b>Daily goal</b><div class="bar"><i style="width:${Math.min(100, 100 * t / g)}%"></i></div><small>${t} / ${g} XP</small></div>`;
  html += COURSE.map(u => `<section class="unit" id="${u.id}"><h2>${esc(u.title)}<span>${esc(u.ko)} · ${esc(u.desc)}</span></h2><div class="path">
    ${u.lessons.map((l, i) => { const n = S.done[l.id] || 0;
      return `<button class="node p${i % 8} ${n ? "done" : ""} ${l === nextL ? "next" : ""}" data-l="${l.id}"><span class="dot">${ICON[l.type]}${n ? `<span class="lvl">${n}</span>` : ""}</span><span class="lbl">${esc(l.title)}</span></button>`; }).join("")}
    </div></section>`).join("");
  return html;
}
function practiceView() {
  const seen = ALLWORDS.filter(w => S.words[w.ko]);
  const due = seen.filter(w => wst(w.ko).due <= Date.now()).length;
  const strong = seen.filter(w => wst(w.ko).s >= 4).length;
  return `<div class="page"><h1>Practice</h1><p class="lead">A mixed review of the words you've met, weakest and due words first.</p>
    <div class="cards" style="grid-template-columns:1fr 1fr 1fr"><div class="tile"><b>${seen.length}</b><small>words seen</small></div><div class="tile"><b>${due}</b><small>due now</small></div><div class="tile"><b>${strong}</b><small>strong</small></div></div>
    <button class="big" id="prac">Start practice</button>
    <p class="note" style="margin-top:16px">${seen.length < 8 ? "You haven't seen many words yet, so practice will use Unit 7 words." : "Each correct answer pushes a word further out; mistakes bring it back sooner."}</p>
    <h2 class="numh">Numbers</h2>
    ${NUMSETS.map(g => `<h3>${esc(g.group)}</h3><div class="numgrid">${g.sets.map((s, i) => `<button class="numbtn ${S.done[s.id] ? "done" : ""}" data-num="${s.id}"><span class="n">${i + 1}</span><span>${esc(s.title)}</span>${S.done[s.id] ? `<small>${S.done[s.id]}×</small>` : ""}</button>`).join("")}</div>`).join("")}
    <p class="note">New questions every time you play.</p></div>`;
}
function wordsView() {
  return `<div class="page"><h1>Words</h1><p class="lead">${ALLWORDS.length} words. Tap a word to hear it.</p>
    <input class="search" id="q" type="search" placeholder="Search Korean or English"><div class="wl" id="wl">${wordList("")}</div></div>`;
}
function wordList(q) {
  q = q.trim().toLowerCase();
  return COURSE.map(u => {
    const ws = ALLWORDS.filter(w => w.lesson.unit === u && (!q || w.ko.includes(q) || w.en.toLowerCase().includes(q)));
    if (!ws.length) return "";
    return `<h3>${esc(u.title)}</h3>` + ws.map(w => { const s = S.words[w.ko]?.s || 0;
      return `<button class="w" data-say="${esc(w.ko)}"><span class="k">${esc(w.ko)}</span><span class="e">${esc(w.en)}</span><span class="str">${[1, 2, 3, 4, 5].map(i => `<i class="${s >= i ? "on" : ""}"></i>`).join("")}</span></button>`; }).join("");
  }).join("") || '<p class="note">No matches.</p>';
}
function settingsView() {
  const st = S.settings;
  return `<div class="page"><h1>Settings</h1>
    <div class="set"><label for="s-sound">Sound effects</label><input type="checkbox" class="switch" id="s-sound" ${st.sound ? "checked" : ""}></div>
    <div class="set"><label for="s-auto">Play Korean audio automatically</label><input type="checkbox" class="switch" id="s-auto" ${st.auto ? "checked" : ""}></div>
    <div class="set"><label for="s-goal">Daily goal</label><select id="s-goal">${[10, 20, 30, 50].map(g => `<option value="${g}" ${g == st.goal ? "selected" : ""}>${g} XP</option>`).join("")}</select></div>
    <div class="set"><label for="s-rate">Speech speed<small>${st.rate}×</small></label><input type="range" id="s-rate" min="0.5" max="1.2" step="0.1" value="${st.rate}"></div>
    <div class="set"><label>Korean voice<small>${voice ? esc(voice.name) : canSpeak() ? "No Korean voice found yet" : "Speech isn't supported in this browser"}</small></label><button class="spk" data-say="안녕하세요. 저는 곤잘로예요." aria-label="Test voice">${SPK}</button></div>
    <p class="note">For audio offline on Android: Settings › System › Languages › Text-to-speech › Google › Install voice data › Korean.</p>
    <h3>Background</h3>
    <p class="note">${hasBg ? "Using your own background image." : "Using the painted background."} Your image stays on this phone only.</p>
    <div class="row"><label class="big ghost filebtn">Choose background image<input type="file" id="bg-file" accept="image/*" hidden></label>${hasBg ? '<button class="big ghost" id="bg-reset" style="margin:10px 0">Use painted background</button>' : ""}</div>
    <h3>Mascot</h3>
    <div class="mrow">${mascot("happy")}<div class="bubble"><small>${esc(M.name)}</small>안녕하세요!</div></div>
    <div class="set"><label for="m-pick">Mascot</label><select id="m-pick">${MS.length > 1 ? `<option value="random" ${(S.settings.mascot ?? "random") === "random" ? "selected" : ""}>Random each lesson</option>` : ""}${MS.map((m, i) => `<option value="${i}" ${M === m && (S.settings.mascot ?? "random") !== "random" ? "selected" : ""}>${esc(m.name)}</option>`).join("")}<option value="drawn" ${S.settings.mascot === "drawn" || !MS.length ? "selected" : ""}>Drawn Santa</option></select></div>
    <p class="note">Showing: ${esc(M.name)}. Photo settings below change this mascot.</p>
    <div class="set"><label for="m-name">Mascot name</label><input id="m-name" class="search" style="margin:0;max-width:50%" value="${esc(M.name)}"></div>
    <p class="note">Import a mascot pack (.json), or add your own photos for each mood. Photos stay on this phone only.</p>
    <label class="big ghost filebtn">Import mascot pack<input type="file" id="m-pack" accept=".json,application/json,text/plain,*/*" hidden></label>
    ${["happy", "neutral", "upset", "body"].map(md => `<div class="mood"><div class="set" style="border:0;padding-bottom:6px"><span>${{ happy: "Happy (right answers)", neutral: "Neutral (asking questions)", upset: "Upset (wrong answers)", body: "Full body cutouts (combos, home)" }[md]}</span>
      <label class="addph">Add photos<input type="file" accept="image/*" multiple hidden data-mood="${md}"></label></div>
      <div class="thumbs">${M[md].map((src, i) => `<button class="th ${md}" data-mood="${md}" data-i="${i}" aria-label="Remove photo"><img src="${esc(src)}" alt=""></button>`).join("") || '<span class="note">No photos: using the drawn mascot.</span>'}</div></div>`).join("")}
    <p class="note">Tap a photo to remove it.</p>
    ${hasPhotos() ? '<button class="big ghost" id="m-clear">Remove all mascot photos</button>' : ""}
    ${own && repoPack.length ? '<button class="big ghost" id="m-default">Use the built-in mascots</button>' : ""}
    <p class="note" id="mmsg"></p>
    <h3>Backup</h3>
    <p class="note">Progress is saved on this device only. Copy it to move it to another device, or paste a backup to restore it.</p>
    <textarea id="bk" placeholder="Paste a backup here"></textarea>
    <div class="row" style="margin-top:10px"><button class="big ghost" id="copy">Copy backup</button><button class="big ghost" id="restore">Restore</button></div>
    <p class="note" id="bkmsg"></p>
    <h3>Reset</h3>
    <button class="big red" id="reset">Reset all progress</button>
    <p class="note" id="rsmsg"></p></div>`;
}
function bind() {
  document.querySelectorAll("[data-l]").forEach(b => b.onclick = () => startLesson(LESSONS.find(l => l.id === b.dataset.l)));
  document.querySelectorAll("#view [data-say]").forEach(b => b.onclick = () => speak(b.dataset.say));
  const p = $("#prac"); if (p) p.onclick = () => startLesson(null, true);
  document.querySelectorAll("[data-num]").forEach(b => b.onclick = () => startNumbers(b.dataset.num));
  const q = $("#q"); if (q) q.oninput = () => { $("#wl").innerHTML = wordList(q.value); document.querySelectorAll("#wl [data-say]").forEach(b => b.onclick = () => speak(b.dataset.say)); };
  if (tab === "settings") {
    const set = (k, v) => { S.settings[k] = v; save(); };
    $("#s-sound").onchange = e => set("sound", e.target.checked);
    $("#s-auto").onchange = e => set("auto", e.target.checked);
    $("#s-goal").onchange = e => { set("goal", +e.target.value); header(); };
    $("#s-rate").onchange = e => { set("rate", +e.target.value); render(); };
    $("#copy").onclick = async () => { const t = JSON.stringify(S); $("#bk").value = t; try { await navigator.clipboard.writeText(t); $("#bkmsg").textContent = "Copied to clipboard."; } catch { $("#bkmsg").textContent = "Select the text above and copy it."; } };
    $("#restore").onclick = () => { try { const d = JSON.parse($("#bk").value); if (!d || typeof d !== "object" || !("words" in d)) throw 0; S = Object.assign(structuredClone(DEF), d); save(); render(); $("#bkmsg").textContent = "Restored."; } catch { $("#bkmsg").textContent = "That doesn't look like a backup."; } };
    $("#bg-file").onchange = async e => { const f = e.target.files[0]; if (!f) return; try { await idb.set("bg", f); applyBg(f); render(); } catch { $("#mmsg").textContent = "Couldn't save that image."; } };
    const br = $("#bg-reset"); if (br) br.onclick = async () => { try { await idb.set("bg", null); } catch {} applyBg(null); render(); };
    $("#m-pick").onchange = e => { S.settings.mascot = e.target.value; save(); chooseMascot(); render(); };
    $("#m-name").onchange = e => { M.name = e.target.value.trim() || "산타"; saveM(); };
    $("#m-pack").onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try { const d = JSON.parse(await f.text());
        const packs = parsePack(d);
        if (!packs.length) throw 0;
        const prev = MS; MS = packs;
        S.settings.mascot = MS.length > 1 ? "random" : "0"; save(); chooseMascot();
        if (!(await saveM())) { MS = prev; chooseMascot(); throw 1; }
        render(); $("#mmsg").textContent = `Imported ${MS.map(m => m.name).join(", ")}.`;
      } catch (er) { $("#mmsg").textContent = er === 1 ? "Not enough storage space for these photos." : "That file isn't a mascot pack."; }
    };
    document.querySelectorAll("input[data-mood]").forEach(inp => inp.onchange = async () => {
      for (const f of inp.files) { try { M[inp.dataset.mood].push(await (inp.dataset.mood === "body" ? toBody(f) : toSquare(f))); } catch {} }
      if (!(await saveM())) { M[inp.dataset.mood].splice(-inp.files.length); $("#mmsg").textContent = "Not enough storage space."; return; }
      render();
    });
    document.querySelectorAll(".th").forEach(b => b.onclick = () => { M[b.dataset.mood].splice(+b.dataset.i, 1); saveM(); render(); });
    const mc = $("#m-clear"); if (mc) mc.onclick = () => { M.happy = []; M.neutral = []; M.upset = []; M.body = []; saveM(); render(); };
    const md = $("#m-default"); if (md) md.onclick = async () => { try { await idb.set("own", false); } catch {} own = false; S.settings.pack = null; useRepoPack(); chooseMascot(); render(); };
    let armed = false;
    $("#reset").onclick = () => { if (!armed) { armed = true; $("#reset").textContent = "Tap again to erase everything"; return; } S = structuredClone(DEF); save(); render(); };
  }
}
document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); scrollTo(0, 0); });

render();
const nx = document.querySelector(".node.next");
if (nx) nx.scrollIntoView({ block: "center" });
function applyBg(blob) {
  if (bgUrl) URL.revokeObjectURL(bgUrl);
  bgUrl = blob ? URL.createObjectURL(blob) : null; hasBg = !!blob;
  const st = document.documentElement.style;
  if (bgUrl) { st.setProperty("--bgimg", `url("${bgUrl}")`); const im = new Image(); im.onload = () => st.setProperty("--bgar", (im.width / im.height).toFixed(4)); im.src = bgUrl; }
  else { st.removeProperty("--bgimg"); st.removeProperty("--bgar"); }
}
idb.get("bg").then(b => { if (b) applyBg(b); }).catch(() => {});
loadMascots().then(() => { if (!R) { const y = scrollY; render(); scrollTo(0, y); } });

// ---------- offline ----------
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
}
