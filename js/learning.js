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

// 배우는 단어 목록에 없는 글자의 예시 "글자:단어,읽기,뜻"
const CHAR_EXAMPLES = {};
('を:パンを,ぱんを,빵을 (조사) ぼ:ぼうし,ぼうし,모자 ぱ:ぱんだ,ぱんだ,판다 ぺ:ぺこぺこ,ぺこぺこ,배가 고픈 모양 ぽ:さんぽ,さんぽ,산책 '
+ 'きゃ:きゃく,きゃく,손님 きゅ:きゅうり,きゅうり,오이 ちゅ:ちゅうい,ちゅうい,주의 ちょ:ちょうちょ,ちょうちょ,나비 '
+ 'オ:オレンジ,おれんじ,오렌지 セ:セーター,せーたー,스웨터 チ:チーズ,ちーず,치즈 ヌ:カヌー,かぬー,카누 ノ:ノート,のーと,노트 ヘ:ヘリ,へり,헬리콥터 '
+ 'ミ:ミルク,みるく,우유 ユ:ユニホーム,ゆにほーむ,유니폼 ヨ:ヨット,よっと,요트 リ:リボン,りぼん,리본 ロ:ロボット,ろぼっと,로봇 ヲ:ヲ,を,요즘은 거의 쓰지 않아요 '
+ 'ガ:ガム,がむ,껌 ギ:ギター,ぎたー,기타 グ:グラス,ぐらす,유리잔 ゲ:ゲーム,げーむ,게임 ゴ:ゴルフ,ごるふ,골프 ザ:ピザ,ぴざ,피자 ズ:ズボン,ずぼん,바지 '
+ 'ダ:ダンス,だんす,댄스 デ:デパート,でぱーと,백화점 ブ:テーブル,てーぶる,테이블 ピ:ピアノ,ぴあの,피아노 プ:プール,ぷーる,수영장 ペ:ペン,ぺん,펜 ポ:ポスト,ぽすと,우체통 '
+ 'キャ:キャンプ,きゃんぷ,캠프 シュ:シュークリーム,しゅーくりーむ,슈크림 ショ:ショップ,しょっぷ,가게 チャ:チャンス,ちゃんす,기회 チョ:チョコレート,ちょこれーと,초콜릿')
  .split(/ (?=[ぁ-ヶー]+:)/).forEach(x => {
    const [ch, rest] = x.trim().split(':');
    const [jp, read, ...ko] = rest.split(',');
    CHAR_EXAMPLES[ch] = { kind: 'word', jp, read, ko: ko.join(',') };
  });

// 글자·단어 예시: 배운 범위에서 먼저 찾는다
function exampleFor(it) {
  const all = Object.values(CUR.ITEMS);
  if (it.kind === 'char') {
    const words = all.filter(x => x.kind === 'word' && !x.on && x.jp.includes(it.jp));
    words.sort((a, b) => (b.jp.startsWith(it.jp) - a.jp.startsWith(it.jp)) || a.week - b.week);
    return words[0] || CHAR_EXAMPLES[it.jp] || null;
  }
  if (it.on) return all.find(x => x.kind === 'word' && !x.on && x.jp.includes(it.jp) && x.week <= it.week) || null;
  if (it.kind === 'word') return all.find(x => x.kind === 'sent' && x.week <= it.week && x.jp.replace(/ /g, '').includes(it.jp) && it.jp.length > 1) || null;
  return null;
}

const teach = it => ({ type: 'learn', key: it.key, card: { item: it } });
const teachGrammar = c => ({ type: 'learn', card: { grammar: c } });
function grammarCheck(c) {
  const [form, desc, , , prompt, answer, ...wrong] = c;
  return { type: 'mcq', label: '문법 확인', prompt, answer, options: [answer, ...wrong], explain: `${form} : ${desc}`, card: { grammar: c } };
}

