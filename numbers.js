// Number practice: generators for Sino-Korean and native Korean numbers in context.
// Each exercise makes items { en, ko, alts } where en is what you see (digits, a date, a price…)
// and ko is the Korean answer. alts are other accepted spellings.
{
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const P = a => a[Math.floor(Math.random() * a.length)];

const SD = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
function sino4(n) { // 1..9999
  let s = "";
  const parts = [[1000, "천"], [100, "백"], [10, "십"]];
  for (const [v, u] of parts) { const d = Math.floor(n / v) % 10; if (d) s += (d === 1 ? "" : SD[d]) + u; }
  return s + SD[n % 10];
}
function sino(n) {
  if (n === 0) return "영";
  let s = "";
  const man = Math.floor(n / 10000), rest = n % 10000;
  if (man) s += (man === 1 ? "" : sino4(man)) + "만" + (rest ? " " : "");
  if (rest) s += sino4(rest);
  return s;
}
const NO = ["", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉"];
const NC = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"]; // before counters
const NT = ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"];
function native(n, counter) { // 1..99, 100 = 백
  if (n === 100) return "백";
  const t = Math.floor(n / 10), o = n % 10;
  if (counter && n === 20) return "스무";
  return NT[t] + (counter ? NC[o] : NO[o]);
}
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const monthKo = m => m === 6 ? "유월" : m === 10 ? "시월" : sino(m) + "월";
const ord = d => d + (d % 10 === 1 && d !== 11 ? "st" : d % 10 === 2 && d !== 12 ? "nd" : d % 10 === 3 && d !== 13 ? "rd" : "th");
const won = n => n.toLocaleString("en-US") + " won";

const sinoNum = () => { const n = P([R(0, 10), R(11, 99), R(11, 99), R(100, 999), R(1000, 9999), R(1, 9) * 10000]); return { en: n.toLocaleString("en-US"), ko: sino(n) }; };
const dateItem = () => {
  const k = R(0, 3);
  if (k === 0) { const m = R(1, 12); return { en: MONTHS[m - 1], ko: monthKo(m) }; }
  if (k === 1) { const d = R(1, 31); return { en: `the ${ord(d)} (day of the month)`, ko: sino(d) + "일" }; }
  const m = R(1, 12), d = R(1, [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]);
  return { en: `${MONTHS[m - 1]} ${d}`, ko: `${monthKo(m)} ${sino(d)}일` };
};
const moneyItem = () => {
  const n = P([R(1, 9) * 100, R(1, 9) * 1000 + R(0, 9) * 100, R(1, 9) * 10000, R(10, 99) * 1000, R(1, 9) * 10000 + R(1, 9) * 1000, R(1, 99) * 10 * 50, P([10, 50, 100, 500, 1000, 5000, 10000, 50000])]);
  return { en: won(n), ko: sino(n) + " 원", alts: [sino(n) + "원"] };
};
const otherSino = () => {
  const k = R(0, 4);
  if (k === 0) { const n = R(1, 59); return { en: `${n} minutes`, ko: `${sino(n)} 분` }; }
  if (k === 1) { const n = R(1, 20); return { en: `floor ${n}`, ko: `${sino(n)} 층` }; }
  if (k === 2) { const n = R(1990, 2030); return { en: `the year ${n}`, ko: `${sino(n)} 년` }; }
  if (k === 3) { const n = R(1, 12); return { en: `${n} months (duration)`, ko: `${sino(n)} 개월` }; }
  const n = R(1, 999); return { en: `bus number ${n}`, ko: `${sino(n)} 번` };
};
const nat10 = () => { const n = R(1, 10); return { en: String(n), ko: native(n) }; };
const nat100 = () => { const n = R(11, 100); return { en: String(n), ko: native(n) }; };
const hourKo = h => native(h, true) + " 시";
const timeItem = () => {
  const h = R(1, 12), m = P([0, 0, 30, R(1, 59), R(1, 11) * 5]);
  const pm = R(0, 2);
  const pre = pm === 1 ? "오전 " : pm === 2 ? "오후 " : "";
  const preEn = pm === 1 ? " a.m." : pm === 2 ? " p.m." : "";
  const base = pre + hourKo(h);
  const en = `${h}:${String(m).padStart(2, "0")}${preEn}`;
  if (!m) return { en, ko: base };
  if (m === 30) return { en, ko: `${base} 삼십 분`, alts: [`${base} 반`] };
  return { en, ko: `${base} ${sino(m)} 분` };
};
const COUNTERS = [["개", "things", "things"], ["명", "people", "people"], ["살", "years old", "age"], ["마리", "animals", "animals"], ["권", "books", "books"], ["병", "bottles", "bottles"], ["잔", "cups", "cups"], ["그릇", "bowls", "bowls"]];
const counterItem = () => {
  const [c, w] = P(COUNTERS);
  const n = c === "살" ? P([R(1, 10), R(15, 39), 20]) : P([R(1, 10), R(1, 10), R(11, 25)]);
  return { en: c === "살" ? `${n} years old` : `${n} ${n === 1 ? w.replace(/s$/, "").replace("people", "person") : w}`, ko: `${native(n, true)} ${c}` };
};

window.NUMSETS = [
  { group: "Sino-Korean (일, 이, 삼)", sets: [
    { id: "num-s1", title: "Sino numbers", gen: sinoNum, tips: [["Building numbers", "Say each place in order: 이천 삼백 사십오 = 2,345. Drop 일 before 십, 백, 천 and 만: 십오 (15), 백 (100), 천 (1,000), 만 (10,000)."], ["Ten thousand", "Korean groups by 만 (10,000), not by thousands: 30,000 = 삼만, 45,000 = 사만 오천."], ["Zero", "0 is 영 (or 공 when reading out phone numbers)."]] },
    { id: "num-s2", title: "Dates and months", gen: () => R(0, 3) ? dateItem() : sinoNum(), tips: [["Months", "Number + 월. Watch two changes: June is 유월 (not 육월) and October is 시월 (not 십월)."], ["Days", "Number + 일: 구일 (9th), 이십오일 (25th). A full date goes month then day: 오월 구일."]] },
    { id: "num-s3", title: "Money", gen: moneyItem, tips: [["Prices", "Sino number + 원: 오천 원, 만 이천 원."], ["Think in 만", "12,000 = 만 이천, 35,000 = 삼만 오천, 50,000 = 오만."]] },
    { id: "num-s4", title: "Everything Sino", gen: () => P([sinoNum, dateItem, moneyItem, otherSino, otherSino])(), tips: [["Where Sino numbers go", "Dates, money, minutes (분), floors (층), years (년), months of time (개월), numbers and buses (번), phone numbers."]] }
  ]},
  { group: "Native Korean (하나, 둘, 셋)", sets: [
    { id: "num-n1", title: "Native 1–10", gen: nat10, tips: [["One to ten", "하나, 둘, 셋, 넷, 다섯, 여섯, 일곱, 여덟, 아홉, 열."]] },
    { id: "num-n2", title: "Native 11–100", gen: nat100, tips: [["Tens", "열 (10), 스물 (20), 서른 (30), 마흔 (40), 쉰 (50), 예순 (60), 일흔 (70), 여든 (80), 아흔 (90). 100 uses Sino 백."], ["Combining", "Tens + ones: 스물다섯 (25), 마흔둘 (42)."]] },
    { id: "num-n3", title: "Telling the time", gen: timeItem, tips: [["Hours are native", "한 시, 두 시, 세 시, 네 시 … 열두 시. 하나, 둘, 셋, 넷 shorten before 시."], ["Minutes are Sino", "십오 분, 사십 분. Half past can be 반: 세 시 반."], ["Morning and afternoon", "오전 = a.m., 오후 = p.m., and they go first: 오후 두 시."]] },
    { id: "num-n4", title: "Counting and age", gen: counterItem, tips: [["Counters", "Native number + counter: 사과 세 개, 학생 두 명, 고양이 한 마리, 책 네 권, 콜라 한 병, 커피 두 잔."], ["Short forms", "한, 두, 세, 네, and 스무 for exactly 20: 스무 살. 21 is 스물한 살."], ["Age", "Age uses 살: 스물다섯 살 = 25 years old."]] }
  ]}
];
window.NUMFNS = { sino, native };
}
