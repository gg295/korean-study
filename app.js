{
// ---------- storage ----------
// Versions 1 and 2 share this site's browser storage, so version 3 uses its own names. On first run it copies version 2's data (or version 1's) and never writes to it.
const KEY = "kstudy3.v1", OLDKEYS = ["kstudy2.v1", "kstudy.v1"];
const DEF = { xp: 0, streak: 0, lastDay: "", days: {}, done: {}, words: {}, stk: {}, blitz: 0, day: null,
  settings: { sound: true, auto: true, tap: false, rate: 0.9, goal: 30 } };
let S;
try { S = Object.assign(structuredClone(DEF), JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLDKEYS[0]) || localStorage.getItem(OLDKEYS[1]) || "{}")); }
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
  // First run only: copy mascots from version 2's database, or version 1's.
  const seed = async db => {
    if (await run(db, "readonly", st => st.get("seeded"))) return;
    for (const name of ["kstudy2", "kstudy"]) {
      const old = await openDb(name), get = k => run(old, "readonly", st => st.get(k));
      const mascots = await get("mascots"), mine = await get("own"); old.close();
      if (Array.isArray(mascots) && mascots.length) { await run(db, "readwrite", st => { st.put(mascots, "mascots"); if (mine) st.put(true, "own"); }); break; }
    }
    await run(db, "readwrite", st => st.put(true, "seeded"));
  };
  const open = () => dbp || (dbp = openDb("kstudy3").then(async db => { try { await seed(db); } catch {} return db; }));
  const tx = (mode, fn) => open().then(db => run(db, mode, fn));
  return { get: k => tx("readonly", st => st.get(k)), set: (k, v) => tx("readwrite", st => st.put(v, k)) };
})();
// A mascot pack file in the app's folder, in the same format as Settings › Import mascot pack, is the default for everyone.
// Mascots imported or edited on the device ("own") win over it; ones copied from an earlier version don't. Without the file, nothing changes.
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
  M.body.forEach(outline);
}
const saveM = async () => {
  if (M === DRAWN && (M.happy.length + M.neutral.length + M.upset.length + M.body.length)) { MS.push(M); S.settings.mascot = String(MS.length - 1); save(); }
  try { await idb.set("mascots", MS); await idb.set("own", true); own = true; return true; } catch { return false; }
};
// Give a cutout a bright border, once per picture.
const cut = new Map();
function outline(src) {
  if (cut.has(src)) return; cut.set(src, "");
  const im = new Image();
  im.onload = () => {
    const h = Math.min(900, im.height), k = h / im.height, w = im.width * k, p = 14, c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = w + p * 2; c.height = h + p;
    for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; g.drawImage(im, p + Math.cos(a) * 9, p + Math.sin(a) * 9, w, h); }
    g.globalCompositeOperation = "source-in"; g.fillStyle = "#ffc800"; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-over"; g.drawImage(im, p, p, w, h);
    c.toBlob(b => { if (!b) return; const u = URL.createObjectURL(b); cut.set(src, u); document.querySelectorAll("img[data-body]").forEach(i => { if (i.src === src) i.src = u; }); }, "image/webp", 0.9);
  };
  im.src = src;
}
function bodyImg(cls) { if (!M.body?.length) return ""; const src = pick(M.body, 1)[0]; return `<img data-body class="${cls}" src="${esc(cut.get(src) || src)}" alt="${esc(M.name)}">`; }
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
  const mouth = { happy: '<path d="M38 60h24c0 16-24 16-24 0z" fill="#ff5a5f"/>', neutral: '<path d="M42 63q8 6 16 0" fill="none"/>', upset: '<path d="M39 68q11-11 22 0" fill="none"/>' }[mood];
  const brow = mood === "upset" ? '<path d="M31 41l13 6M69 41l-13 6" fill="none"/>' : "";
  const eye = mood === "happy" ? '<path d="M33 52q6-8 12 0M55 52q6-8 12 0" fill="none"/>' : '<circle cx="39" cy="52" r="3" fill="#141414"/><circle cx="61" cy="52" r="3" fill="#141414"/>';
  return `<svg viewBox="0 0 100 100" class="face"><g stroke="#141414" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><circle cx="50" cy="56" r="33" fill="#ffe3c2"/><path d="M15 38C22 4 74 0 90 24L84 38z" fill="#ff5a5f"/><rect x="11" y="33" width="78" height="12" rx="6" fill="#fff"/><circle cx="89" cy="24" r="8" fill="#fff"/><g stroke="none" fill="#ff8fcb"><circle cx="29" cy="62" r="5"/><circle cx="71" cy="62" r="5"/></g>${eye}${brow}${mouth}</g></svg>`;
}
// the full-body drawn Santa, used on the home screen until there are photos
const drawnBody = () => `<svg viewBox="0 0 220 300" class="hbody drawn" role="img" aria-label="Drawn Santa"><g stroke="#141414" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M40 300c-6-90 18-130 70-130s76 40 70 130z" fill="#ff5a5f"/><path d="M96 172h28v128H96z" fill="#fff"/><path d="M44 256h132v22H44z" fill="#141414"/><path d="M92 252h36v30H92z" fill="#ffd23f"/><path d="M52 204C20 196 10 160 24 132" fill="none" stroke-width="34"/><path d="M52 204C20 196 10 160 24 132" fill="none" stroke="#ff5a5f" stroke-width="22"/><circle cx="25" cy="122" r="17" fill="#4fe0a4"/><path d="M168 204c18 10 26 30 20 52" fill="none" stroke-width="34"/><path d="M168 204c18 10 26 30 20 52" fill="none" stroke="#ff5a5f" stroke-width="22"/><circle cx="186" cy="264" r="17" fill="#4fe0a4"/><circle cx="110" cy="112" r="62" fill="#ffe3c2"/><path d="M42 82C54 10 154 0 190 54l-10 30z" fill="#ff5a5f"/><rect x="34" y="70" width="152" height="24" rx="12" fill="#fff"/><circle cx="190" cy="56" r="15" fill="#fff"/><path d="M78 112q10-14 22 0M120 112q10-14 22 0" fill="none"/><path d="M88 128h46c0 30-46 30-46 0z" fill="#fff"/><g stroke="none" fill="#ff8fcb"><circle cx="70" cy="130" r="9"/><circle cx="152" cy="130" r="9"/></g></g></svg>`;
// little stickers that pop up around the mascot
const BIT = {
  star: '<path d="m20 3 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffd23f"/>',
  heart: '<path d="M20 36C6 26 2 18 5 11c3-8 12-7 15 0 3-7 12-8 15 0 3 7-1 15-15 25z" fill="#ff3d8b"/>',
  spark: '<path d="M20 2c2 12 6 16 18 18-12 2-16 6-18 18-2-12-6-16-18-18C14 18 18 14 20 2z" fill="#7cc4ff"/>',
  fire: '<path d="M20 3c2 7 13 12 13 23a13 13 0 0 1-26 0c0-6 4-10 6-13 1 4 2 5 4 6 1-6 0-11 3-16z" fill="#ff8a4c"/><path d="M20 37a7 7 0 0 1-7-7c0-4 5-7 7-11 2 4 7 7 7 11a7 7 0 0 1-7 7z" fill="#ffd23f"/>',
  anger: '<path d="M15 5c1 7-3 10-10 10M25 5c-1 7 3 10 10 10M15 35c1-7-3-10-10-10M25 35c-1-7 3-10 10-10" fill="none" stroke="#141414" stroke-width="9"/><path d="M15 5c1 7-3 10-10 10M25 5c-1 7 3 10 10 10M15 35c1-7-3-10-10-10M25 35c-1-7 3-10 10-10" fill="none" stroke="#ff3d3d" stroke-width="4"/>',
  drop: '<path d="M20 3c8 11 12 17 12 23a12 12 0 0 1-24 0c0-6 4-12 12-23z" fill="#7cc4ff"/>',
  bang: '<path d="M14 3h12l-3 22h-6z" fill="#ffd23f"/><circle cx="20" cy="33" r="4.5" fill="#ffd23f"/>'
};
const bits = (list, k) => list.map((x, i) => `<svg viewBox="0 0 40 40" class="stk ${k}${i}" aria-hidden="true"><g stroke="#141414" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${BIT[x]}</g></svg>`).join("");
function mascot(mood = "neutral", cls = "") {
  const list = M[mood].length ? M[mood] : mood === "upset" ? M.neutral.concat(M.happy) : mood === "neutral" ? M.happy.concat(M.upset) : M.neutral.concat(M.upset);
  const img = list.length ? `<img src="${esc(pick(list, 1)[0])}" alt="${esc(M.name)}">` : face(mood);
  const st = mood === "happy" ? pick(["star", "heart", "spark", "fire", "heart"], 3) : mood === "upset" ? ["anger", "drop", "bang"] : [];
  return `<div class="av ${mood} ${cls}"><span class="avi">${img}</span>${bits(st, "s")}</div>`;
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
const LINE = ["#4d8dff", "#a97bff", "#ff8b2b", "#b9e02c", "#ff4d94"]; // review line, then lines 5 to 8
const LINENO = ["1", "5", "6", "7", "8"];
const TRAIN = '<svg viewBox="0 0 92 40" class="train" aria-hidden="true"><path d="M4 4h66c12 0 18 12 20 26v4H4z" fill="#f4f1e8" stroke="#0b0d14" stroke-width="4" stroke-linejoin="round"/><path d="M4 24h85l1 6H4z" fill="var(--ln,#ffc800)"/><path d="M12 10h12v10H12zM30 10h12v10H30zM48 10h12v10H48zM66 10h5c5 0 8 5 10 10H66z" fill="#0b0d14"/><circle cx="20" cy="36" r="4" fill="#0b0d14"/><circle cx="72" cy="36" r="4" fill="#0b0d14"/><circle cx="85" cy="29" r="3" fill="#ffc800"/></svg>';
let lastTap = { x: innerWidth / 2, y: innerHeight * 0.8 };
addEventListener("pointerdown", e => { lastTap = { x: e.clientX, y: e.clientY }; }, true);

// The three-layer 3D button (shadow, edge, front). Used for answers and every main action.
const push = (label, attrs = "", cls = "") => `<button class="push ${cls}" ${attrs}><span class="ps"></span><span class="pe"></span><span class="pf">${label}</span></button>`;
const setLabel = (b, t) => { b.querySelector(".pf").innerHTML = t; };

function startLesson(l, practice, custom) {
  if (fx.busy()) return;
  if ((S.settings.mascot ?? "random") === "random") chooseMascot();
  const steps = custom || (practice ? buildPractice() : buildLesson(l));
  R = { l, practice, numbers: !!custom, steps, i: 0, total: steps.length, right: 0, tries: 0, combo: 0, best: 0, retried: new Set(), art: ART[l?.id] || "pencil" };
  history.pushState({ lesson: 1 }, "");
  const run = R;
  fx.wipe(() => { if (R !== run) return; openStage(); renderStep(true); });
}
function openStage() {
  L.hidden = false; document.documentElement.classList.add("inlesson");
  L.innerHTML = `<div class="tunnel" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--y:${(i * 37 + 6) % 96}%;--t:${(1.6 + (i * 7 % 10) / 5).toFixed(1)}s;--l:${60 + i * 43 % 170}px;--k:${LINE[i % 5]};animation-delay:-${(i * 0.37).toFixed(2)}s"></i>`).join("")}</div>
  <div class="lhead"><button class="sq x" id="quit" aria-label="Quit">${CLOSE}</button><div class="prog"><i></i><u></u><u></u><u></u><u></u><span class="runner">${TRAIN}</span></div><span class="cmb" id="cmb"></span></div>
  <div class="stage"></div><div class="lfoot" id="foot"><div class="in"></div></div>`;
  $("#quit").onclick = () => quitLesson();
}
function quitLesson(fromPop) {
  try { window.speechSynthesis?.cancel(); } catch {}
  if (R?.stop) R.stop();
  R = null;
  if (!fromPop && history.state?.lesson) history.back();
  fx.wipe(() => { L.hidden = true; L.innerHTML = ""; document.documentElement.classList.remove("inlesson"); render(); });
}
addEventListener("popstate", () => { if (R) quitLesson(true); });

 // the train runs faster as the combo grows, and lurches forward on every new question
function field(i, instant) {
  L.style.setProperty("--acc", LINE[i % LINE.length]); L.style.setProperty("--ln", LINE[i % LINE.length]);
  if (!instant) { speed(7); setTimeout(() => speed(), 420); } else speed();
}
function speed(boost = 1) {
  const v = (0.5 + Math.min(R?.combo || 0, 12) * 0.22) * boost;
  L.querySelectorAll(".tunnel i").forEach(x => x.getAnimations?.().forEach(a => { a.playbackRate = v; }));
}
const kmh = () => 40 + Math.min(R.combo, 16) * 10;
function shell(body, foot) {
  const st = L.querySelector(".stage"), old = st.firstElementChild;
  if (old) { old.className = "lbody leave"; old.inert = true; old.querySelectorAll("[id]").forEach(x => x.removeAttribute("id")); setTimeout(() => old.remove(), 320); }
  L.querySelector(".combo")?.remove();
  const n = document.createElement("div"); n.className = "lbody enter"; n.innerHTML = `<div class="lin">${body}</div>`; st.append(n);
  const ft = $("#foot"); ft.className = "lfoot"; ft.querySelector(".in").innerHTML = foot;
  progress();
  n.querySelectorAll("[data-say]").forEach(b => b.onclick = () => { speak(b.dataset.say, b.classList.contains("slow")); wave(b); });
}
function wave(b) { b.classList.remove("saying"); void b.offsetWidth; b.classList.add("saying"); setTimeout(() => b.classList.remove("saying"), 900); }
function progress() {
  const p = L.querySelector(".prog"); if (!p) return;
  const pct = 100 * R.i / R.steps.length;
  p.style.setProperty("--p", pct + "%"); p.classList.toggle("hot", R.combo >= 3);
  comboMeter(true);
}
const spkBtn = (t, cls = "") => `<button class="spk ${cls}" data-say="${esc(t)}" aria-label="${cls.includes("slow") ? "Play slowly" : "Play audio"}">${cls.includes("slow") ? TURTLE : SPK}<i></i><i></i></button>`;
const tiles = ko => [...ko].map((c, i) => c === " " ? '<span class="gap"></span>' : `<b style="--i:${i}">${esc(c)}</b>`).join("");

function renderStep(firstTime) {
  if (R.i >= R.steps.length) return finish();
  const st = R.steps[R.i];
  field(R.i, firstTime);
  const cont = push("Continue", 'id="go"', "hot");
  if (st.t === "teach") {
    shell(`<div class="teach">${mascot("happy", "mid")}<div class="card flash"><div class="band"><span>이번 역</span><b>New word</b></div><div class="syl" style="--n:${[...st.w.ko].length}">${tiles(st.w.ko)}</div><div class="en">${esc(st.w.en)}</div>
      <div class="spks">${spkBtn(st.w.ko)}${spkBtn(st.w.ko, "slow")}</div></div></div>`, cont);
    wst(st.w.ko); save();
    [...st.w.ko].forEach((c, i) => c !== " " && setTimeout(() => R && R.steps[R.i] === st && snd.tile(i), 160 + i * 70));
    if (S.settings.auto) setTimeout(() => R && R.steps[R.i] === st && speak(st.w.ko), 520);
    $("#go").onclick = next;
  } else if (st.t === "tips") {
    shell(`${qHead(st.title + ": read these tips")}<div class="tips">${st.tips.map(([h, p], i) => `<div class="card tip" style="--i:${i}"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("")}</div>`, cont);
    $("#go").onclick = next;
  } else if (st.t === "dialog") {
    const who = [...new Set(st.lines.map(x => x.who))];
    shell(`${qHead("Read the conversation first. Tap a line to hear it.")}<div class="dlg">${st.lines.map((x, i) => `<button class="bub ${who.indexOf(x.who) % 2 ? "b" : "a"}" data-say="${esc(x.ko)}" style="--i:${i}"><span class="who">${esc(x.who)}</span><span class="ko">${esc(x.ko)}</span><span class="en">${esc(x.en)}</span></button>`).join("")}</div>`, cont);
    $("#go").onclick = next;
  } else if (st.t === "mc") renderMC(st);
  else if (st.t === "match") renderMatch(st);
  else if (st.t === "build") renderBuild(st);
  else if (st.t === "type") renderType(st);
}
const checkFoot = push("Check", 'id="go" disabled', "hot");

