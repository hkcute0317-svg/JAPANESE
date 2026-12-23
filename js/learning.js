// =========================================================================
// 항목별 간격 반복 · 숙달도 · 레슨 문제 구성
// =========================================================================
const ITEM_INTERVALS = [1, 3, 7, 14, 30];
const itemRec = key => state.items[key];
const isDueItem = key => Boolean(itemRec(key)) && itemRec(key).due <= getTodayStr();

function updateItem(key, ok, label) {
  if (!CUR.ITEMS[key]) return false;
  const today = getTodayStr();
  const r = state.items[key] || (state.items[key] = { lv: 0, due: today, right: 0, wrong: 0, types: [], up: '' });
  if (!ok) {
    r.wrong += 1;
    r.lv = Math.max(0, r.lv - 2);
    r.due = today;
    r.up = today; // 틀린 날에는 단계를 올리지 않음
    return false;
  }
  r.right += 1;
  if (label && !r.types.includes(label)) r.types.push(label);
  if (r.due > today || r.up === today) return false;
  r.lv = Math.min(ITEM_INTERVALS.length, r.lv + 1);
  r.due = addDaysStr(ITEM_INTERVALS[r.lv - 1]);
  r.up = today;
  return true;
}

function itemStatus(key) {
  const r = itemRec(key);
  if (!r) return '신규';
  if (r.due <= getTodayStr() || r.wrong > r.right) return '복습 필요';
  if (r.lv >= 5) return '숙달';
  if (r.lv >= 3 && r.types.length >= 2) return '익숙함';
  return '학습 중';
}

// 복습일이 된 것 → 많이 틀린 것 → 단계가 낮은 것 순
function byNeed(items) {
  const score = it => {
    const r = itemRec(it.key);
    return r ? (isDueItem(it.key) ? 100 : 0) + r.wrong * 5 - r.lv * 3 : 20;
  };
  return shuffle(items).sort((a, b) => score(b) - score(a));
}

function learnedItems(beforeLessonId = Infinity) {
  const done = new Set(state.completedLessons);
  return Object.values(CUR.ITEMS).filter(it => it.lesson < beforeLessonId && (done.has(it.lesson) || itemRec(it.key)));
}

const levelOf = it => (itemRec(it.key) ? itemRec(it.key).lv : 0);
const uniqueBy = (list, f) => { const seen = new Set(); return list.filter(x => !seen.has(f(x)) && seen.add(f(x))); };
const ask = (it, types) => {
  const usable = types.filter(t => CUR.makersFor(it).includes(t));
  return usable.length ? CUR.MAKERS[shuffle(usable)[0]](it) : CUR.question(it, 2);
};

function matchFrom(items) {
  const set = uniqueBy(items.filter(i => i.kind !== 'sent'), i => i.ko).slice(0, 4);
  return set.length >= 3 ? CUR.match(set) : null;
}

// 새 내용 약 70% + 이전 내용 약 30%
function buildLesson(lesson) {
  if (!lesson.items.length) {
    const stages = lesson.mix || [lesson.stageId];
    let pool = Object.values(CUR.ITEMS).filter(it => stages.includes(it.stage));
    if (!pool.length) pool = Object.values(CUR.ITEMS);
    const chosen = shuffle(byNeed(pool).slice(0, lesson.count * 2)).slice(0, lesson.count - 1);
    const qs = chosen.map(it => CUR.question(it, 2));
    const m = matchFrom(shuffle(pool));
    qs.splice(3, 0, m || CUR.question(shuffle(pool)[0], 2));
    return qs;
  }

  const earlier = byNeed(learnedItems(lesson.id).filter(it => !lesson.items.includes(it)));
  const review = earlier.slice(0, Math.min(4, earlier.length));
  const newCount = lesson.count - review.length;

  let fresh = byNeed(lesson.items);
  // 단어와 문장이 함께 있으면 번갈아 배치
  const words = fresh.filter(i => i.kind !== 'sent'), sents = fresh.filter(i => i.kind === 'sent');
  fresh = [];
  for (let i = 0; i < Math.max(words.length, sents.length); i++) {
    if (words[i]) fresh.push(words[i]);
    if (sents[i]) fresh.push(sents[i]);
  }
  const at = i => fresh[i % fresh.length];

  const easy = [], basic = [], applied = [];
  const match = matchFrom(lesson.items);
  if (match) easy.push(match);
  const found = lesson.items.length >= 4 ? CUR.findError(lesson.items) : null;
  const rest = newCount - (match ? 1 : 0) - (found ? 1 : 0);
  for (let i = 0; i < rest; i++) {
    const it = at(i);
    if (i < rest / 3) easy.push(ask(it, ['meaning', 'interpret']));
    else if (i < (rest * 2) / 3) basic.push(ask(it, ['reverse', 'listen', 'hear', 'readKanji']));
    else applied.push(ask(it, levelOf(it) >= 1 || i >= rest - 2 ? ['input', 'compose', 'order', 'blank'] : ['compose', 'order', 'blank']));
  }
  if (found) applied.push(found);
  const last = applied.pop();
  const reviewQs = review.map(it => CUR.question(it, levelOf(it)));
  return [...easy, ...basic, ...applied, ...reviewQs, ...(last ? [last] : [])];
}

function startSmartReview() {
  let pool = learnedItems().filter(it => isDueItem(it.key));
  if (!pool.length) pool = learnedItems();
  if (!pool.length) { showToast('레슨을 먼저 학습하면 복습이 열립니다.'); return; }
  const items = byNeed(pool).slice(0, 15);
  startSession('srs', { id: 'srs', code: 'SRS', title: '오늘의 복습', skill: null }, items.map(it => CUR.question(it, Math.max(levelOf(it), 1))));
}

// ---------- 48레슨 기록 → 새 커리큘럼 ----------
function migrateCurriculum(raw) {
  if (!raw || raw.curriculum === 2) return raw;
  const done = new Set((raw.completedLessons || []).map(Number));
  const need = {};
  Object.entries(OLD_TO_NEW).forEach(([oldId, codes]) => codes.split(' ').forEach(code => (need[code] = need[code] || []).push(Number(oldId))));
  const completed = [];
  const items = { ...(raw.items || {}) };
  CUR.LESSONS.forEach(l => {
    const [s, n] = l.code.split('-');
    const olds = need[`${s}-${n}`];
    if (!olds || !olds.every(id => done.has(id))) return;
    completed.push(l.id);
    l.items.forEach(it => { items[it.key] = items[it.key] || { lv: 1, due: getTodayStr(), right: 1, wrong: 0, types: [], up: '' }; });
  });
  return { ...raw, curriculum: 2, completedLessons: completed, items, dailyLessons: [] };
}