// 처음 만난 항목의 확인 문제는 알아보기 → 듣기 순으로 가볍게
function firstCheck(it, n) {
  if (it.kind === 'sent') return CUR.MAKERS.interpret(it);
  if (it.on) return CUR.MAKERS[n % 2 ? 'meaning' : 'readKanji'](it);
  return CUR.MAKERS.meaning(it);
}

function learnSteps(list) {
  const steps = [];
  list.forEach((it, i) => {
    steps.push(teach(it), firstCheck(it, i));
    if (i > 0 && it.kind !== 'sent') {
      const before = CUR.sample(list.slice(0, i), 1)[0];
      if (i % 2 === 0) steps.push(before.on ? CUR.MAKERS.reverse(before) : CUR.MAKERS.listen(before));
    }
  });
  // 마무리: 이번에 배운 것만 섞어서
  const m = matchFrom(shuffle(list));
  if (m) steps.push(m);
  CUR.sample(list, Math.min(list.length, 4)).forEach((it, i) => {
    if (it.kind === 'sent') steps.push(CUR.MAKERS.order(it));
    else if (it.on) steps.push(CUR.MAKERS[i % 2 ? 'reverse' : 'readKanji'](it));
    else steps.push(CUR.MAKERS[i % 2 ? 'listen' : 'reverse'](it));
  });
  return steps;
}

// 새로 배우기 전에 지난 내용 중 급한 것 3개를 먼저 확인
function warmUp(lesson) {
  const old = learnedItems(lesson.id).filter(it => !lesson.items.includes(it));
  return byNeed(old).slice(0, 3).map(it => ({ ...CUR.question(it, levelOf(it)), warm: true }));
}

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
  if (type === 'learn') return [...warmUp(lesson), ...learnSteps(items)];
  if (type === 'grammar') {
    const steps = lesson.cards.flatMap(c => [teachGrammar(c), grammarCheck(c)]);
    const review = CUR.sample(lesson.cards, 2).map(grammarCheck);
    return [...warmUp(lesson), ...steps, ...review];
  }
  if (type === 'drill') return CUR.drill(lesson.forms, lesson.week, count);

  if (type === 'practice') {
    const reading = passageQuestions(lesson);
    const need = count - reading.length;
    const sents = byNeed(items.filter(i => i.kind === 'sent')).slice(0, Math.ceil(need / 2));
    const rest = byNeed(items.filter(i => i.kind !== 'sent')).slice(0, need - sents.length);
    const old = byNeed(learnedItems(lesson.id).filter(it => it.kind === 'sent' && !items.includes(it))).slice(0, 3);
    const main = shuffle([...rest, ...sents].slice(0, need - old.length).concat(old)).map((it, n) => {
      if (lesson.mode === 'write' && it.kind !== 'sent' && n % 2 === 0) return CUR.MAKERS.dictate(it);
      if (lesson.mode === 'read') return ask(it, ['meaning', 'interpret', 'listen', 'hear', 'readKanji']);
      if (it.kind === 'sent') return CUR.MAKERS[lesson.week >= 33 ? 'write' : shuffle(['order', 'blank'])[0]](it);
      return ask(it, PRODUCE);
    });
    return [...reading, ...main];
  }

  // 주간 평가: 이번 주 내용 + 지난 항목 + 독해
  const earlier = byNeed(learnedItems(lesson.id).filter(it => !items.includes(it)));
  const review = earlier.slice(0, 3);
  const reading = passageQuestions(lesson);
  const f = items.length >= 4 && CUR.findError(shuffle(items));
  const extra = f ? [f] : [];
  const need = count - review.length - reading.length - extra.length;
  const sents = shuffle(items.filter(i => i.kind === 'sent')).slice(0, Math.ceil(need / 2));
  const rest = shuffle(items.filter(i => i.kind !== 'sent')).slice(0, need - sents.length);
  return [...extra, ...shuffle([...sents, ...rest]).map((it, n) => (it.kind !== 'sent' && !it.on && n % 4 === 0 ? CUR.MAKERS.dictate(it) : CUR.question(it, 2))), ...reading, ...review.map(it => CUR.question(it, levelOf(it)))];
}