function renderMC(st) {
  let top = "";
  if (st.listen) top = `<div class="listen">${spkBtn(st.listen, "huge")}${spkBtn(st.listen, "slow")}</div>`;
  else if (st.ko) top = `<div class="prompt card">${spkBtn(st.ko)}<div class="ko">${esc(st.ko)}</div></div>`;
  else if (st.en) top = `<div class="prompt card"><div class="en">${esc(st.en)}</div></div>`;
  else if (st.fill) top = `<div class="prompt card"><div><div class="ko">${esc(st.fill).replace("____", '<span class="blank" id="blank">&nbsp;</span>')}</div><div class="note">${esc(st.sub)}</div></div></div>`;
  else if (st.ctx) top = `<div class="prompt card">${spkBtn(st.ctx.ko)}<div><div class="note">${esc(st.ctx.who)}</div><div class="ko sm">${esc(st.ctx.ko)}</div><div class="note">${esc(st.ctx.en)}</div></div></div>`;
  const short = st.choices.length === 4 && st.choices.every(c => c.length <= (st.kochoices ? 8 : 16));
  shell(`${qHead(st.q)}${top}<div class="choices ${short ? "two" : ""}">${st.choices.map((c, i) => push(`<span class="key">${i + 1}</span><span class="tx">${esc(c)}</span>`, `data-i="${i}" style="--i:${i}"`, `ch ${st.kochoices ? "ko" : ""}`)).join("")}</div>`, checkFoot);
  const say = st.listen || st.ko || st.ctx?.ko;
  if (S.settings.auto && say) setTimeout(() => R && R.steps[R.i] === st && speak(say), 380);
  let sel = null;
  const go = $("#go"), chs = [...L.querySelectorAll(".lbody.enter .ch")];
  chs.forEach((b, k) => b.onclick = () => {
    chs.forEach(x => x.classList.remove("sel"));
    b.classList.add("sel"); sel = st.choices[k]; go.disabled = false; snd.note(k * 2);
    const bl = $("#blank"); if (bl) { bl.textContent = sel; bl.classList.remove("in"); void bl.offsetWidth; bl.classList.add("in"); }
    if (S.settings.tap) return go.onclick();
    if (st.kochoices && !st.ctx) speak(sel);
  });
  go.onclick = () => {
    const ok = sel === st.answer;
    chs.forEach((b, k) => { const c = st.choices[k]; b.disabled = true;
      b.classList.add(c === st.answer ? "right" : c === sel ? "wrong" : "dim");
      const tr = st.trmap ? st.trmap[c] : st.isFill ? (c === st.answer ? "✓ " : "✗ ") + (window.GLOSS?.[c] || (c === st.answer ? "correct" : "doesn't fit here")).replace(/^✗ /, "") : st.kochoices ? TR.get(c) : RTR.get(c);
      if (tr) b.querySelector(".tx").insertAdjacentHTML("beforeend", `<small class="tr">${esc(tr)}</small>`); });
    const bl = $("#blank"); if (bl) bl.classList.add(ok ? "ok" : "no");
    hitFx(L.querySelector(".ch.sel"), ok);
    const ansTr = st.trmap ? `${st.answer} · ${st.trmap[st.answer]}` : st.isFill ? `${st.full} · ${st.sub}` : st.kochoices ? `${st.answer}${TR.get(st.answer) ? " · " + TR.get(st.answer) : ""}` : `${st.answer}${RTR.get(st.answer) ? " · " + RTR.get(st.answer) : ""}`;
    if (ok && st.listen) bump("listen");
    result(ok, ansTr, st.word, st.say || (st.kochoices ? st.answer : st.ko));
  };
}

