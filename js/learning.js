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
  if (r.lv >= 5 && r.types.some(t => ['직접 입력', '작문', '글자 조합', '한국어 → 일본어'].includes(t))) return '숙달';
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

// 주차 내용을 학습 단계별로 다른 방식으로 출제
function passageQuestions(lesson) {
  if (!lesson.passage) return [];
  return lesson.passage.qs.map(([prompt, answer, ...wrong]) => ({
    type: 'mcq', label: '독해', prompt, target: lesson.passage.text, audio: lesson.passage.text,
    answer, options: [answer, ...wrong], explain: lesson.passage.text
  }));
}

const PRODUCE = ['input', 'compose', 'order'];

function buildLesson(lesson) {
  if (lesson.type === 'final') {
    const pool = lesson.pool();
    const chosen = byNeed(pool).slice(0, lesson.mode === 'weak' ? lesson.count : lesson.count * 3);
    const picked = shuffle(chosen).slice(0, lesson.count);
    const qs = picked.map(it => (lesson.mode === 'write' ? CUR.MAKERS.write(it) : CUR.question(it, 2)));
    const reading = lesson.mode === 'test' || lesson.code === 'F-4'
      ? shuffle(LESSONS.filter(l => l.passage && l.type === 'test').flatMap(passageQuestions)).slice(0, 4) : [];
    return [...qs.slice(0, lesson.count - reading.length), ...reading];
  }

  const { type, items, count } = lesson;
  const kindsFirst = shuffle(items);
  const half = Math.ceil(items.length / 2);
  const part = type === 'concept' ? items.slice(0, half) : type === 'basic' ? items.slice(half) : kindsFirst;
  const earlier = byNeed(learnedItems(lesson.id).filter(it => !items.includes(it)));
  const review = earlier.slice(0, type === 'cumul' ? Math.ceil(count / 2) : type === 'test' ? 3 : 2);
  const reading = ['deep', 'test', 'cumul'].includes(type) ? passageQuestions(lesson) : [];
  const extra = [];
  if (type === 'concept' || type === 'basic') { const m = matchFrom(shuffle(part)); if (m) extra.push(m); }
  if (type === 'deep' || type === 'test') { const f = items.length >= 4 && CUR.findError(shuffle(items)); if (f) extra.push(f); }

  const need = count - review.length - reading.length - extra.length;
  const sents = shuffle(part.filter(i => i.kind === 'sent'));
  const rest = shuffle(part.filter(i => i.kind !== 'sent'));
  // 심화·응용·평가는 문장을 먼저, 나머지는 단어·글자를 먼저
  const ordered = ['deep', 'apply', 'test'].includes(type) ? [...sents, ...rest] : [...rest.slice(0, need - Math.min(3, sents.length)), ...sents, ...rest];
  const source = ordered.length ? ordered : shuffle(items);
  const main = Array.from({ length: need }, (_, n) => {
    const it = source[n % source.length];
    if (type === 'concept') return ask(it, ['meaning', 'interpret']);
    if (type === 'basic') return ask(it, ['reverse', 'listen', 'hear', 'readKanji', 'meaning']);
    if (type === 'deep') return ask(it, ['blank', 'order', 'compose', 'interpret', 'readKanji']);
    if (type === 'apply') return it.kind === 'sent' ? CUR.MAKERS[lesson.week >= 29 ? 'write' : 'order'](it) : ask(it, PRODUCE);
    return CUR.question(it, 2);
  });
  return [...extra, ...main, ...reading, ...review.map(it => CUR.question(it, levelOf(it)))];
}

function startSmartReview() {
  let pool = learnedItems().filter(it => isDueItem(it.key));
  if (!pool.length) pool = learnedItems();
  if (!pool.length) { showToast('레슨을 먼저 학습하면 복습이 열립니다.'); return; }
  const items = byNeed(pool).slice(0, 15);
  startSession('srs', { id: 'srs', code: 'SRS', title: '오늘의 복습', skill: null }, items.map(it => CUR.question(it, Math.max(levelOf(it), 1))));
}

// ---------- 이전 커리큘럼 기록 → 32주 과정 ----------
// 48레슨 기록: 주차별로 대응하는 옛 레슨 번호
const WEEK_FROM_48 = [[1, 2], [3], [4], [5, 6], [7], [8], [9, 10, 11], [12], [13], [14, 16], [17], [22], [15], [24], [30], [19, 20, 21],
  [31], [32], [33, 34], [36], [25, 26], [27], [28, 29], [44], [37], [38, 39, 40], [41], [23], [18], [46], [43], [48]];

function migrateCurriculum(raw) {
  if (!raw || raw.curriculum === 3) return raw;
  const done = new Set((raw.completedLessons || []).map(Number));
  const items = { ...(raw.items || {}) };
  const completed = [];
  Object.entries(CUR.WEEK_ITEMS).forEach(([week, list]) => {
    const olds = WEEK_FROM_48[week - 1] || [];
    const passed = raw.curriculum === 2
      ? list.length && list.filter(it => items[it.key] && items[it.key].right > 0).length >= list.length * 0.8
      : olds.length && olds.every(id => done.has(id));
    if (!passed) return;
    CUR.LESSONS.filter(l => l.week === Number(week)).forEach(l => completed.push(l.id));
    list.forEach(it => { items[it.key] = items[it.key] || { lv: 1, due: getTodayStr(), right: 1, wrong: 0, types: [], up: '' }; });
  });
  return { ...raw, curriculum: 3, completedLessons: completed, items, dailyLessons: [] };
}