function startSmartReview() {
  let pool = learnedItems().filter(it => isDueItem(it.key));
  if (!pool.length) pool = learnedItems();
  if (!pool.length) { showToast('레슨을 먼저 학습하면 복습이 열립니다.'); return; }
  const items = byNeed(pool).slice(0, 15);
  startSession('srs', { id: 'srs', code: 'SRS', title: '오늘의 복습', skill: null }, items.map(it => CUR.question(it, Math.max(levelOf(it), 1))));
}

// ---------- 이전 커리큘럼 기록 → 36주 과정 ----------
// 48레슨 기록: 주차별로 대응하는 옛 레슨 번호
const WEEK_FROM_48 = [[1, 2], [3], [4], [5, 6], [7], [8], [9, 10, 11], [12], [13], [14, 16], [17], [22], [15], [24], [30], [19, 20, 21],
  [31], [32], [33, 34], [36], [25, 26], [27], [28, 29], [44], [37], [38, 39, 40], [41], [23], [18], [46], [43], [48]];

function migrateCurriculum(raw) {
  if (!raw || raw.curriculum === 5) return raw;
  // 29주 앞에 4주가 새로 들어가 뒤쪽 레슨 번호를 옮긴다
  if (raw.curriculum === 4) {
    // 활용 연습 레슨이 끼어든 만큼도 함께 옮긴다
    const oldIds = CUR.LESSONS.filter(l => l.type !== 'drill' && !(l.week >= 29 && l.week <= 32)).map(l => l.id);
    const done = (raw.completedLessons || []).map(n => oldIds[Number(n) - 1001]).filter(Boolean);
    const last = Math.max(0, ...done);
    const drills = CUR.LESSONS.filter(l => l.type === 'drill' && l.id < last && l.week < 29).map(l => l.id);
    return { ...raw, curriculum: 5, completedLessons: [...done, ...drills], dailyLessons: [] };
  }
  const done = new Set((raw.completedLessons || []).map(Number));
  const items = { ...(raw.items || {}) };
  const completed = new Set();
  const weekLessons = week => CUR.LESSONS.filter(l => l.week === week);
  const learned = list => list.forEach(it => { items[it.key] = items[it.key] || { lv: 1, due: getTodayStr(), right: 1, wrong: 0, types: [], up: '' }; });

  Object.entries(CUR.WEEK_ITEMS).forEach(([key, list]) => {
    const week = Number(key);
    const oldWeek = week > 32 ? week - 4 : week > 28 ? 0 : week;
    if (raw.curriculum === 3) {
      if (!oldWeek) return;
      // 직전 과정: 주당 6레슨 (개념·기초·심화·응용·누적·평가)
      const old = n => done.has(1001 + (oldWeek - 1) * 6 + n);
      if (old(5)) { weekLessons(week).forEach(l => completed.add(l.id)); learned(list); }
      else if (old(0) && old(1)) weekLessons(week).filter(l => l.type === 'learn' || l.type === 'grammar').forEach(l => completed.add(l.id));
      return;
    }
    const olds = WEEK_FROM_48[week > 32 ? week - 5 : week > 28 ? 99 : week - 1] || [];
    const passed = raw.curriculum === 2
      ? list.length && list.filter(it => items[it.key] && items[it.key].right > 0).length >= list.length * 0.8
      : olds.length && olds.every(id => done.has(id));
    if (passed) { weekLessons(week).forEach(l => completed.add(l.id)); learned(list); }
  });
  if (raw.curriculum === 3) {
    CUR.LESSONS.filter(l => l.type === 'final').forEach((l, i) => { if (done.has(1193 + i)) completed.add(l.id); });
  }
  return { ...raw, curriculum: 5, completedLessons: [...completed], items, dailyLessons: [] };
}