function renderMatch(st) {
  const left = shuffle(st.pairs.map(p => p[0])), right = shuffle(st.pairs.map(p => p[1]));
  shell(`${qHead(st.q)}<div class="match">${left.map((k, i) => push(`<span class="tx">${esc(k)}</span>`, `data-k="${esc(k)}" style="grid-column:1;grid-row:${i + 1};--i:${i}"`, "ch ko")).join("")}
    ${right.map((e, i) => push(`<span class="tx">${esc(e)}</span>`, `data-e="${esc(e)}" style="grid-column:2;grid-row:${i + 1};--i:${i + 0.5}"`, "ch")).join("")}</div>`, push("Continue", 'id="go" disabled', "hot"));
  const map = Object.fromEntries(st.pairs), go = $("#go"), root = L.querySelector(".lbody.enter");
  let a = null, b = null, left_ = st.pairs.length, miss = false;
  const tryPair = () => {
    if (!a || !b) return;
    const k = a.dataset.k, e = b.dataset.e;
    if (map[k] === e) {
      [a, b].forEach(x => { x.classList.remove("sel"); x.classList.add("right", "gone"); x.disabled = true; });
      markWord(k, true); bump("right"); left_--; snd.right(st.pairs.length - left_); hitFx(a, true, 8); hitFx(b, true, 12);
      if (!left_) { R.right++; R.tries++; R.combo = miss ? 0 : R.combo + 1; comboMeter(); save(); go.disabled = false; go.onclick = next; go.classList.add("ready"); }
    } else {
      miss = true; snd.wrong(); buzz([50, 40, 50]); const aa = a, bb = b;
      [aa, bb].forEach(x => { x.classList.remove("sel"); x.classList.add("wrong", "misshake"); }); setTimeout(() => [aa, bb].forEach(x => x.classList.remove("wrong", "misshake")), 500);
    }
    a = b = null;
  };
  const ks = [...root.querySelectorAll(".ch[data-k]")], es = [...root.querySelectorAll(".ch[data-e]")];
  ks.forEach((x, i) => x.onclick = () => { ks.forEach(y => y.classList.remove("sel")); x.classList.add("sel"); a = x; if (!b) snd.note(i); speak(x.dataset.k); tryPair(); });
  es.forEach((x, i) => x.onclick = () => { es.forEach(y => y.classList.remove("sel")); x.classList.add("sel"); b = x; if (!a) snd.note(i + 3); tryPair(); });
}

// slide an element from where it was to where it is now
function flip(el, from) {
  if (fx.calm()) return;
  const r = el.getBoundingClientRect();
  el.animate([{ transform: `translate(${from.left - r.left}px,${from.top - r.top}px) scale(1.06)` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.3,1.5,.5,1)" });
}
function renderBuild(st) {
  shell(`${qHead(st.q)}<div class="prompt card"><div class="en">${esc(st.en)}</div></div>
    <div class="answer" id="ans"></div><div class="bank">${st.tiles.map((t, i) => `<button class="tk" data-i="${i}" style="--i:${i}">${esc(t)}</button>`).join("")}</div>`, checkFoot);
  const chosen = [], ans = $("#ans"), go = $("#go"), bank = L.querySelector(".lbody.enter .bank");
  const draw = () => {
    const was = new Map([...ans.children].map(b => [b.dataset.t, b.getBoundingClientRect()]));
    ans.innerHTML = chosen.map((i, n) => `<button class="tk in" data-n="${n}" data-t="${i}">${esc(st.tiles[i])}</button>`).join("");
    [...ans.children].forEach(b => { const f = was.get(b.dataset.t); if (f) flip(b, f);
      b.onclick = () => { const from = b.getBoundingClientRect(), i = chosen.splice(+b.dataset.n, 1)[0], home = bank.querySelector(`[data-i="${i}"]`); home.classList.remove("used"); snd.up(); draw(); flip(home, from); }; });
    go.disabled = !chosen.length;
  };
  bank.querySelectorAll(".tk").forEach(b => b.onclick = () => {
    if (b.classList.contains("used")) return;
    const from = b.getBoundingClientRect(); b.classList.add("used"); chosen.push(+b.dataset.i); snd.tile(chosen.length); speak(st.tiles[+b.dataset.i]); draw(); flip(ans.lastElementChild, from);
  });
  go.onclick = () => {
    const got = chosen.map(i => st.tiles[i]).join(" ");
    const ok = norm(got) === norm(st.answer.join(" "));
    L.querySelectorAll(".lbody.enter .tk").forEach(b => b.disabled = true);
    ans.classList.add(ok ? "ok" : "no"); hitFx(ans, ok);
    result(ok, `${st.say} · ${st.en}`, null, st.say, got);
  };
}

function renderType(st) {
  shell(`${qHead(st.q)}<div class="prompt card"><div class="en">${esc(st.en)}</div></div>
    <input class="typein" id="tin" lang="ko" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="한국어로 쓰세요" aria-label="Your answer in Korean">
    <div id="hintbox"></div>
    <div class="row hintrow"><button class="flat" id="hint">Hint</button><button class="flat pale" id="skip">Can't type Korean now</button></div>`, checkFoot);
  const tin = $("#tin"), go = $("#go");
  let hints = 0;
  const S_ = [...st.answer];
  $("#hint").onclick = () => {
    hints++; st.hinted = true; snd.sparkle();
    const box = $("#hintbox");
    if (hints === 1) {
      const show = Math.max(1, Math.ceil(syl(st.answer).length / 3));
      let n = 0;
      box.innerHTML = `<div class="hint">${S_.map(c => c === " " ? '<span class="gap"></span>' : /[\uAC00-\uD7A3]/.test(c) && n++ < show ? `<b>${esc(c)}</b>` : /[\uAC00-\uD7A3]/.test(c) ? "<i>?</i>" : `<span>${esc(c)}</span>`).join("")}</div>`;
      $("#hint").textContent = "More help";
    } else {
      const extra = pick(ALLWORDS.flatMap(w => syl(w.ko)).filter(c => !S_.includes(c)), 40);
      const close = extra.map(c => [c, alike(S_.find(x => /[\uAC00-\uD7A3]/.test(x)) || c, c)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
      const ts = shuffle([...syl(st.answer), ...close]);
      box.innerHTML = `<p class="note on">Tap the syllables in order:</p><div class="bank">${ts.map((c, i) => `<button class="tk" style="--i:${i}">${esc(c)}</button>`).join("")}<button class="tk" data-sp="1" aria-label="Space">␣</button><button class="tk" data-bk="1" aria-label="Delete">⌫</button></div>`;
      box.querySelectorAll(".tk").forEach((b, i) => b.onclick = () => {
        if (b.dataset.bk) tin.value = [...tin.value].slice(0, -1).join(""); else tin.value += b.dataset.sp ? " " : b.textContent;
        snd.tile(i); tin.oninput();
      });
      $("#hint").remove();
    }
  };
  tin.oninput = () => { go.disabled = !tin.value.trim(); };
  tin.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); if (!e.isComposing && tin.value.trim() && !go.disabled) go.click(); } };
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) setTimeout(() => tin.isConnected && tin.focus({ preventScroll: true }), 350);
  $("#skip").onclick = () => { R.steps[R.i] = mcKorean(ALLWORDS.find(w => w.ko === st.answer) || { ko: st.answer, en: st.en }, ALLWORDS); renderStep(); };
  let second = false;
  go.onclick = () => {
    const okv = v => [st.answer, ...(st.alts || [])].some(a => norm(v) === norm(a));
    const ok = okv(tin.value);
    if (!ok && !second) {
      const d = nearDiff(tin.value, st.answer);
      if (d) {
        hitFx(tin, false);
        second = true;
        $("#hintbox").insertAdjacentHTML("afterbegin", `<div class="near card"><b>Almost! Try once more.</b><div class="diff">${d}</div></div>`);
        snd.wrong(); tin.focus();
        return;
      }
    }
    hitFx(tin, ok); tin.classList.add(ok ? "ok" : "no");
    tin.disabled = true; L.querySelectorAll(".hintrow button").forEach(h => h.disabled = true);
    result(ok, `${st.answer}${(st.alts || []).filter(a => norm(a) !== norm(st.answer)).map(a => " (or " + a + ")").join("")} · ${st.en}`, st.hinted ? null : st.word, st.answer, tin.value.trim());
  };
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
// ---------- hit feedback ----------
function buzz(p) { try { navigator.vibrate?.(p); } catch {} }
function hitFx(el, ok, n = 26) {
  if (!el) return;
  el.classList.remove("hitpop", "misshake"); void el.offsetWidth;
  el.classList.add(ok ? "hitpop" : "misshake");
  if (!ok) { buzz([50, 40, 50]); return; }
  buzz(R && R.combo >= 2 ? [20, 30, 40] : 25);
  const r = el.getBoundingClientRect();
  fx.burst(r.left + r.width / 2, r.top + r.height / 2, { n: n + Math.min(R?.combo || 0, 10) * 3, up: R?.combo >= 2 });
}
const STREAKS = { 3: ["3 연속!", "Picking up speed"], 5: ["급행!", "5 in a row, express train"], 7: ["특급!", "7 in a row, limited express"], 10: ["10 연속! 천재!", "Skipping every stop"], 15: ["전설!", "15 in a row, legend"], 20: ["20 연속!", "Is this too easy?"] };
function comboMeter(quiet) {
  const c = $("#cmb"), pr = L.querySelector(".prog");
  if (!c || !R) return;
  R.best = Math.max(R.best, R.combo); bump("combo", R.combo, true);
  c.innerHTML = R.combo >= 2 ? `<b>${kmh()}</b><small>km/h ×${R.combo}</small>` : ""; if (!quiet) speed();
  c.classList.toggle("on", R.combo >= 2); pr?.classList.toggle("hot", R.combo >= 3);
  if (quiet) return;
  if (R.combo >= 2) { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }
  const sb = STREAKS[R.combo];
  if (sb && R.blitz) { snd.combo(R.combo); return; }
  if (sb) {
    const b = document.createElement("div"); b.className = "banner"; b.innerHTML = `<div><b>${sb[0]}</b><small>${sb[1]}</small></div>`;
    document.body.append(b); setTimeout(() => b.remove(), 1500); buzz([30, 40, 30, 40, 60]); snd.combo(R.combo); fx.rain();
  }
}
function result(ok, answer, word, say, yours) {
  R.tries++;
  R.combo = ok ? R.combo + 1 : 0;
  if (ok) { R.right++; bump("right"); }
  else if (!R.retried.has(R.i)) { R.retried.add(R.steps.length); R.steps.push(R.steps[R.i]); }
  if (word) markWord(word, ok);
  save(); ok ? snd.right(R.combo) : snd.wrong();
  if (say) setTimeout(() => speak(say), ok ? 420 : 520);
  const foot = $("#foot");
  const [k, e] = pick(ok ? CHEER : SCOLD, 1)[0];
  const big = ok && R.combo >= 3;
  foot.querySelector(".in").innerHTML = `<div class="fbrow">${mascot(ok ? "happy" : "upset", "pop")}<div class="fb"><b>${big ? `${R.combo}연속! 대박!` : k} <small>${big ? `${R.combo} in a row!` : e}</small></b>${yours != null && !ok ? `<span class="yours">You wrote: ${esc(yours)}</span>` : ""}<span>${ok ? "" : "Answer: "}${esc(answer)}</span></div></div>${push("Continue", 'id="go"', ok ? "green" : "red")}`;
  foot.className = "lfoot " + (ok ? "ok" : "bad");
  if (big) showCombo(foot);
  const body = L.querySelector(".lbody.enter"); if (body) requestAnimationFrame(() => body.scrollTo({ top: body.scrollHeight, behavior: "smooth" }));
  comboMeter();
  const shownAt = Date.now();
  $("#go").onclick = () => { if (Date.now() - shownAt > 400) next(); };
}
// The mascot leaps in, then steps aside so the answers and their translations stay readable.
function showCombo(foot) {
  const el = document.createElement("div"), big = !!STREAKS[R.combo];
  el.className = "combo"; el.style.bottom = foot.offsetHeight + "px";
  el.innerHTML = `<div class="rays"></div>${bodyImg("cbody") || drawnBody().replace("hbody", "cbody")}${bits(pick(["star", "heart", "spark", "fire"], 4), "c")}`;
  L.appendChild(el);
  setTimeout(() => { el.classList.add("bye2"); setTimeout(() => el.remove(), 380); }, big ? 2000 : 1100);
}
function next() { R.i++; renderStep(); }
// number keys pick an answer, Enter checks or continues
addEventListener("keydown", e => {
  if (!R || L.hidden || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target;
  if (e.key === "Enter") {
    if (t.closest?.("#quit,.spk,.tk,.flat,.stk-pack")) return;
    e.preventDefault(); const g = $("#go"); if (g && !g.disabled) g.click();
  } else if (/^[1-9]$/.test(e.key) && t.tagName !== "INPUT") {
    const b = L.querySelectorAll(".lbody.enter .choices .ch, .lbody.enter .duel .push")[+e.key - 1]; if (b && !b.disabled) b.click();
  } else if (e.key === "Escape") quitLesson();
});

// ---------- rewards: levels, daily quests, stickers ----------
const RANKS = ["새싹|Sprout", "학생|Student", "수다쟁이|Chatterbox", "단골손님|Regular", "탐험가|Explorer", "고수|Expert", "천재|Genius", "왕|Royalty", "도깨비|Goblin", "전설|Legend"];
const levelAt = n => 25 * n * (n - 1); // xp needed to reach level n
const levelOf = xp => { let n = 1; while (levelAt(n + 1) <= xp) n++; return n; };
const rankOf = n => RANKS[Math.min(RANKS.length - 1, Math.floor((n - 1) / 2))].split("|");
const QUESTS = [
  ["lessons", 1, "Finish a lesson"], ["lessons", 2, "Finish 2 lessons"], ["combo", 5, "Get 5 right in a row"], ["combo", 8, "Get 8 right in a row"],
  ["right", 15, "Get 15 answers right"], ["right", 30, "Get 30 answers right"], ["perfect", 1, "Finish with no mistakes"],
  ["practice", 1, "Do one practice or numbers round"], ["blitz", 10, "Score 10 in Lightning"], ["listen", 3, "Get 3 listening questions right"]
];
function day() {
  const d = today();
  if (S.day?.d !== d) {
    let h = 7; for (const c of d) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const ids = []; let i = 0;
    while (ids.length < 3) { h = (h * 1103515245 + 12345) >>> 0; const q = (h >>> 8) % QUESTS.length; if (!ids.some(x => QUESTS[x][0] === QUESTS[q][0]) || i++ > 40) ids.push(q); }
    S.day = { d, ids, n: {}, gold: false }; save();
  }
  return S.day;
}
function bump(k, v = 1, max) {
  const D = day(), was = D.ids.filter(questDone).length;
  D.n[k] = max ? Math.max(D.n[k] || 0, v) : (D.n[k] || 0) + v;
  const doneNow = D.ids.filter(questDone);
  if (doneNow.length > was) { D.last = doneNow.find(q => !(D.told || []).includes(q)); D.told = doneNow; const q = QUESTS[D.last]; if (q) toast(`Quest done: ${q[2]}`); }
}
const questDone = q => (S.day.n[QUESTS[q][0]] || 0) >= QUESTS[q][1];
const questsLeft = () => day().ids.filter(q => !questDone(q)).length;
let toastT;
function toast(t) {
  setTimeout(() => {
    document.querySelector(".toast")?.remove(); clearTimeout(toastT);
    const e = document.createElement("div"); e.className = "toast"; e.setAttribute("role", "status"); e.innerHTML = `<i>알림</i><span>${esc(t)}</span>`;
    document.body.append(e); snd.sparkle(); toastT = setTimeout(() => e.remove(), 2600);
  }, 700);
}
function drawSticker(unit, gold) {
  const have = s => S.stk[s.id];
  let pool = STICKERS.filter(s => s.rare);
  if (!(gold ? Math.random() < 0.45 : Math.random() < 0.08)) {
    pool = STICKERS.filter(s => !s.rare);
    const mine = pool.filter(s => s.unit === unit && !have(s));
    if (mine.length && Math.random() < 0.7) pool = mine;
  }
  const fresh = (gold ? STICKERS : pool).filter(s => !have(s));
  const s = fresh.length && (gold || Math.random() < 0.75) ? pick(fresh, 1)[0] : pick(pool, 1)[0];
  S.stk[s.id] = (S.stk[s.id] || 0) + 1; save();
  return s;
}
// A sticker redrawn as a neon sign: dark glass, coloured tube.
const neon = (id, cls = "") => `<svg viewBox="-4 -8 108 112" class="neon ${cls}" aria-hidden="true"><g stroke-width="4" stroke-linejoin="round" stroke-linecap="round" stroke="#fff">${stickerArt(id)
  .replace(/fill="#141414" stroke="none"/g, 'fill="#fff" stroke="none"').replace(/fill="(#[0-9a-f]{3,6})" stroke="none"/gi, 'fill="$1" stroke="none"@')
  .replace(/fill="(#[0-9a-f]{3,6})"(?! stroke="none"@)/gi, (m, c) => `fill="#0b0d14" stroke="${c === "#141414" ? "#8d93a8" : c}"`).replace(/@/g, "").replace(/stroke="(#\w+)"([^>]*) stroke="#141414"/g, 'stroke="$1"$2')}</g></svg>`;
function packHTML(gold) {
  const caps = Array.from({ length: 13 }, (_, i) => `<i style="--x:${8 + (i % 5) * 18 + (i / 5 | 0) * 6}%;--b:${4 + (i / 5 | 0) * 24}%;--k:${gold ? "#ffc800" : LINE[i % 5]};--r:${i * 47 % 360}deg"></i>`).join("");
  return `<div class="packwrap"><div class="burstbg"></div><button class="stk-pack gacha ${gold ? "gold" : ""}" id="pack" aria-label="Turn the capsule machine"><span class="dome">${caps}</span><span class="mach"><b>뽑기</b><span class="knob"></span><span class="slot0"></span></span></button><div class="cap" style="--k:${gold ? "#ffc800" : LINE[Math.random() * 5 | 0]}"><i></i><i></i></div><div class="won" id="won"></div></div>`;
}
function bindPack(unit, gold, after) {
  const p = $("#pack"), w = p.parentElement; let open = false;
  p.onclick = () => {
    if (open) return; open = true; w.classList.add("turn"); snd.crank(); buzz([20, 60, 20, 60, 20]);
    const n0 = STICKERS.filter(s => S.stk[s.id]).length, s = drawSticker(unit, gold), fresh = STICKERS.filter(x => S.stk[x.id]).length > n0;
    setTimeout(() => { if (!w.isConnected) return; w.classList.add("drop"); snd.capsule(); }, 750);
    setTimeout(() => {
      if (!w.isConnected) return;
      $("#won").innerHTML = `<div class="wonin ${s.rare ? "rare" : ""}">${neon(s.id)}<span class="flag">${s.rare ? "Rare!" : fresh ? "New!" : "×" + S.stk[s.id]}</span></div><div class="wname"><b>${esc(s.ko)}</b><span>${esc(s.en)}</span></div>`;
      w.classList.add("shown"); snd.neon(); s.rare ? (snd.level(), fx.rain()) : snd.sparkle(); buzz([30, 40, 80]);
      const r = w.getBoundingClientRect(); fx.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 50, power: 700 });
      speak(s.ko); after(s);
    }, 1750);
  };
}

function award(gain) {
  const d = today(), lv = levelOf(S.xp);
  S.xp += gain; S.days[d] = (S.days[d] || 0) + gain;
  if (S.lastDay !== d) { S.streak = S.lastDay === yesterday() ? S.streak + 1 : 1; S.lastDay = d; }
  const nl = levelOf(S.xp); save();
  return nl > lv ? nl : 0;
}
const countTo = (el, n, pre = "", suf = "") => {
  if (fx.calm()) { el.textContent = pre + n + suf; return; }
  const t0 = performance.now(), dur = 700; let lastV = -1;
  const f = t => { const p = Math.min(1, (t - t0) / dur), v = Math.round(n * (1 - Math.pow(1 - p, 3))); if (v !== lastV) { el.textContent = pre + v + suf; if (v % 2) snd.tick(p * 20); lastV = v; } if (p < 1 && el.isConnected) requestAnimationFrame(f); };
  requestAnimationFrame(f);
};
function endScreen({ title, sub, good, tiles: ts, up, unit, note }) {
  field(2);
  shell(`<div class="done"><div class="dtop">${good && bodyImg("dbody") || (good ? drawnBody().replace("hbody", "dbody") : mascot("upset", "huge pop"))}</div><div class="ticket"><div class="tk-h"><span>한국어선</span><b>No. ${String(S.xp).padStart(5, "0")}</b></div><h1>${title}</h1><p class="note on">${sub}</p>
    <div class="cards">${ts.map(([n, l, pre = "", suf = ""], i) => `<div class="tile" style="--i:${i}"><small>${l}</small><b data-to="${n}" data-pre="${pre}" data-suf="${suf}">${pre}0${suf}</b></div>`).join("")}</div>
    ${note ? `<p class="note on">${note}</p>` : ""}${up ? `<div class="lvup"><b>Level ${up}!</b><span>${rankOf(up)[0]} · ${rankOf(up)[1]}</span></div>` : ""}<div class="barcode"></div>${good ? '<span class="stamp">도착</span>' : ""}</div></div>`, push("Get your capsule", 'id="go"', "hot"));
  L.querySelector(".prog").style.setProperty("--p", "100%");
  snd.print(); setTimeout(() => { if (good) { snd.stamp(); buzz(60); fx.rain(); snd.fanfare(); } else snd.wrong(); }, 850);
  if (up) setTimeout(() => snd.level(), 1900);
  L.querySelectorAll(".lbody.enter [data-to]").forEach((b, i) => setTimeout(() => countTo(b, +b.dataset.to, b.dataset.pre, b.dataset.suf), 700 + i * 200));
  $("#go").onclick = () => packScreen(unit, false);
}
function packScreen(unit, gold) {
  field(gold ? 0 : 4);
  shell(`<div class="done"><h1>${gold ? "황금 뽑기!" : "뽑기 시간!"}</h1><p class="note on">${gold ? "All quests done. This machine always gives something new, while there's something left to find." : "One free turn. Tap the machine."}</p>${packHTML(gold)}</div>`, push("Continue", 'id="go" disabled', "hot"));
  const g = $("#go"); L.querySelector(".prog").style.setProperty("--p", "100%");
  bindPack(unit, gold, () => { g.disabled = false; g.onclick = () => quitLesson(); });
}
function openGold() {
  if (fx.busy() || day().gold || questsLeft()) return;
  R = { steps: [1], i: 0, combo: 0, best: 0, art: "crown" };
  history.pushState({ lesson: 1 }, "");
  const run = R;
  fx.wipe(() => { if (R !== run) return; openStage(); S.day.gold = true; save(); packScreen("★", true); });
}
function finish() {
  const acc = R.tries ? Math.round(100 * R.right / R.tries) : 100;
  const bonus = R.best >= 10 ? 10 : R.best >= 5 ? 5 : 0;
  const gain = 10 + (acc === 100 ? 5 : 0) + bonus;
  if (!R.practice) S.done[R.l.id] = (S.done[R.l.id] || 0) + 1;
  const up = award(gain);
  if (R.practice || R.numbers) bump("practice"); else bump("lessons");
  if (acc === 100) bump("perfect");
  save();
  const good = acc >= 60;
  endScreen({ title: acc === 100 ? "완벽해요!" : good ? "잘했어요!" : "다시 해 봐요!", sub: `${acc === 100 ? "Perfect" : good ? "Lesson complete" : "You'll get it next time"} · ${R.practice ? "Practice" : esc(R.l.title)}`, good, up, unit: R.l?.unit?.id,
    tiles: [[gain, "XP", "+"], [acc, "accuracy", "", "%"], [R.best, "best combo", "×"], [S.streak, S.streak === 1 ? "day streak" : "days in a row"]],
    note: bonus ? `Includes ${bonus} XP for your combo` : "" });
}

// ---------- Lightning: 45 seconds, two choices, go ----------
function startBlitz() {
  if (fx.busy()) return;
  if ((S.settings.mascot ?? "random") === "random") chooseMascot();
  const seen = ALLWORDS.filter(w => S.words[w.ko]), pool = seen.length >= 12 ? seen : ALLWORDS;
  R = { blitz: true, steps: [1], i: 0, right: 0, tries: 0, combo: 0, best: 0, art: "clock" };
  history.pushState({ lesson: 1 }, "");
  const run = R; let left = 45, end = 0, raf = 0, n = 0, bag = [], timers = [];
  const alive = () => R === run;
  run.stop = () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
  const ask = () => {
    if (!bag.length) bag = shuffle(pool);
    const w = bag.pop(), wrong = TR.get(similar(w.ko, ALLWORDS.map(x => x.ko), 1)[0]) || "yes", flipQ = n % 3 === 2;
    n++; field(n);
    const opts = shuffle(flipQ ? [w.ko, RTR.get(wrong)] : [w.en, wrong]), ans = flipQ ? w.ko : w.en;
    shell(`<div class="blitz"><div class="card bq"><div class="${flipQ ? "en" : "ko"}">${esc(flipQ ? w.en : w.ko)}</div></div><div class="duel">${opts.map((o, i) => push(`<span class="tx">${esc(o)}</span>`, `style="--i:${i}"`, flipQ ? "ko" : "")).join("")}</div></div>`, `<div class="score"><b>${run.right}</b><span>right</span><i>best ${S.blitz || 0}</i></div>`);
    [...L.querySelectorAll(".lbody.enter .duel .push")].forEach((b, i, all) => b.onclick = () => {
      if (!alive()) return;
      const ok = opts[i] === ans; run.tries++;
      all.forEach((x, k) => { x.disabled = true; x.classList.add(opts[k] === ans ? "right" : "wrong"); });
      markWord(w.ko, ok); hitFx(b, ok, 14);
      if (ok) { run.right++; run.combo++; bump("right"); snd.right(run.combo); } else { run.combo = 0; end -= 2000; snd.wrong(); }
      comboMeter(); save();
      timers.push(setTimeout(() => alive() && ask(), ok ? 260 : 900));
    });
  };
  const over = () => {
    if (!alive()) return;
    run.stop(); document.querySelector(".banner")?.remove(); L.querySelector(".prog").classList.remove("low");
    const best = run.right > (S.blitz || 0); if (best) S.blitz = run.right;
    const gain = Math.min(20, run.right); const up = award(gain); bump("blitz", run.right, true); bump("practice"); save();
    endScreen({ title: best ? "신기록!" : "끝!", sub: best ? "A new record" : "Time's up", good: run.right >= 5, up, unit: "u5",
      tiles: [[run.right, "right"], [gain, "XP", "+"], [run.best, "best combo", "×"], [S.blitz || 0, "record"]] });
  };
  const tick = t => {
    if (!alive()) return;
    left = Math.max(0, (end - t) / 1000);
    const p = L.querySelector(".prog"); p.style.setProperty("--p", left / 45 * 100 + "%"); p.classList.toggle("low", left < 10);
    if (left <= 0) return over();
    raf = requestAnimationFrame(tick);
  };
  fx.wipe(() => {
    if (!alive()) return;
    openStage(); L.querySelector(".prog").style.setProperty("--p", "100%"); field(0, true);
    shell(`<div class="count" id="count"></div>`, `<p class="note on">Pick the right meaning as fast as you can. A mistake costs 2 seconds.</p>`);
    L.querySelector(".prog").style.setProperty("--p", "100%");
    ["3", "2", "1", "시작!"].forEach((c, i) => timers.push(setTimeout(() => { if (!alive()) return; $("#count").innerHTML = `<b>${c}</b>`; i < 3 ? snd.beat() : snd.combo(4); }, i * 650)));
    timers.push(setTimeout(() => { if (!alive()) return; end = performance.now() + 45000; ask(); raf = requestAnimationFrame(tick); }, 2700));
  });
}

// ---------- screens ----------
let tab = "learn";
const ART = { r1: "flower", r2: "umbrella", r3: "book", r4: "pencil", u5a: "calendar", u5b: "clock", u5c: "cake", u5d: "bag", u5e: "popper", u6a: "kimbap", u6b: "strawberry", u6c: "coin", u6d: "crown", u6e: "ramen", u6f: "coffee", u7a: "sun", u7b: "maple", u7c: "snowman", u7d: "rain", u7e: "flower", u7f: "umbrella", u7g: "watermelon", u8a: "ball", u8b: "film", u8c: "game", u8d: "guitar", u8e: "bike" };
const KIND = { vocab: "Words", grammar: "Grammar", dialog: "Talk" };
function header() {
  const t = S.days[today()] || 0;
  $("#streak b").textContent = S.streak; $("#xp b").textContent = t;
  $("#xp").style.setProperty("--g", Math.min(1, t / S.settings.goal));
}
const nextLesson = () => LESSONS.find(l => !S.done[l.id] && l.unit.id === "u7") || LESSONS.find(l => !S.done[l.id]);
function render(fromTab) {
  header();
  document.querySelectorAll("#tabs button").forEach(b => { const on = b.dataset.tab === tab; b.classList.toggle("on", on); on ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); });
  $("#tabs").style.setProperty("--i", ["learn", "practice", "stickers", "words", "settings"].indexOf(tab));
  const v = $("#view");
  v.innerHTML = { learn: learnView, practice: practiceView, stickers: stickersView, words: wordsView, settings: settingsView }[tab]();
  v.className = "v-" + tab + (fromTab ? " swap" : "");
  $("#dot").hidden = !(tab !== "learn" && !questsLeft() && !day().gold);
  bind();
}
const word3d = (t, cls) => [...t].map((c, i) => c === " " ? '<span class="sp"></span>' : `<button class="hl" data-n="${i}" style="--i:${i}" tabindex="-1">${c}</button>`).join("");
// the city behind the hero: layers of buildings, the tower on the hill, and a bridge with a train on it
function city(seed, w, base, lo, hi, fill, lit) {
  let x = -10, h = seed, out = "", win = ""; const rnd = () => (h = (h * 16807) % 2147483647) / 2147483647;
  while (x < w) { const bw = 26 + rnd() * 44, bh = lo + rnd() * (hi - lo); out += `M${x | 0} ${base}v${-bh | 0}h${bw | 0}v${bh | 0}z`;
    if (lit) for (let yy = base - bh + 9; yy < base - 8; yy += 13) for (let xx = x + 6; xx < x + bw - 9; xx += 11) if (rnd() < 0.34) win += `<rect x="${xx | 0}" y="${yy | 0}" width="5" height="6" ${rnd() < 0.12 ? `class="tw" style="animation-delay:-${(rnd() * 6).toFixed(1)}s"` : ""}/>`;
    x += bw + rnd() * 6; }
  return `<path d="${out}" fill="${fill}"/><g fill="${lit || ""}">${win}</g>`;
}
const cityScene = () => `<div class="sky" aria-hidden="true"><i class="moon"></i>
  <svg class="lay l1" data-par="0.12" viewBox="0 0 900 300" preserveAspectRatio="xMidYMax slice"><path d="M250 300c60-90 140-130 220-130s170 50 230 130z" fill="#1b1f3d"/><path d="M462 172h16l-3-62h-10zM454 104h32l-5-16h-22zM467 88h6V40h-6z" fill="#262b52"/><circle cx="470" cy="38" r="4" fill="#ff4d94" class="tw"/>${city(11, 900, 300, 40, 120, "#1f2445", "#ffc80066")}</svg>
  <svg class="lay l2" data-par="0.05" viewBox="0 0 900 300" preserveAspectRatio="xMidYMax slice">${city(77, 900, 300, 70, 210, "#14172e", "#ffd86b")}</svg>
  <div class="bridge"><span class="run">${[1, 2, 3, 4].map(() => '<b><u></u><u></u><u></u><u></u></b>').join("")}</span></div></div>`;
const led = html => `<div class="led"><div class="ledt"><div>${html}</div><div aria-hidden="true">${html}</div></div></div>`;
function learnView() {
  const t = S.days[today()] || 0, g = S.settings.goal, nl = nextLesson(), lv = levelOf(S.xp), D = day();
  const greet = t >= g ? ["오늘 목표 달성! 대박!", "Daily goal done!", "happy"] : t ? ["조금만 더! 화이팅!", "A little more, you can do it!", "happy"] : ["오늘도 공부해요!", "Let's study today!", "neutral"];
  const qLeft = questsLeft(), got = STICKERS.filter(s => S.stk[s.id]).length, met = ALLWORDS.filter(w => S.words[w.ko]).length;
  const mq = COURSE.flatMap(u => ALLWORDS.filter(w => w.lesson.unit === u && w.ko.length > 1 && w.ko.length < 7).slice(4, 9));
  const span = levelAt(lv + 1) - levelAt(lv), into = S.xp - levelAt(lv);
  const stop = nl ? esc(nl.title) : "Practice";
  return `<section class="hero">${cityScene()}
    ${led(`<em>이번 열차</em> ${stop} <em>행</em> · 잠시 후 도착합니다 · <em>오늘</em> ${t}/${g} XP · `)}
    <h1 aria-label="다음 역은 한국어. The next stop is Korean."><span>${word3d("다음 역은")}</span><span>${word3d("한국어")}</span></h1><p class="hsub">The next stop is Korean.</p>
    <div class="hmas" id="hmas">${bodyImg("hbody") || drawnBody()}</div>
    <div class="says"><small>${esc(M.name)}</small><b>${greet[0]}</b><span>${greet[1]}</span></div>
    <div class="platform"><div class="tactile"></div><div class="hcta">${nl ? push(`<span class="go1">Board now</span><span class="go2">${stop}</span>`, `data-l="${nl.id}"`, "hot xl") : push('<span class="go1">Board now</span><span class="go2">Practice</span>', 'data-go="practice"', "hot xl")}</div></div>
  </section>
  <section class="pass"><div class="passin"><h2 class="rv">Tap in.</h2>
    <div class="cardwrap rv"><button class="tcard" id="tcard" aria-label="Your travel card, level ${lv}"><span class="holo"></span><span class="tc1"><b>한국어 카드</b><i class="chip"></i></span>
      <span class="tc2"><b>Lv. ${lv}</b><span>${rankOf(lv)[0]} · ${rankOf(lv)[1]}</span></span>
      <span class="bar"><i style="--w:${Math.round(100 * into / span)}%"></i></span><span class="tc3"><span>${S.xp} XP</span><span>${span - into} to level ${lv + 1}</span></span></button><span class="beep" id="beep">삑!</span></div>
    <div class="gates rv"><div><b data-count="${S.streak}">0</b><span>${S.streak === 1 ? "day" : "days"} in a row</span></div><div><b data-count="${met}">0</b><span>of ${ALLWORDS.length} words met</span></div><button data-go="stickers"><b data-count="${got}">0</b><span>of ${STICKERS.length} neon signs</span></button>${weekRow()}</div>
    <div class="quests rv"><div class="qh"><h3>오늘의 임무</h3><span>Today's quests</span></div><ul>${D.ids.map(q => { const [k, n, txt] = QUESTS[q], v = Math.min(n, D.n[k] || 0); return `<li class="${v >= n ? "ok" : ""}"><span>${txt}</span><b>${v}/${n}</b><em>${v >= n ? "도착" : v ? "운행 중" : "대기"}</em></li>`; }).join("")}</ul>
      ${D.gold ? '<p class="note">Golden capsule opened. New quests tomorrow.</p>' : push(qLeft ? `Golden capsule: ${qLeft} to go` : "Open the golden capsule", `id="gold" ${qLeft ? "disabled" : ""}`, "gold")}</div></div></section>
  <div class="marq">${led(mq.map((w, i) => `<button data-say="${esc(w.ko)}" class="k${i % 3}">${esc(w.ko)} <i>${esc(w.en)}</i></button>`).join(""))}</div>
  ${COURSE.map((u, ui) => { const done = u.lessons.filter(l => S.done[l.id]).length, no = LINENO[ui], name = u.title.split(/[·:]/).pop().trim().replace(/^./, c => c.toUpperCase());
    return `<section class="unit" id="${u.id}" style="--ln:${LINE[ui]}"><svg class="rib" aria-hidden="true"></svg>
    <div class="lhd"><span class="no">${no}</span><div><h2>${esc(ui ? name : "Units 1–4 review")}</h2><p><b>${esc(u.ko)}</b> ${esc(u.desc)}</p></div><span class="ct">${done}/${u.lessons.length}</span></div>
    <div class="path">${u.lessons.map((l, i) => { const n = S.done[l.id] || 0, nx = l === nl;
      return `<div class="stn s${i % 4} ${n ? "done" : ""} ${nx ? "next" : ""}"><span class="dot">${n ? "✓" : ""}</span>${nx ? '<span class="here">이번 역</span>' : ""}${push(`<span class="code">${no}${String(i + 1).padStart(2, "0")}</span><span class="nm"><b>${esc(l.title)}</b><small>${KIND[l.type]}${n ? ` · ridden ${n}×` : ""}</small></span><i class="ar">${neon(ART[l.id] || "pencil")}</i>`, `data-l="${l.id}"`, "plate")}</div>`; }).join("")}</div>
    ${decos(u.id)}${ui < COURSE.length - 1 ? `<div class="xfer" style="--l2:${LINE[ui + 1]}"><i></i><span>환승 <small>Change to line ${LINENO[ui + 1]}</small></span><i></i></div>` : `<div class="xfer end"><i></i><span>종착역 <small>End of the line</small></span></div>`}</section>`; }).join("")}
  <footer class="bye"><i class="dawn"></i><svg class="lay" viewBox="0 0 900 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${city(5, 900, 300, 50, 150, "#7a2c55", "")}${city(23, 900, 300, 20, 90, "#2a1430", "#ffd86b")}</svg><p>You rode all night. The first train is here.</p><h2 aria-label="첫차에서 또 만나요! See you on the first train"><span>첫차에서</span><span>또 만나요!</span></h2><button class="top flat" id="totop">Ride back to the top</button></footer>`;
}
function decos(uid) {
  return STICKERS.filter(s => s.unit === uid).slice(0, 5).map((s, i) => `<button class="deco d${i}" data-deco="${s.id}" data-par="${[0.08, -0.06, 0.1, -0.09, 0.05][i]}" aria-label="${esc(s.ko)}, ${esc(s.en)}">${neon(s.id)}<span>${esc(s.ko)}</span></button>`).join("");
}
function bindCard() {
  const c = $("#tcard"); if (!c) return;
  const tilt = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.setProperty("--rx", (-y * 16).toFixed(1) + "deg"); c.style.setProperty("--ry", (x * 22).toFixed(1) + "deg"); c.style.setProperty("--hx", (50 + x * 90).toFixed(0) + "%"); };
  if (!fx.calm()) { c.onpointermove = tilt; c.onpointerleave = () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); }; }
  c.onclick = () => { snd.card(); buzz(20); const b = $("#beep"); b.classList.remove("on"); void b.offsetWidth; b.classList.add("on"); const r = c.getBoundingClientRect(); fx.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 20 }); };
}
function weekRow() {
  const d = new Date(), out = [];
  for (let i = 6; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - i); out.push(`<i class="${S.days[today(x)] ? "on" : ""} ${i ? "" : "now"}">${"일월화수목금토"[x.getDay()]}</i>`); }
  return `<div class="week">${out.join("")}</div>`;
}
function practiceView() {
  const seen = ALLWORDS.filter(w => S.words[w.ko]);
  const due = seen.filter(w => wst(w.ko).due <= Date.now()).length;
  const strong = seen.filter(w => wst(w.ko).s >= 4).length;
  return `<div class="page wide"><h1 class="ph">연습<small>Practice</small></h1>
    <div class="modes"><div class="mode m1 rv"><h2>Local train</h2><p>${seen.length < 8 ? "You haven't met many words yet, so this uses Unit 7 words." : "A calm review. Your weakest and most overdue words come first."}</p>
      <div class="trio"><span><b>${seen.length}</b>met</span><span><b>${due}</b>due now</span><span><b>${strong}</b>strong</span></div>${push("Start review", 'id="prac"', "hot")}</div>
    <div class="mode m2 rv"><h2>Lightning express</h2><p>45 seconds, two choices. How many can you get?</p><div class="trio"><span><b>${S.blitz || 0}</b>your record</span></div>${push("Go!", 'id="blitz"', "pinkb")}</div></div>
    ${NUMSETS.map((g, gi) => `<h2 class="numh">${esc(g.group)}</h2><div class="numgrid">${g.sets.map((s, i) => `<button class="numbtn g${gi} rv" data-num="${s.id}"><span class="n">${i + 1}</span><span>${esc(s.title)}</span>${S.done[s.id] ? `<small>done ${S.done[s.id]}×</small>` : ""}</button>`).join("")}</div>`).join("")}
    <p class="note">Number rounds have new questions every time.</p></div>`;
}
function stickersView() {
  const got = STICKERS.filter(s => S.stk[s.id]).length;
  const groups = [...COURSE.map((u, i) => [u.id, u.title.split(/[·:]/).pop().trim().replace(/^./, c => c.toUpperCase()), LINE[i]]), ["★", "Rare signs", "#ffc800"]];
  return `<div class="page wide"><h1 class="ph">네온 거리<small>Neon street</small></h1><p class="lead">${got} of ${STICKERS.length} signs lit. You win a capsule after every lesson. Tap a sign to hear its name.</p>
    ${groups.map(([id, name, c]) => `<h2 class="numh" style="--ln:${c}">${esc(name)}</h2><div class="album">${STICKERS.filter(s => s.unit === id).map((s, i) => S.stk[s.id] ? `<button class="slot got rv" data-stk="${s.id}" style="--i:${i};--ln:${c}">${neon(s.id)}<b>${esc(s.ko)}</b><small>${esc(s.en)}</small>${S.stk[s.id] > 1 ? `<em>×${S.stk[s.id]}</em>` : ""}</button>` : `<div class="slot rv" style="--i:${i}">${neon(s.id)}<b>?</b><small>switched off</small></div>`).join("")}</div>`).join("")}</div>`;
}
function wordsView() {
  return `<div class="page wide"><h1 class="ph">단어장<small>Words</small></h1><p class="lead">${ALLWORDS.length} words. Tap one to hear it.</p>
    <input class="search" id="q" type="search" placeholder="Search Korean or English" aria-label="Search words"><div class="wl" id="wl">${wordList("")}</div></div>`;
}
function wordList(q) {
  q = q.trim().toLowerCase();
  return COURSE.map((u, ui) => {
    const ws = ALLWORDS.filter(w => w.lesson.unit === u && (!q || w.ko.includes(q) || w.en.toLowerCase().includes(q)));
    if (!ws.length) return "";
    return `<h2 class="numh">${esc(u.title)}</h2><div class="wgrid f${ui % 5}">` + ws.map(w => { const s = S.words[w.ko]?.s || 0;
      return `<button class="w" data-say="${esc(w.ko)}"><span class="k">${esc(w.ko)}</span><span class="e">${esc(w.en)}</span><span class="str" title="Strength ${s} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${s >= i ? "on" : ""}"></i>`).join("")}</span></button>`; }).join("") + "</div>";
  }).join("") || '<p class="note">No matches. Try fewer letters.</p>';
}
function settingsView() {
  const st = S.settings;
  const sw = (id, label, on) => `<div class="set"><label for="${id}">${label}</label><input type="checkbox" class="switch" id="${id}" ${on ? "checked" : ""}></div>`;
  return `<div class="page"><h1 class="ph">설정<small>Settings</small></h1>
    <div class="panel">${sw("s-sound", "Sound effects", st.sound)}${sw("s-auto", "Play Korean audio automatically", st.auto)}${sw("s-tap", "Check answers with one tap<small>Skips the Check button on multiple choice</small>", st.tap)}
    <div class="set"><label for="s-goal">Daily goal</label><select id="s-goal">${[10, 20, 30, 50].map(g => `<option value="${g}" ${g == st.goal ? "selected" : ""}>${g} XP</option>`).join("")}</select></div>
    <div class="set"><label for="s-rate">Speech speed<small>${st.rate}×</small></label><input type="range" id="s-rate" min="0.5" max="1.2" step="0.1" value="${st.rate}"></div>
    <div class="set"><label>Korean voice<small>${voice ? esc(voice.name) : canSpeak() ? "No Korean voice found yet" : "Speech isn't supported in this browser"}</small></label>${spkBtn("안녕하세요. 저는 곤잘로예요.")}</div>
    <p class="note">For audio offline on Android: Settings › System › Languages › Text-to-speech › Google › Install voice data › Korean.</p></div>
    <h2 class="numh">Mascot</h2><div class="panel">
    <div class="mrow">${mascot("happy")}<div class="bubble"><small>${esc(M.name)}</small>안녕하세요!</div></div>
    <div class="set"><label for="m-pick">Mascot</label><select id="m-pick">${MS.length > 1 ? `<option value="random" ${(st.mascot ?? "random") === "random" ? "selected" : ""}>Random each lesson</option>` : ""}${MS.map((m, i) => `<option value="${i}" ${M === m && (st.mascot ?? "random") !== "random" ? "selected" : ""}>${esc(m.name)}</option>`).join("")}<option value="drawn" ${st.mascot === "drawn" || !MS.length ? "selected" : ""}>Drawn Santa</option></select></div>
    <p class="note">Showing: ${esc(M.name)}. Photo settings below change this mascot.</p>
    <div class="set"><label for="m-name">Mascot name</label><input id="m-name" class="search" value="${esc(M.name)}"></div>
    <p class="note">Import a mascot pack (.json), or add your own photos for each mood. Photos stay on this device only.</p>
    <label class="flat filebtn">Import mascot pack<input type="file" id="m-pack" accept=".json,application/json,text/plain,*/*" hidden></label>
    ${["happy", "neutral", "upset", "body"].map(md => `<div class="mood"><div class="set nob"><span>${{ happy: "Happy (right answers)", neutral: "Neutral (asking questions)", upset: "Upset (wrong answers)", body: "Full body cutouts (combos, home)" }[md]}</span>
      <label class="addph">Add photos<input type="file" accept="image/*" multiple hidden data-mood="${md}"></label></div>
      <div class="thumbs">${M[md].map((src, i) => `<button class="th ${md}" data-mood="${md}" data-i="${i}" aria-label="Remove photo"><img src="${esc(src)}" alt=""></button>`).join("") || '<span class="note">No photos: using the drawn mascot.</span>'}</div></div>`).join("")}
    <p class="note">Tap a photo to remove it.</p>
    <div class="row">${hasPhotos() ? '<button class="flat pale" id="m-clear">Remove all mascot photos</button>' : ""}
    ${own && repoPack.length ? '<button class="flat pale" id="m-default">Use the built-in mascots</button>' : ""}</div>
    <p class="note" id="mmsg" role="status"></p></div>
    <h2 class="numh">Home picture</h2><div class="panel"><p class="note">${hasBg ? "Your own picture is behind the top of the home screen." : "Put your own picture behind the top of the home screen."} It stays on this device only.</p>
    <div class="row"><label class="flat filebtn">Choose a picture<input type="file" id="bg-file" accept="image/*" hidden></label>${hasBg ? '<button class="flat pale" id="bg-reset">Remove it</button>' : ""}</div></div>
    <h2 class="numh">Backup</h2><div class="panel">
    <p class="note">Progress is saved on this device only. Copy it to move it to another device, or paste a backup to restore it.</p>
    <textarea id="bk" placeholder="Paste a backup here" aria-label="Backup text"></textarea>
    <div class="row"><button class="flat" id="copy">Copy backup</button><button class="flat pale" id="restore">Restore</button></div>
    <p class="note" id="bkmsg" role="status"></p>
    <button class="flat danger" id="reset">Reset all progress</button></div></div>`;
}
function goTab(t) { if (t === tab) { scrollTo({ top: 0, behavior: "smooth" }); return; } tab = t; snd.whoosh(); render(true); scrollTo(0, 0); }

// ---------- the line: it draws itself down the page with a train at the front ----------
let ribs = [], ribRaf = 0;
function buildLines() {
  ribs = [];
  document.querySelectorAll(".unit").forEach(sec => {
    const svg = sec.querySelector(".rib"), W = sec.clientWidth, H = sec.offsetHeight, wide = innerWidth >= 860;
    const pts = [...sec.querySelectorAll(".dot")].map(d => { let x = d.offsetWidth / 2, y = d.offsetHeight / 2, e = d; while (e && e !== sec) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y]; });
    const x0 = wide ? W * 0.5 : 47;
    // metro-map geometry: straight down, one 45° jog between stations
    let d = `M${x0} 0`, px = x0, py = 0; const all = [...pts, [x0, H]];
    for (const [x, y] of all) { const dx = Math.abs(x - px), mid = (py + y) / 2; if (dx > 1) { const a = Math.max(py + 4, mid - dx / 2), b = Math.min(y - 2, mid + dx / 2); d += `L${px} ${a}L${x} ${b}`; } d += `L${x} ${y}`; px = x; py = y; }
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.style.height = H + "px";
    svg.innerHTML = `<path class="gh" d="${d}"/><path class="ro" d="${d}"/><path class="ri" d="${d}"/>`;
    const ps = [svg.children[1], svg.children[2]], total = ps[0].getTotalLength(); ps.forEach(p => { p.style.strokeDasharray = `${total} ${total + 60}`; });
    const tab_ = []; for (let i = 0; i <= 120; i++) tab_.push(ps[0].getPointAtLength(total * i / 120).y);
    let tip = sec.querySelector(".nib"); if (!tip) { tip = document.createElement("span"); tip.className = "nib"; tip.innerHTML = TRAIN; sec.append(tip); }
    const st = [...sec.querySelectorAll(".stn")];
    ribs.push({ sec, path: ps[0], ps, total, tab: tab_, H, cur: 0, tip, st, ys: pts.map(p => p[1]) });
  });
  drawLines(true);
}
function drawLines(now) {
  ribRaf = 0; let more = false; const vh = innerHeight;
  if (tab !== "learn" || (R && !L.hidden)) return;
  const calm = fx.calm();
  for (const q of ribs) {
    const top = q.sec.getBoundingClientRect().top; if (top > vh * 1.2 || top + q.H < -vh * 0.4) continue;
    const y = vh * 0.66 - top; let i = q.tab.findIndex(v => v >= y); if (i < 0) i = 120;
    let to = i <= 0 ? 0 : q.total * (i - 1 + Math.min(1, (y - q.tab[i - 1]) / Math.max(1, q.tab[i] - q.tab[i - 1]))) / 120;
    if (y >= q.H || calm) to = q.total; else if (y <= 0) to = 0;
    q.cur = now || calm ? to : q.cur + (to - q.cur) * 0.14; if (Math.abs(to - q.cur) > 0.6) more = true; else q.cur = to;
    q.ps.forEach(p => { p.style.strokeDashoffset = q.total - q.cur; p.style.opacity = q.cur > 0.5 ? 1 : 0; });
    const pt = q.path.getPointAtLength(q.cur), on = q.cur > 2 && q.cur < q.total - 2 && !calm; q.tip.style.opacity = on ? 1 : 0;
    q.st.forEach((s, k) => s.classList.toggle("hit", pt.y >= q.ys[k] - 4));
    if (on) { const p2 = q.path.getPointAtLength(Math.max(0, q.cur - 6)), a = Math.atan2(pt.y - p2.y, pt.x - p2.x) * 180 / Math.PI; q.tip.style.transform = `translate(${pt.x - 37}px,${pt.y - 16}px) rotate(${a.toFixed(1)}deg)`; }
  }
  if (!calm) document.querySelectorAll("[data-par]").forEach(d => { const r = d.parentElement.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) d.style.setProperty("--py", (d.classList.contains("lay") ? scrollY * +d.dataset.par * 2 : (r.top + r.height / 2 - vh / 2) * +d.dataset.par).toFixed(1) + "px"); });
  if (more) ribRaf = requestAnimationFrame(() => drawLines());
}
const askLines = () => { if (!ribRaf) ribRaf = requestAnimationFrame(() => drawLines()); };
addEventListener("scroll", askLines, { passive: true });
let rsT; addEventListener("resize", () => { clearTimeout(rsT); rsT = setTimeout(() => { if (tab === "learn" && L.hidden) buildLines(); }, 150); });
document.fonts?.ready.then(() => { if (tab === "learn" && L.hidden) buildLines(); });

let io;
function reveal() {
  io?.disconnect();
  const els = document.querySelectorAll(".rv,.stn,[data-count]");
  if (fx.calm() || !("IntersectionObserver" in window)) { els.forEach(e => { e.classList.add("in"); if (e.dataset.count) e.textContent = e.dataset.count; }); return; }
  io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add("in"); if (e.target.dataset.count) countQuiet(e.target); }), { threshold: 0.2 });
  els.forEach(e => io.observe(e));
}
function countQuiet(el) { const n = +el.dataset.count, t0 = performance.now(); const f = t => { const p = Math.min(1, (t - t0) / 900); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1 && el.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); }

function bind() {
  const v = $("#view"), on = (s, fn) => v.querySelectorAll(s).forEach(b => b.onclick = () => fn(b));
  on("[data-l]", b => startLesson(LESSONS.find(l => l.id === b.dataset.l)));
  on("[data-say]", b => { speak(b.dataset.say); wave(b); });
  on("[data-num]", b => startNumbers(b.dataset.num));
  on("[data-go]", b => goTab(b.dataset.go));
  on(".hl", b => { snd.note(+b.dataset.n); b.classList.remove("flap"); void b.offsetWidth; b.classList.add("flap"); });
  on("[data-deco]", b => { const s = STICKERS.find(x => x.id === b.dataset.deco); snd.neon(); speak(s.ko); b.classList.remove("zap"); void b.offsetWidth; b.classList.add("zap"); });
  on("[data-stk]", b => { const s = STICKERS.find(x => x.id === b.dataset.stk); snd.neon(); speak(s.ko); b.classList.remove("zap"); void b.offsetWidth; b.classList.add("zap"); });
  bindCard();
  on("#prac", () => startLesson(null, true)); on("#blitz", startBlitz); on("#gold", openGold);
  on("#totop", () => scrollTo({ top: 0, behavior: fx.calm() ? "auto" : "smooth" }));
  const hm = $("#hmas"); if (hm) hm.onclick = () => { snd.boing(); hm.classList.remove("bop"); void hm.offsetWidth; hm.classList.add("bop"); const [k] = pick(CHEER, 1)[0]; speak(k); $(".says b").textContent = k; const r = hm.getBoundingClientRect(); fx.burst(r.left + r.width / 2, r.top + r.height * 0.3, { n: 18, up: true }); };
  if (tab === "learn") buildLines();
  reveal();
  const q = $("#q"); if (q) q.oninput = () => { $("#wl").innerHTML = wordList(q.value); document.querySelectorAll("#wl [data-say]").forEach(b => b.onclick = () => { speak(b.dataset.say); wave(b); }); };
  if (tab === "settings") bindSettings();
}
function bindSettings() {
  const set = (k, v) => { S.settings[k] = v; save(); };
  $("#s-sound").onchange = e => { set("sound", e.target.checked); snd.right(0); };
  $("#s-auto").onchange = e => set("auto", e.target.checked);
  $("#s-tap").onchange = e => set("tap", e.target.checked);
  $("#s-goal").onchange = e => { set("goal", +e.target.value); header(); };
  $("#s-rate").onchange = e => { set("rate", +e.target.value); render(); };
  $("#copy").onclick = async () => { const t = JSON.stringify(S); $("#bk").value = t; try { await navigator.clipboard.writeText(t); $("#bkmsg").textContent = "Copied to clipboard."; } catch { $("#bkmsg").textContent = "Select the text above and copy it."; } };
  $("#restore").onclick = () => { try { const d = JSON.parse($("#bk").value); if (!d || typeof d !== "object" || !("words" in d)) throw 0; S = Object.assign(structuredClone(DEF), d); S.settings = Object.assign({}, DEF.settings, d.settings); save(); render(); $("#bkmsg").textContent = "Restored."; } catch { $("#bkmsg").textContent = "That doesn't look like a backup."; } };
  $("#bg-file").onchange = async e => { const f = e.target.files[0]; if (!f) return; try { await idb.set("homebg", f); applyBg(f); render(); } catch { $("#mmsg").textContent = "Couldn't save that image."; } };
  const br = $("#bg-reset"); if (br) br.onclick = async () => { try { await idb.set("homebg", null); } catch {} applyBg(null); render(); };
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
document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => goTab(b.dataset.tab));
$("#brand").onclick = () => goTab("learn");
// every button clicks down and pops back up
snd.gate(() => S.settings.sound);
addEventListener("pointerdown", e => { const b = e.target.closest?.("button,.flat,.addph"); if (b && !b.disabled) snd.down(); }, { passive: true });
addEventListener("pointerup", e => { const b = e.target.closest?.(".push,.flat,.sq"); if (b && !b.disabled) snd.up(); }, { passive: true });

function applyBg(blob) {
  if (bgUrl) URL.revokeObjectURL(bgUrl);
  bgUrl = blob ? URL.createObjectURL(blob) : null; hasBg = !!blob;
  const de = document.documentElement; de.classList.toggle("ownbg", hasBg);
  hasBg ? de.style.setProperty("--bgimg", `url("${bgUrl}")`) : de.style.removeProperty("--bgimg");
}
render();
idb.get("homebg").then(b => { if (b) applyBg(b); }).catch(() => {});
loadMascots().then(() => { if (!R) { const y = scrollY; render(); scrollTo(0, y); } });

// ---------- offline ----------
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
}
