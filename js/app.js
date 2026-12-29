// =========================================================================
// 1. 커리큘럼은 js/curriculum.js
// =========================================================================
const { STAGES, LESSONS } = CUR;

const VOCAB_CATEGORIES = ['전체', '인사', '사람', '학교', '숫자', '음식', '장소', '일상', '형용사', '기타'];

const VOCAB_DATA = [
  { id: 'v1', category: '기타', jp: '水 (みず)', speak: 'みず', read: '미즈 (mizu)', mean: '물', pos: '명사', ex: 'みずを のみます。', exMean: '물을 마십니다.', lessonId: 1 },
  { id: 'v2', category: '일상', jp: '朝 (あさ)', speak: 'あさ', read: '아사 (asa)', mean: '아침', pos: '명사', ex: 'あさ おきます。', exMean: '아침에 일어납니다.', lessonId: 2 },
  { id: 'v5', category: '기타', jp: '傘 (かさ)', speak: 'かさ', read: '카사 (kasa)', mean: '우산', pos: '명사', ex: 'かさを もっていきます。', exMean: '우산을 가지고 갑니다.', lessonId: 2 },
  { id: 'v7', category: '사람', jp: '名前 (なまえ)', speak: 'なまえ', read: '나마에 (namae)', mean: '이름', pos: '명사', ex: 'おなまえは なんですか。', exMean: '이름이 무엇입니까?', lessonId: 2 },
  { id: 'v8', category: '사람', jp: '私 (わたし)', speak: 'わたし', read: '와타시 (watashi)', mean: '나, 저', pos: '대명사', ex: 'わたしは がくせいです。', exMean: '저는 학생입니다.', lessonId: 3 },
  { id: 'v9', category: '학교', jp: '学生 (がくせい)', speak: 'がくせい', read: '가쿠세이 (gakusei)', mean: '학생', pos: '명사', ex: 'わたしは だいがくせいです。', exMean: '저는 대학생입니다.', lessonId: 14 },
  { id: 'v10', category: '학교', jp: '先生 (せんせい)', speak: 'せんせい', read: '센세이 (sensei)', mean: '선생님', pos: '명사', ex: 'あのひとは せんせいです。', exMean: '저분은 선생님입니다.', lessonId: 14 },
  { id: 'v14', category: '인사', jp: 'おはよう', speak: 'おはよう', read: '오하요-', mean: '좋은 아침', pos: '감탄사', ex: 'おはようございます。', exMean: '좋은 아침입니다.', lessonId: 1 },
  { id: 'v15', category: '인사', jp: 'こんにちは', speak: 'こんにちは', read: '곤니치와', mean: '안녕하세요', pos: '감탄사', ex: 'こんにちは、げんきですか。', exMean: '안녕하세요, 잘 지내세요?', lessonId: 13 },
  { id: 'v16', category: '인사', jp: 'ありがとう', speak: 'ありがとう', read: '아리가토-', mean: '고마워요', pos: '감탄사', ex: 'ありがとうございます。', exMean: '감사합니다.', lessonId: 13 },
  { id: 'v18', category: '사람', jp: '韓国人 (かんこくじん)', speak: 'かんこくじん', read: '칸코쿠진', mean: '한국인', pos: '명사', ex: 'わたしは かんこくじんです。', exMean: '저는 한국인입니다.', lessonId: 14 },
  { id: 'v22', category: '학교', jp: '学校 (がっこう)', speak: 'がっこう', read: '갓코-', mean: '학교', pos: '명사', ex: 'がっこうに いきます。', exMean: '학교에 갑니다.', lessonId: 4 },
  { id: 'v23', category: '장소', jp: '山 (やま)', speak: 'やま', read: '야마 (yama)', mean: '산', pos: '명사', ex: 'たかい やまです。', exMean: '높은 산입니다.', lessonId: 3 },
  { id: 'v24', category: '장소', jp: '銀行 (ぎんこう)', speak: 'ぎんこう', read: '긴코-', mean: '은행', pos: '명사', ex: 'ぎんこうは どこですか。', exMean: '은행은 어디입니까?', lessonId: 4 },
  { id: 'v25', category: '일상', jp: '写真 (しゃしん)', speak: 'しゃしん', read: '샤신 (shashin)', mean: '사진', pos: '명사', ex: 'しゃしんを とります。', exMean: '사진을 찍습니다.', lessonId: 5 },
  { id: 'v26', category: '숫자', jp: '今日 (きょう)', speak: 'きょう', read: '쿄- (kyou)', mean: '오늘', pos: '명사', ex: 'きょうは げつようびです。', exMean: '오늘은 월요일입니다.', lessonId: 5 },
  { id: 'v27', category: '음식', jp: 'コーヒー', speak: 'コーヒー', read: '코-히-', mean: '커피', pos: '명사', ex: 'コーヒーを のみます。', exMean: '커피를 마십니다.', lessonId: 11 },
  { id: 'v28', category: '형용사', jp: 'おいしい', speak: 'おいしい', read: '오이시이', mean: '맛있다', pos: 'い형용사', ex: 'この パンは おいしいです。', exMean: '이 빵은 맛있습니다.', lessonId: 31 }
];

window.NJ_VOCAB_DATA = VOCAB_DATA;


const CONVO_DATA = [
  {
    title: '첫 만남 자기소개',
    situation: '처음 만난 사람과 인사하고 국적·이름을 주고받는 상황',
    keyWords: ['はじめまして (처음 뵙겠습니다)', 'かんこくじん (한국인)', 'よろしくおねがいします (잘 부탁합니다)'],
    lines: [
      { spk: 'A', jp: 'はじめまして。わたしは ユンです。', read: '하지메마시테. 와타시와 윤데스.', mean: '처음 뵙겠습니다. 저는 윤입니다.' },
      { spk: 'B', jp: 'はじめまして。ケンです。かんこくじんですか。', read: '하지메마시테. 켄데스. 칸코쿠진데스카.', mean: '처음 뵙겠습니다. 켄입니다. 한국인입니까?' },
      { spk: 'A', jp: 'はい、かんこくじんです。よろしくおねがいします。', read: '하이, 칸코쿠진데스. 요로시쿠 오네가이시마스.', mean: '네, 한국인입니다. 잘 부탁합니다.' }
    ]
  },
  {
    title: '일상 대화와 요청',
    situation: '날씨 이야기를 나눈 뒤 함께 음료를 마시자고 제안하는 상황',
    keyWords: ['てんき (날씨)', 'のみませんか (마시지 않을래요?)', 'いきましょう (갑시다)'],
    lines: [
      { spk: 'A', jp: 'きょうは いい てんきですね。', read: '쿄-와 이이 텡키데스네.', mean: '오늘은 좋은 날씨네요.' },
      { spk: 'B', jp: 'そうですね。コーヒーを のみませんか。', read: '소-데스네. 코-히-오 노미마셍카.', mean: '그렇네요. 커피 마시지 않을래요?' },
      { spk: 'A', jp: 'いいですね。いきましょう。', read: '이-데스네. 이키마쇼-.', mean: '좋네요. 가죠.' }
    ]
  }
];

const ACHIEVEMENTS = [
  { id: 'a1', icon: 'sprout', title: '첫걸음', desc: '첫 레슨 완료', check: s => s.completedLessons.length >= 1 },
  { id: 'a2', icon: 'type', title: '문자 완주', desc: '1단원 레슨 완료', check: s => LESSONS.filter(l => l.stageId === 1).every(l => s.completedLessons.includes(l.id)) },
  { id: 'a3', icon: 'cards', title: '어휘 수집가', desc: '단어 30개 이상 학습', check: s => Object.keys(s.items).filter(k => k.startsWith('word:')).length >= 30 },
  { id: 'a7', icon: 'type', title: '글자 숙달', desc: '글자 46개를 간격을 두고 3번 이상 맞히기', check: s => Object.entries(s.items).filter(([k, r]) => k.startsWith('char:') && r.lv >= 3).length >= 46 },
  { id: 'a8', icon: 'cap', title: '동사 활용 완주', desc: '5·6단원 활용 연습 모두 완료', check: s => LESSONS.filter(l => l.type === 'drill' && l.week <= 36).every(l => s.completedLessons.includes(l.id)) },
  { id: 'a4', icon: 'flame', title: '꾸준함의 시작', desc: '3일 연속 학습', check: s => s.streak >= 3 || s.maxStreak >= 3 },
  { id: 'a5', icon: 'bolt', title: '경험치 성장', desc: '누적 150 XP 달성', check: s => s.xp >= 150 },
  { id: 'a6', icon: 'cap', title: '여정 개척자', desc: '레슨 10개 이상 완료', check: s => s.completedLessons.length >= 10 }
];

// =========================================================================
// 2. 상태 관리 및 기존 localStorage 데이터 호환 마이그레이션
// =========================================================================
const STORAGE_KEY = 'nihongo_journey_v3_state';
const LEGACY_KEYS = ['nihongo_journey_v2_state', 'nihongo_journey_state_v1'];
const SRS_INTERVALS = [1, 3, 7, 14];

const VK_HIRAGANA = [
  'あ','い','う','え','お','か','き','く','け','こ',
  'さ','し','す','せ','そ','た','ち','つ','て','と',
  'な','に','ぬ','ね','の','は','ひ','ふ','へ','ほ',
  'ま','み','む','め','も','や','ゆ','よ','ら','り',
  'る','れ','ろ','わ','を','ん'
];

const VK_KATAKANA = [
  'ア','イ','ウ','エ','オ','カ','キ','ク','ケ','コ',
  'サ','シ','ス','セ','ソ','タ','チ','ツ','テ','ト',
  'ナ','ニ','ヌ','ネ','ノ','ハ','ヒ','フ','ヘ','ホ',
  'マ','ミ','ム','メ','モ','ヤ','ユ','ヨ','ラ','リ',
  'ル','レ','ロ','ワ','ヲ','ン'
];

const VK_DAKUTEN = {
  'か':'が','き':'ぎ','く':'ぐ','け':'げ','こ':'ご',
  'さ':'ざ','し':'じ','す':'ず','せ':'ぜ','そ':'ぞ',
  'た':'だ','ち':'ぢ','つ':'づ','て':'で','と':'ど',
  'は':'ば','ひ':'び','ふ':'ぶ','へ':'べ','ほ':'ぼ',
  'カ':'ガ','キ':'ギ','ク':'グ','ケ':'ゲ','コ':'ゴ',
  'サ':'ザ','シ':'ジ','ス':'ズ','セ':'ゼ','ソ':'ゾ',
  'タ':'ダ','チ':'ヂ','ツ':'ヅ','テ':'デ','ト':'ド',
  'ハ':'バ','ヒ':'ビ','フ':'ブ','ヘ':'ベ','ホ':'ボ'
};

const VK_HANDAKUTEN = {
  'は':'ぱ','ひ':'ぴ','ふ':'ぷ','へ':'ぺ','ほ':'ぽ',
  'ハ':'パ','ヒ':'ピ','フ':'プ','ヘ':'ペ','ホ':'ポ'
};

function getTodayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function addDaysStr(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function defaultState() {
  return {
    xp: 0,
    streak: 0,
    maxStreak: 0,
    lastStudyDate: null,
    studyDates: [],
    completedLessons: [],
    dailyGoalBonusClaimed: false,
    favorites: [],
    vocabSrs: {},
    mistakes: [],
    skillStats: {
      kana: { right: 0, total: 0 },
      vocab: { right: 0, total: 0 },
      grammar: { right: 0, total: 0 },
      speaking: { right: 0, total: 0 },
      reading: { right: 0, total: 0 }
    },
    totalAnswered: 0,
    totalCorrect: 0,
    dailyCompleted: 0,
    dailyLessons: [],
    solved: [],
    curriculum: 6,
    items: {},
    grammarBest: {},
    studySec: 0,
    dailyDate: getTodayStr()
  };
}

let state = loadState();
let selectedVocabCategory = '전체';
let selectedVocabFilter = 'all';
let previewedLessonId = null;
let openStages = null;
let vkScriptMode = 'hira';

function migrateLegacyIfNeeded(base) {
  for (const k of LEGACY_KEYS) {
    const raw = localStorage.getItem(k);
    if (!raw) continue;
    try {
      const old = JSON.parse(raw);
      const migrated = {
        ...base,
        xp: Number(old.xp) || 0,
        streak: Number(old.streak) || 0,
        maxStreak: Number(old.maxStreak) || Number(old.streak) || 0,
        lastStudyDate: old.lastStudyDate || null,
        studyDates: Array.isArray(old.studyDates) ? old.studyDates : [],
        completedLessons: Array.isArray(old.completedLessons)
          ? old.completedLessons.map(x => Number(x)).filter(n => !Number.isNaN(n))
          : [],
        favorites: Array.isArray(old.favorites) ? old.favorites : [],
        vocabSrs: old.vocabSrs && typeof old.vocabSrs === 'object' ? old.vocabSrs : {},
        mistakes: Array.isArray(old.mistakes) ? old.mistakes : [],
        totalAnswered: Number(old.totalAnswered) || 0,
        totalCorrect: Number(old.totalCorrect) || 0,
        dailyCompleted: Number(old.dailyCompleted) || 0,
        dailyDate: old.dailyDate || getTodayStr(),
        dailyGoalBonusClaimed: Boolean(old.dailyGoalBonusClaimed)
      };
      if (Array.isArray(old.learnedVocab)) {
        old.learnedVocab.forEach(vid => {
          if (!migrated.vocabSrs[vid]) {
            migrated.vocabSrs[vid] = { stageIdx: 0, nextReview: addDaysStr(1), reviews: 1 };
          }
        });
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    } catch {
      // 이전 키 파싱 실패 시 무시
    }
  }
  return null;
}

function loadState() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    let parsed;
    if (!raw) {
      const legacy = migrateLegacyIfNeeded(defaultState());
      parsed = legacy ? { ...defaultState(), ...migrateCurriculum({ ...legacy, curriculum: 1 }) } : defaultState();
    } else {
      const saved = JSON.parse(raw);
      // 커리큘럼 변경 전 기록은 따로 보관
      if (saved.curriculum !== 6) localStorage.setItem('nihongo_journey_backup_old', raw);
      parsed = { ...defaultState(), ...migrateCurriculum(saved) };
    }
    parsed.skillStats = { ...defaultState().skillStats, ...(parsed.skillStats || {}) };
    parsed.favorites = Array.isArray(parsed.favorites) ? parsed.favorites : [];
    if (parsed.dailyDate !== getTodayStr()) {
      parsed.dailyDate = getTodayStr();
      parsed.dailyCompleted = 0;
      parsed.dailyLessons = [];
      parsed.dailyGoalBonusClaimed = false;
    }
    // 어제도 오늘도 학습하지 않았으면 연속 기록 종료
    if (parsed.lastStudyDate !== getTodayStr() && parsed.lastStudyDate !== addDaysStr(-1)) parsed.streak = 0;
    return parsed;
  } catch {
    return defaultState();
  }
}

function saveState(highlightCls = '') {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  updateHeader(highlightCls);
}

function getLevelInfo(xp) {
  let lv = 1;
  let needed = 100;
  let rem = Math.max(0, Number(xp) || 0);
  while (rem >= needed) {
    rem -= needed;
    lv++;
    needed = 100 + (lv - 1) * 40;
  }
  return {
    lv,
    current: rem,
    needed,
    remainingToNext: needed - rem,
    pct: Math.min(100, Math.round((rem / needed) * 100))
  };
}

function markStudiedToday() {
  const today = getTodayStr();
  if (!state.studyDates.includes(today)) state.studyDates.push(today);
  if (state.lastStudyDate === today) return false;

  const yesterday = addDaysStr(-1);
  state.streak = state.lastStudyDate === yesterday ? state.streak + 1 : 1;
  if (state.streak > state.maxStreak) state.maxStreak = state.streak;
  state.lastStudyDate = today;
  return true;
}

// 복습 일정은 새 단어이거나 복습일이 된 경우에만 다음 단계로 이동
function advanceSrs(vid) {
  const prev = state.vocabSrs[vid];
  if (prev && prev.nextReview > getTodayStr()) return 0;
  const nextIdx = prev && prev.reviews ? Math.min(SRS_INTERVALS.length - 1, prev.stageIdx + 1) : 0;
  const days = SRS_INTERVALS[nextIdx];
  state.vocabSrs[vid] = { stageIdx: nextIdx, nextReview: addDaysStr(days), reviews: (prev ? prev.reviews : 0) + 1 };
  return days;
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function questionKey(q) {
  return `${q.prompt}|${Array.isArray(q.answer) ? q.answer.join('') : q.answer}`;
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.display = 'block';
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => { t.style.display = 'none'; }, 2200);
}

function speakJP(text) {
  if (!('speechSynthesis' in window)) {
    showToast('이 브라우저는 음성 재생을 지원하지 않습니다.');
    return;
  }
  window.speechSynthesis.cancel();
  const volume = window.NJVolume ? window.NJVolume.get('voice') : 1;
  if (!volume) { showToast('발음 소리가 0이에요. 위의 스피커 버튼에서 키워 주세요.'); return; }
  const utter = new SpeechSynthesisUtterance(text);
  utter.volume = volume;
  utter.lang = 'ja-JP';
  utter.rate = 0.88;
  window.speechSynthesis.speak(utter);
}

const ICON = {
  home: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg>',
  cards: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
  book: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg>',
  user: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  flame: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 1 3 2 3 1-2 1-5 1-8z"/></svg>',
  bolt: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  sound: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  star: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/></svg>',
  check: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
  lock: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  play: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7z"/></svg>',
  repeat: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>',
  chat: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  sprout: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-9M12 13C12 8 9 6 4 6c0 5 3 7 8 7zM12 11c0-5 3-7 8-7 0 5-3 7-8 7z"/></svg>',
  type: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7V4h16v3M12 4v16M8 20h8"/></svg>',
  cap: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 3 9 3 12 0v-5M22 9v6"/></svg>',
  close: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
};

function getTypeIconSvg(typeLabel) {
  if (typeLabel.includes('글자') || typeLabel.includes('발음')) {
    return `<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7V4h16v3"/><path d="M12 4v16"/><path d="M8 20h8"/></svg>`;
  }
  if (typeLabel.includes('단어') || typeLabel.includes('한자')) {
    return `<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;
  }
  if (typeLabel.includes('문법') || typeLabel.includes('활용')) {
    return `<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
  }
  if (typeLabel.includes('문장') || typeLabel.includes('읽기')) {
    return `<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
  }
  if (typeLabel.includes('듣기')) {
    return `<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>`;
  }
  if (typeLabel.includes('평가')) {
    return `<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`;
  }
  return `<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`;
}

// =========================================================================
// 3. 화면 렌더링
// =========================================================================
function pulsePill(el) {
  if (!el) return;
  el.classList.remove('pulse');
  void el.offsetWidth;
  el.classList.add('pulse');
}

// 켜 둔 채 날짜가 바뀌면 새로 열어 불꽃과 오늘의 목표를 다시 그린다
const openedDay = getTodayStr();
function checkNewDay() {
  if (getTodayStr() === openedDay || document.getElementById('lessonModal').classList.contains('open')) return;
  location.reload();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkNewDay(); });
setInterval(checkNewDay, 30000);

function streakFlame() {
  const lit = state.lastStudyDate === getTodayStr();
  return `<svg class="streak-flame ${lit ? 'lit' : ''}" viewBox="0 0 120 150" aria-hidden="true">
    <path class="outer" d="M60 6 C66 34 108 52 108 96 C108 124 87 144 60 144 C33 144 12 124 12 96 C12 76 22 62 32 52 C33 66 40 72 46 74 C40 46 52 22 60 6 Z"/>
    <path class="inner" d="M62 62 C68 82 88 90 88 112 C88 128 76 138 60 138 C44 138 32 128 32 112 C32 99 40 90 46 84 C48 94 52 97 56 98 C52 84 56 72 62 62 Z"/>
  </svg>`;
}

function updateHeader(highlightCls = '') {
  const lv = getLevelInfo(state.xp);
  const doneToday = Math.min(3, state.dailyCompleted);

  const streakEl = document.getElementById('topStreak');
  const xpEl = document.getElementById('topXP');
  const lvEl = document.getElementById('topLv');

  const litToday = state.lastStudyDate === getTodayStr();
  streakEl.innerHTML = `${streakFlame()}<b>${state.streak}일</b>`;
  streakEl.classList.toggle('lit', litToday);
  streakEl.setAttribute('aria-label', `연속 학습 ${state.streak}일, 오늘은 ${litToday ? '학습했어요' : '아직 안 했어요'}`);
  xpEl.innerHTML = `<span class="lv-track"><i style="width:${Math.min(100, (lv.current / lv.needed) * 100)}%"></i></span><span class="lv-num">${lv.current}/${lv.needed}</span>`;
  xpEl.setAttribute('aria-label', `다음 레벨까지 ${lv.remainingToNext} XP`);
  lvEl.textContent = `Lv. ${lv.lv}`;

  if (highlightCls === 'streak') pulsePill(streakEl);
  if (highlightCls === 'xp') pulsePill(xpEl);
  if (highlightCls === 'lv') pulsePill(lvEl);

  document.getElementById('dailyGoalText').textContent = `오늘 완료 ${doneToday} / 3 레슨`;
  document.getElementById('dailyGoalBadge').hidden = state.dailyCompleted < 3;
  document.getElementById('dailyProgressFill').style.width = `${Math.min(100, (state.dailyCompleted / 3) * 100)}%`;
  updateGoalBar();

}

// 오늘의 목표 카드가 화면 위로 사라지면 작은 막대로 따라온다
function updateGoalBar() {
  const bar = document.getElementById('goalBar');
  const card = document.querySelector('.dashboard-hero');
  if (!bar || !card) return;
  const top = Math.max(0, document.querySelector('.topbar').getBoundingClientRect().bottom);
  const show = document.getElementById('view-journey').classList.contains('active') && card.getBoundingClientRect().bottom < top + 8;
  bar.style.top = `${top}px`;
  bar.classList.toggle('show', show);
  if (!show) return;
  const done = Math.min(3, state.dailyCompleted);
  const due = dueCount();
  bar.innerHTML = `<button type="button" onclick="window.scrollTo({ top: 0, behavior: 'smooth' })">
    <span class="nowrap-unit">${done >= 3 ? '✓ 목표 달성' : `오늘 ${done}/3`}</span>
    <span class="progress-bar"><span class="progress-fill yellow" style="display:block; width:${done / 3 * 100}%;"></span></span>
    ${due ? `<span class="goal-due">복습 ${due}</span>` : ''}
  </button>`;
}
let goalFrame = 0;
window.addEventListener('scroll', () => {
  if (goalFrame) return;
  goalFrame = requestAnimationFrame(() => { goalFrame = 0; updateGoalBar(); });
}, { passive: true });

function switchView(name, btn) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(`view-${name}`).classList.add('active');
  previewedLessonId = null;
  renderLessonPreviewCard();
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  if (name === 'journey') renderJourney();
  if (name === 'vocab') window.NJMountVocabHub?.();
  if (name === 'tools') {
    renderGrammar();
    renderConvo();
  }
  if (name === 'profile') {
    renderAchievements();
    renderStats();
  }
  if (window.MascotController) window.MascotController.refreshSlots();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  updateGoalBar();
}

function switchToolTab(tab, btn) {
  document.querySelectorAll('#view-tools .tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.getElementById('toolGrammarPane').style.display = tab === 'grammar' ? 'block' : 'none';
  document.getElementById('toolConvoPane').style.display = tab === 'convo' ? 'block' : 'none';
  document.getElementById('toolWritePane').style.display = tab === 'write' ? 'block' : 'none';
  if (tab === 'write') renderWritePane();
}

function getNextLessonId() {
  for (const l of LESSONS) {
    if (!state.completedLessons.includes(l.id)) return l.id;
  }
  return LESSONS[0].id;
}

function isLessonUnlocked(lessonId) {
  const idx = LESSONS.findIndex(l => l.id === lessonId);
  if (idx <= 0 || state.completedLessons.includes(lessonId)) return true;
  return state.completedLessons.includes(LESSONS[idx - 1].id);
}

function previewLessonNode(lessonId) {
  previewedLessonId = previewedLessonId === lessonId ? null : lessonId;
  renderLessonPreviewCard();
}

function renderLessonPreviewCard() {
  const card = document.getElementById('lessonPreviewCard');
  if (!card) return;
  if (!previewedLessonId) {
    card.style.display = 'none';
    card.innerHTML = '';
    return;
  }
  const lesson = LESSONS.find(l => l.id === previewedLessonId);
  const stage = STAGES.find(s => s.id === lesson.stageId);
  const unlocked = isLessonUnlocked(lesson.id);
  const completed = state.completedLessons.includes(lesson.id);

  card.style.display = 'block';
  card.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
      <span class="status-tag active nowrap-unit">${getTypeIconSvg(lesson.typeLabel)}<span>${lesson.typeLabel}</span></span>
      <button class="btn btn-outline btn-sm" onclick="previewLessonNode(${lesson.id})">닫기</button>
    </div>
    <h3 style="margin:0 0 4px; font-size:1.0625rem; font-weight:900;">LESSON ${lesson.code} · ${lesson.title}</h3>
    <div style="font-size:0.875rem; font-weight:800; margin-bottom:10px;">
      약 ${lesson.minutes}분
    </div>
    ${unlocked
      ? `<button class="btn ${completed ? 'btn-gold' : 'btn-primary'} btn-block" onclick="openLesson(${lesson.id})">${completed ? '레슨 복습하기 →' : '이 레슨 시작하기 →'}</button>`
      : `<div style="font-size:0.875rem; font-weight:800; color:var(--text-muted);">이전 레슨을 먼저 끝내 주세요.</div>`
    }
  `;
}

// 첫 화면: 이번 레슨에서 배울 것
function todayPreview(l) {
  const names = l.cards ? l.cards.map(c => c[0]) : l.type === 'learn' ? l.items.map(i => i.jp) : [];
  return names.length ? `<div class="today-chips">${names.map(n => `<span class="intro-chip jp${n.length > 8 ? ' wide' : ''}">${n}</span>`).join('')}</div>` : '';
}

// 단어장에서 레슨 기록도 정답률에 넣을 수 있게
window.NJLessonRecord = key => state.items[key];
const dueCount = () => learnedItems().filter(it => isDueItem(it.key)).length;

function renderJourney() {
  const nextId = getNextLessonId();
  const nextLesson = LESSONS.find(l => l.id === nextId) || LESSONS[0];
  const nextStage = STAGES.find(s => s.id === nextLesson.stageId) || STAGES[0];

  document.getElementById('nextLessonHeroCard').innerHTML = `
    <div class="next-label">${nextStage.badge}</div>
    <h1 class="next-title">LESSON ${nextLesson.code} · ${nextLesson.title}</h1>
    <p class="summary-sub">${nextLesson.typeLabel} · 약 ${nextLesson.minutes}분</p>
    ${todayPreview(nextLesson)}
    <button class="btn btn-primary btn-block next-btn" onclick="openLesson(${nextLesson.id})">${state.completedLessons.length ? '이어서 학습하기' : '학습 시작하기'}</button>
  `;
  const dueItems = dueCount();
  document.getElementById('reviewNotice').innerHTML =
    (learnedItems().length ? `<button class="review-link ${dueItems ? '' : 'clear'}" onclick="startSmartReview()">${ICON.repeat}<span>${dueItems ? `오늘의 복습 ${dueItems}개 남음` : '복습 더 하기'}</span></button>` : '') +
    (state.mistakes.length ? `<button class="review-link" onclick="startMistakeReview()">${ICON.repeat}<span>틀린 문제 ${state.mistakes.length}개 다시 풀기</span></button>` : '');

  renderLessonPreviewCard();

  const OFFSETS = [0, 46, 0, -46];
  if (!openStages) openStages = new Set([nextStage.id]);
  document.getElementById('journeyContent').innerHTML = STAGES.map(stage => {
    const lessons = LESSONS.filter(l => l.stageId === stage.id);
    const doneCount = lessons.filter(l => state.completedLessons.includes(l.id)).length;
    return `
      <button class="stage-header" aria-expanded="${openStages.has(stage.id)}" onclick="toggleStage(${stage.id})">
        <div class="stage-row"><span class="stage-badge">${stage.badge}</span><span class="stage-count">${doneCount}/${lessons.length} ${openStages.has(stage.id) ? '▲' : '▼'}</span></div>
        <div class="stage-title">${stage.title}</div>
        <div class="progress-bar"><div class="progress-fill blue" style="width:${(doneCount / lessons.length) * 100}%;"></div></div>
      </button>
      <div class="lesson-path">
        ${(openStages.has(stage.id) ? lessons : []).map((l, idx) => {
          const unlocked = isLessonUnlocked(l.id);
          const completed = state.completedLessons.includes(l.id);
          const isCurrent = unlocked && !completed && l.id === nextId;
          const cls = completed ? 'completed' : (isCurrent ? 'current' : (unlocked ? 'available' : 'locked'));
          const icon = completed ? ICON.check : (!unlocked ? ICON.lock : (l.isUnitTest ? ICON.cap : getTypeIconSvg(l.typeLabel)));
          const due = completed && l.items.some(it => isDueItem(it.key));
          const stateText = due ? '복습 필요' : completed ? '완료' : (isCurrent ? '현재 학습' : (unlocked ? '학습 가능' : '잠김'));
          return `
            <button class="path-node ${cls}" id="lesson-node-${l.id}" style="--x:${OFFSETS[idx % 4]}px" onclick="previewLessonNode(${l.id})" aria-label="레슨 ${l.code} ${l.title}, ${stateText}">
              <span class="node-circle">${icon}</span>
              <span class="node-label">${l.code} · ${l.title}</span>${due ? '<span class="status-tag test">복습 필요</span>' : ''}
            </button>`;
        }).join('')}
      </div>
    `;
  }).join('');
}

function toggleStage(id) {
  openStages.has(id) ? openStages.delete(id) : openStages.add(id);
  renderJourney();
}

function openReview() {
  switchView('vocab', document.querySelectorAll('.nav-btn')[1]);
  window.NJOpenWrongTab?.();
}

function switchVocabTab(tab, btn) {
  document.querySelectorAll('#view-vocab .tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.getElementById('vocabAllPane').style.display = tab === 'all' ? 'block' : 'none';
  document.getElementById('vocabMistakesPane').style.display = tab === 'mistakes' ? 'block' : 'none';
  if (tab === 'mistakes') renderMistakes();
}

function toggleFavoriteVocab(id) {
  const idx = state.favorites.indexOf(id);
  if (idx >= 0) {
    state.favorites.splice(idx, 1);
    showToast('즐겨찾기에서 해제했습니다.');
  } else {
    state.favorites.push(id);
    showToast('즐겨찾기에 추가했습니다.');
  }
  saveState();
  renderVocab();
}

function selectVocabFilter(flt) {
  selectedVocabFilter = flt;
  renderVocab();
}

function renderVocab() {
  if (document.getElementById('vocab-hub-root')) return;

  const dueCount = Object.values(state.vocabSrs).filter(v => v.nextReview <= getTodayStr()).length;
  const dueSummary = document.getElementById('dueVocabSummary');
  if (dueSummary) {
    dueSummary.textContent = `복습 대상 ${dueCount}개 · 즐겨찾기 ${state.favorites.length}개`;
  }

  document.getElementById('vocabCategoryChips').innerHTML = VOCAB_CATEGORIES.map(cat => `
    <button class="filter-chip ${selectedVocabCategory === cat ? 'active' : ''}" onclick="selectVocabCat('${cat}')">${cat}</button>
  `).join('');

  const filters = [
    ['all', '전체'],
    ['fav', '즐겨찾기'],
    ['done', '학습 완료'],
    ['due', '복습 필요']
  ];
  document.getElementById('vocabFilterChips').innerHTML = filters.map(([key, label]) => `
    <button class="filter-chip ${selectedVocabFilter === key ? 'active' : ''}" onclick="selectVocabFilter('${key}')">${label}</button>
  `).join('');

  const q = (document.getElementById('vocabSearch').value || '').trim().toLowerCase();
  const filtered = VOCAB_DATA.filter(v => {
    const srs = state.vocabSrs[v.id];
    const isFav = state.favorites.includes(v.id);
    const isDue = !srs || srs.nextReview <= getTodayStr();
    const catOk = selectedVocabCategory === '전체' || v.category === selectedVocabCategory;
    const fltOk =
      selectedVocabFilter === 'all' ||
      (selectedVocabFilter === 'fav' && isFav) ||
      (selectedVocabFilter === 'done' && Boolean(srs)) ||
      (selectedVocabFilter === 'due' && isDue);
    const qOk = !q || v.jp.toLowerCase().includes(q) || v.read.toLowerCase().includes(q) || v.mean.toLowerCase().includes(q) || v.ex.toLowerCase().includes(q) || v.exMean.toLowerCase().includes(q);
    return catOk && fltOk && qOk;
  });

  if (filtered.length === 0) {
    document.getElementById('vocabList').innerHTML = `
      <div class="card" style="text-align:center; padding:24px 16px;">
        <div style="font-weight:900; margin-bottom:6px;">조건에 맞는 단어가 없습니다.</div>
        <div style="font-size:0.875rem; color:var(--text-muted); margin-bottom:12px;">검색어나 주제·상태 필터를 초기화해 다시 확인해 보세요.</div>
        <button class="btn btn-outline btn-sm" onclick="selectedVocabCategory='전체'; selectedVocabFilter='all'; document.getElementById('vocabSearch').value=''; renderVocab();">필터 초기화</button>
      </div>
    `;
    return;
  }

  document.getElementById('vocabList').innerHTML = filtered.map(v => {
    const srs = state.vocabSrs[v.id];
    const isFav = state.favorites.includes(v.id);
    const masteryLv = srs ? Math.min(4, (srs.reviews || 1)) : 0;
    const statusText = srs
      ? `학습 상태: 완료 (숙련도 Lv.${masteryLv} · 다음 복습 ${srs.nextReview})`
      : '학습 상태: 미완료 · 복습 체크 시 예약';
    return `
      <div class="vocab-item">
        <div class="vocab-head">
          <div style="min-width:0;">
            <div class="vocab-word jp">${v.jp}</div>
            <div class="vocab-read">${v.read} · <span style="color:var(--text-muted);">${v.category} · ${v.pos}</span></div>
            <div class="vocab-mean">${v.mean}</div>
            <div class="example-box" style="margin-top:8px;">
              <div style="min-width:0;">
                <div class="jp" style="font-size:1.0625rem; font-weight:800;">${v.ex}</div>
                <div style="font-size:0.875rem; color:var(--text-muted); margin-top:2px;">${v.exMean}</div>
              </div>
              <button class="audio-btn" onclick="speakJP('${v.ex}')" aria-label="예문 듣기">${ICON.sound}</button>
            </div>
          </div>
          <div class="vocab-actions">
            <button class="audio-btn" onclick="speakJP('${v.speak}')" aria-label="발음 듣기">${ICON.sound}</button>
            <button class="btn ${isFav ? 'btn-secondary' : 'btn-outline'} btn-sm" aria-label="즐겨찾기" aria-pressed="${isFav}" onclick="toggleFavoriteVocab('${v.id}')">${ICON.star}</button>
            <button class="btn ${srs ? 'btn-gold' : 'btn-outline'} btn-sm" onclick="reviewVocabItem('${v.id}')">
              ${srs ? '✓ 완료' : '복습 체크'}
            </button>
          </div>
        </div>
        <div class="vocab-srs">${statusText} · 관련 레슨 ${String(v.lessonId).padStart(2,'0')}</div>
      </div>
    `;
  }).join('');
}

function selectVocabCat(cat) {
  selectedVocabCategory = cat;
  renderVocab();
}

function reviewVocabItem(id) {
  const days = advanceSrs(id);
  if (!days) {
    showToast(`이미 예약됨 · 다음 복습 ${state.vocabSrs[id].nextReview}`);
    return;
  }
  state.xp += 3;
  markStudiedToday();
  saveState('xp');
  renderVocab();
  showToast(`${days}일 뒤 복습 예약 완료 · +3 XP`);
}

function startWeakVocabDrill() {
  const dueOrWeak = VOCAB_DATA.filter(v => {
    const srs = state.vocabSrs[v.id];
    return !srs || srs.nextReview <= getTodayStr() || (srs.reviews || 0) < 2;
  });
  const isDue = v => state.vocabSrs[v.id] && state.vocabSrs[v.id].nextReview <= getTodayStr();
  const candidates = shuffle(dueOrWeak.length ? dueOrWeak : VOCAB_DATA);
  const pool = [...candidates.filter(isDue), ...candidates.filter(v => !isDue(v))].slice(0, 6);
  const questions = pool.map(v => {
    const distractors = VOCAB_DATA
      .filter(x => x.id !== v.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(x => x.mean);
    const options = [v.mean, ...distractors].sort(() => Math.random() - 0.5);
    return {
      type: 'mcq',
      vocabId: v.id,
      prompt: `「${v.speak}」의 뜻으로 알맞은 것을 고르세요.`,
      target: v.jp,
      audio: v.speak,
      options,
      answer: v.mean,
      explain: `${v.jp}(${v.read})은 「${v.mean}」을 뜻합니다. 예문: ${v.ex} (${v.exMean})`
    };
  });

  session = {
    mode: 'weak_vocab',
    lesson: { id: 'weak_vocab', code: 'WV', title: '약한 단어 집중 복습', skill: 'vocab', isUnitTest: false },
    step: 0,
    questions,
    selected: null,
    builtWords: [],
    checked: false,
    correctCount: 0,
    comboCount: 0,
    reviewCount: pool.length, newCount: 0, startedAt: Date.now(), wrongKeys: new Set()
  };
  document.getElementById('lessonModal').classList.add('open');
  if (window.MascotController) {
    window.MascotController.refreshSlots();
    window.MascotController.onLessonStart();
  }
  renderStep();
}

function renderMistakes() {
  const list = document.getElementById('mistakeList');
  if (state.mistakes.length === 0) {
    list.innerHTML = `<div class="card" style="text-align:center; color:var(--text-muted);">복습할 오답이 없습니다.</div>`;
    return;
  }
  const sorted = [...state.mistakes].sort((a, b) => (b.wrongCount || 1) - (a.wrongCount || 1));
  list.innerHTML = sorted.map(m => `
    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <span class="q-type-badge">${(m.wrongCount || 1) >= 2 ? '반복 오답 · 집중 주의' : '오답 기록'}</span>
        <span class="nowrap-unit" style="font-size:0.8125rem; font-weight:900; color:var(--primary-dark);">오답 ${m.wrongCount || 1}회</span>
      </div>
      <div style="font-weight:900; margin:6px 0;">${m.prompt}</div>
      ${m.target ? `<div class="jp" style="font-size:1.25rem; font-weight:900; color:var(--secondary-dark); margin-bottom:4px;">${m.target}</div>` : ''}
      <div style="font-size:0.9375rem; font-weight:800; color:var(--text);">정답: ${Array.isArray(m.answer) ? m.answer.join(' ') : m.answer}</div>
      <div style="font-size:0.875rem; color:var(--text-muted); margin-top:3px;">${m.explain}</div>
    </div>
  `).join('');
}

// ---------- 문법 훈련: 주제별 문제 풀기 → 80점 이상이면 '정복' ----------
const GRAMMAR_PASS = 80;
const openGrammar = new Set();

function grammarTopics() {
  return CUR.LESSONS.filter(l => l.type === 'grammar').map(l => ({
    src: l.src, week: l.week, cards: l.cards,
    title: l.title.replace(/^\d+주 · /, ''),
    learned: state.completedLessons.includes(l.id),
    best: state.grammarBest[l.src]
  }));
}

// 설명 확인 문제 + 예문 뜻·고르기·배열 + 문장 만들기
function grammarPool(topic) {
  const others = grammarTopics().flatMap(t => t.cards).filter(c => !topic.cards.includes(c));
  const wrongOf = (i, right) => CUR.sample([...new Set([...topic.cards, ...CUR.sample(others, 8)].map(c => c[i]))].filter(v => v !== right), 3);
  const checks = topic.cards.map(grammarCheck);
  const extra = topic.cards.flatMap(c => {
    const [form, desc, ex, exKo] = c;
    const explain = `${ex} : ${exKo} (${form})`;
    const list = [
      { type: 'mcq', label: '예문 해석', prompt: '이 문장의 뜻은?', target: ex, audio: ex.replace(/ /g, ''), answer: exKo, options: [exKo, ...wrongOf(3, exKo)], explain },
      { type: 'mcq', label: '표현 고르기', prompt: `「${exKo}」에 맞는 일본어는?`, answer: ex, options: [ex, ...wrongOf(2, ex)], explain }
    ];
    const words = ex.split(' ');
    if (words.length >= 3) list.push({ type: 'build', label: '문장 배열', prompt: `「${exKo}」를 순서대로 만드세요.`, bank: words, answer: words, explain });
    return list;
  });
  const made = MAKE_SOURCES.has(topic.src) ? CUR.makeSentences(topic.src, 4) : [];
  return { checks, extra: shuffle([...extra, ...made]) };
}

function startGrammarDrill(src) {
  const topic = grammarTopics().find(t => t.src === src);
  const { checks, extra } = grammarPool(topic);
  const questions = shuffle([...checks, ...extra.slice(0, Math.max(5, 10 - checks.length))]);
  startSession('grammar', { id: 'grammar', code: '문법', title: topic.title, skill: 'grammar', src }, questions);
}

function startGrammarMix() {
  const topics = grammarTopics();
  const learned = topics.filter(t => t.learned);
  const from = learned.length ? learned : topics.slice(0, 3);
  const questions = shuffle(from.flatMap(t => { const p = grammarPool(t); return [...p.checks, ...p.extra.slice(0, 2)]; })).slice(0, 12);
  startSession('grammar', { id: 'grammar', code: '문법', title: '섞어 풀기', skill: 'grammar', src: null }, questions);
}

function toggleGrammar(src) {
  openGrammar.has(src) ? openGrammar.delete(src) : openGrammar.add(src);
  renderGrammar();
}

function renderGrammar() {
  const q = (document.getElementById('grammarSearch').value || '').trim().toLowerCase();
  const topics = grammarTopics();
  const won = topics.filter(t => t.best >= GRAMMAR_PASS).length;
  const list = topics.filter(t => !q || [t.title, ...t.cards.flat()].join(' ').toLowerCase().includes(q));
  const todo = topics.find(t => t.learned && !(t.best >= GRAMMAR_PASS));
  document.getElementById('grammarHead').innerHTML = `
    <div class="card gr-head">
      <div class="meta-row"><strong>정복한 문법 ${won} / ${topics.length}</strong><span>${GRAMMAR_PASS}점부터 정복</span></div>
      <div class="progress-bar"><div class="progress-fill yellow" style="width:${won / topics.length * 100}%;"></div></div>
      <div class="gr-actions">
        ${todo ? `<button type="button" class="btn btn-primary btn-sm" onclick="startGrammarDrill(${todo.src})">${todo.title} 도전</button>` : ''}
        <button type="button" class="btn btn-secondary btn-sm" onclick="startGrammarMix()">섞어 풀기</button>
      </div>
    </div>`;
  document.getElementById('grammarList').innerHTML = list.map(t => {
    const open = openGrammar.has(t.src);
    const status = t.best >= GRAMMAR_PASS ? `<span class="gr-status won">★ 정복 ${t.best}점</span>`
      : t.best !== undefined ? `<span class="gr-status">최고 ${t.best}점</span>`
      : `<span class="gr-status">${t.learned ? '도전 가능' : '아직 안 배움'}</span>`;
    return `
    <div class="card gr-topic ${t.best >= GRAMMAR_PASS ? 'won' : ''}">
      <div class="gr-top"><span class="grammar-tag">${t.week}주</span>${status}</div>
      <h3 class="gr-title">${t.title}</h3>
      <div class="link-pills">${t.cards.map(c => `<span class="link-pill jp">${c[0]}</span>`).join('')}</div>
      <div class="gr-actions">
        <button type="button" class="btn btn-primary btn-sm" onclick="startGrammarDrill(${t.src})">문제 풀기</button>
        <button type="button" class="btn btn-outline btn-sm" aria-expanded="${open}" onclick="toggleGrammar(${t.src})">${open ? '설명 접기' : '설명 보기'}</button>
      </div>
      ${open ? t.cards.map(c => `
        <div class="gr-card">
          <div class="gr-form jp">${c[0]}</div>
          <p class="gr-desc">${c[1]}</p>
          <button type="button" class="gr-ex" onclick="speakJP('${c[2].replace(/ /g, '')}')">
            <span><span class="jp gr-ex-jp">${c[2]}</span><span class="gr-ex-ko">${c[3]}</span></span>${ICON.sound}
          </button>
        </div>`).join('') : ''}
    </div>`;
  }).join('') || '<div class="card" style="text-align:center; color:var(--text-muted);">찾는 문법이 없습니다.</div>';
}

function renderConvo() {
  document.getElementById('convoList').innerHTML = CONVO_DATA.map(c => `
    <div class="card">
      <h3 style="margin:0 0 4px; font-size:1.125rem; font-weight:900;">${ICON.chat} ${c.title}</h3>
      <div style="font-size:0.875rem; color:var(--text-muted); margin-bottom:8px;"><strong>사용 상황:</strong> ${c.situation}</div>
      <div class="link-pills" style="margin-bottom:10px;">
        ${c.keyWords.map(w => `<span class="link-pill">주요 표현: ${w}</span>`).join('')}
      </div>
      ${c.lines.map(l => `
        <div class="talk ${l.spk === 'A' ? 'left' : 'right'}">
          <div style="min-width:0;">
            <div style="font-size:0.8125rem; font-weight:900; color:${l.spk === 'A' ? 'var(--primary-dark)' : 'var(--secondary-dark)'};">${l.spk}</div>
            <div class="jp" style="font-size:1.25rem; font-weight:800;">${l.jp}</div>
            <div style="font-size:0.875rem; color:var(--secondary-dark); font-weight:700;">읽기: ${l.read}</div>
            <div style="font-size:0.875rem; color:var(--text-muted);">해석: ${l.mean}</div>
          </div>
          <button class="audio-btn" onclick="speakJP('${l.jp}')" aria-label="대화 듣기">${ICON.sound}</button>
        </div>
      `).join('')}
    </div>
  `).join('');
}

function renderAchievements() {
  document.getElementById('streakBig').innerHTML = `${streakFlame()}<b>${state.streak}</b><span>일 연속</span>`;
  document.getElementById('streakMax').textContent = `최장 ${state.maxStreak}일`;

  const labels = ['일','월','화','수','목','금','토'];
  document.getElementById('weekRow').innerHTML = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const done = state.studyDates.includes(key);
    return `<div class="day-chip ${done ? 'done' : ''} ${i === 6 ? 'today' : ''}"><span>${i === 6 ? '오늘' : labels[d.getDay()]}</span><i>${done ? '✓' : ''}</i></div>`;
  }).join('');

  const unlockedCount = ACHIEVEMENTS.filter(a => a.check(state)).length;
  document.getElementById('badgeCount').textContent = `${unlockedCount} / ${ACHIEVEMENTS.length}`;
  document.getElementById('badgeGrid').innerHTML = [...ACHIEVEMENTS].sort((a, b) => b.check(state) - a.check(state)).map(a => {
    const unlocked = a.check(state);
    return `
      <div class="badge-row ${unlocked ? 'unlocked' : ''}">
        <div class="badge-icon">${ICON[a.icon]}</div>
        <div class="badge-text">
          <div class="badge-title">${a.title}</div>
          <div class="badge-desc">${a.desc}</div>
        </div>
        <span class="badge-state">${unlocked ? '달성' : '아직'}</span>
      </div>
    `;
  }).join('');
}

function calcSkillPct(key) {
  const s = state.skillStats[key];
  if (!s || s.total === 0) return 0;
  return Math.round((s.right / s.total) * 100);
}

function learnedCount(test) {
  return Object.keys(state.items).filter(k => CUR.ITEMS[k] && test(CUR.ITEMS[k])).length;
}

const MASTERY = [
  ['숙달', '직접 쓸 수 있어요', '#FFB800'],
  ['익숙함', '여러 번 맞혔어요', '#22B45A'],
  ['학습 중', '배우는 중', '#1C86F2'],
  ['복습 필요', '지금 다시 볼 것', '#EF3E3E'],
  ['신규', '아직 안 배움', '#E3E6EC']
];

function renderMastery() {
  const all = Object.keys(CUR.ITEMS);
  const count = {};
  all.forEach(k => { const st = itemStatus(k); count[st] = (count[st] || 0) + 1; });
  const learned = all.length - (count['신규'] || 0);
  const weak = Object.entries(state.items).filter(([k, r]) => CUR.ITEMS[k] && r.wrong).sort((a, b) => b[1].wrong - a[1].wrong).slice(0, 6);
  document.getElementById('masteryBox').innerHTML = `
    <p class="pf-lead"><b>${learned}</b> / ${all.length}</p>
    <div class="mastery-bar">${MASTERY.filter(([name]) => name !== '신규' && count[name]).map(([name, , color]) => `<i style="flex-grow:${count[name]}; background:${color};" title="${name}"></i>`).join('')}${count['신규'] ? `<i style="flex-grow:${count['신규']};"></i>` : ''}</div>
    <ul class="mastery-list">${MASTERY.map(([name, help, color]) => `<li><i style="background:${color}"></i><b>${name}</b><span>${help}</span><em>${count[name] || 0}</em></li>`).join('')}</ul>
    ${weak.length ? `<h3 class="pf-sub">자주 틀린 것</h3><div class="link-pills">${weak.map(([k, r]) => `<span class="link-pill jp">${CUR.ITEMS[k].jp} <small>${CUR.ITEMS[k].ko} · ${r.wrong}번</small></span>`).join('')}</div>` : ''}`;
}

function renderStats() {
  const lv = getLevelInfo(state.xp);
  const acc = state.totalAnswered === 0 ? 0 : Math.round((state.totalCorrect / state.totalAnswered) * 100);
  const minutes = Math.round(state.studySec / 60);
  document.getElementById('statsGrid').innerHTML = `
    <div><b>${state.completedLessons.length}</b><span>끝낸 레슨</span></div>
    <div><b>${state.totalAnswered ? `${acc}%` : '-'}</b><span>정답률</span></div>
    <div><b>${minutes >= 60 ? (minutes / 60).toFixed(1) : minutes}</b><span>공부한 ${minutes >= 60 ? '시간' : '분'}</span></div>
  `;
  const due = learnedCount(i => isDueItem(i.key));
  document.getElementById('learnedList').innerHTML = `
    <li><span>글자</span><b>${learnedCount(i => i.kind === 'char')}</b></li>
    <li><span>단어</span><b>${learnedCount(i => i.kind === 'word') + Object.keys(state.vocabSrs).length}</b></li>
    <li><span>문법 문장</span><b>${learnedCount(i => i.grammar)}</b></li>
  `;
  document.getElementById('todoBox').innerHTML = `
    ${due ? `<button type="button" class="btn btn-secondary btn-block" onclick="startSmartReview()">복습할 항목 ${due}개 시작</button>` : ''}
    ${state.mistakes.length ? `<button type="button" class="btn btn-outline btn-block" onclick="startMistakeReview()">틀린 문제 ${state.mistakes.length}개 다시 풀기</button>` : ''}
  `;

  const skills = [
    ['kana', '문자', ''],
    ['vocab', '어휘', 'blue'],
    ['grammar', '문법', ''],
    ['speaking', '회화·표현', 'blue'],
    ['reading', '독해·종합', 'yellow']
  ];
  document.getElementById('proficiencyBox').innerHTML = skills.map(([k, lbl, colorCls]) => {
    const total = state.skillStats[k]?.total || 0;
    const pct = calcSkillPct(k);
    return `
      <div class="skill-row ${total ? '' : 'empty'}">
        <span class="skill-name">${lbl}</span>
        <div class="progress-bar"><div class="progress-fill ${colorCls}" style="width:${pct}%;"></div></div>
        <span class="skill-pct">${total ? `${pct}%` : '-'}</span>
      </div>
    `;
  }).join('');

  renderMastery();
  renderAchievements();
  document.getElementById('statLvLabel').textContent = `Lv. ${lv.lv}`;
  document.getElementById('statXpLabel').textContent = `${lv.current} / ${lv.needed} XP`;
  document.getElementById('statXpFill').style.width = `${lv.pct}%`;
}

// =========================================================================
// 4. 레슨 · 피드백 · 결과 화면 · 내부 일본어 가상 키보드
// =========================================================================
let session = null;

// 듣기 문제 제외 설정
const LISTENING_EXCLUSION_KEY = 'nj_exclude_listening_questions';

function isListeningQuestion(q) {
  if (!q) return false;
  return (
    q.type === 'listen' ||
    q.listenOnly === true ||
    ['청해', '받아쓰기', '듣고 고르기', '듣고 해석'].includes(q.label)
  );
}

function filterListeningQuestions(questions) {
  const exclude = localStorage.getItem(LISTENING_EXCLUSION_KEY) === 'true';
  if (!exclude) return questions;
  return questions.filter(q => !isListeningQuestion(q));
}

// 하던 학습은 문제를 넘길 때마다 저장해 두고, 새로고침하거나 나가도 이어서 한다
const RESUME_KEY = 'nj_resume';
const RESUME_DAYS = 14;
const resumeId = (mode, lesson) => `${mode}:${lesson.src ?? lesson.id}`;

function loadResumes() {
  try {
    const all = JSON.parse(localStorage.getItem(RESUME_KEY)) || {};
    Object.keys(all).forEach(id => {
      const r = all[id];
      if (!r || r.v !== state.curriculum || !Array.isArray(r.questions) || Date.now() - r.savedAt > RESUME_DAYS * 864e5) delete all[id];
    });
    return all;
  } catch {
    return {};
  }
}

function writeResumes(all) {
  // 최근 것 세 개만 남긴다
  const keep = Object.entries(all).sort((a, b) => b[1].savedAt - a[1].savedAt).slice(0, 3);
  try { localStorage.setItem(RESUME_KEY, JSON.stringify(Object.fromEntries(keep))); } catch { /* 저장 공간이 없으면 넘어간다 */ }
}

function saveResume(step = session.step) {
  if (!session || session.mode === 'write' || step < 1) return;
  const all = loadResumes();
  const { mode, lesson } = session;
  all[resumeId(mode, lesson)] = {
    v: state.curriculum, savedAt: Date.now(), mode, step,
    lesson: mode === 'lesson' ? { id: lesson.id } : lesson,
    questions: session.questions,
    correctCount: session.correctCount, comboCount: session.comboCount,
    newCount: session.newCount, reviewCount: session.reviewCount, srsAdvanced: session.srsAdvanced,
    wrongKeys: [...session.wrongKeys],
    spentSec: session.startedAt ? Math.round((Date.now() - session.startedAt) / 1000) : 0
  };
  writeResumes(all);
}

function clearResume(id) {
  const all = loadResumes();
  delete all[id];
  writeResumes(all);
}

function resumeSession(id) {
  const r = loadResumes()[id];
  const lesson = r && (r.mode === 'lesson' ? LESSONS.find(l => l.id === r.lesson.id) : r.lesson);
  if (!lesson) { clearResume(id); renderResume(); return; }
  previewedLessonId = null;
  renderLessonPreviewCard();
  const questions = [
    ...r.questions.slice(0, r.step),
    ...filterListeningQuestions(r.questions.slice(r.step))
  ];
  session = {
    mode: r.mode, lesson, step: r.step, questions,
    selected: null, builtWords: [], checked: false,
    correctCount: r.correctCount, comboCount: r.comboCount,
    newCount: r.newCount, reviewCount: r.reviewCount, srsAdvanced: r.srsAdvanced,
    startedAt: Date.now() - (r.spentSec || 0) * 1000, wrongKeys: new Set(r.wrongKeys)
  };
  document.getElementById('lessonModal').classList.add('open');
  document.getElementById('lessonModal').scrollTop = 0;
  if (window.MascotController) {
    window.MascotController.refreshSlots();
    window.MascotController.onLessonStart();
  }
  renderStep();
}

function dropResume(id) {
  if (!confirm('하던 학습 기록을 지울까요? 이미 푼 문제의 복습 일정은 그대로 남아요.')) return;
  clearResume(id);
  renderResume();
}

function restartLesson() {
  clearResume(resumeId(session.mode, session.lesson));
  nextStep();
}

function renderResume() {
  const box = document.getElementById('resumeCard');
  if (!box) return;
  const [id, r] = Object.entries(loadResumes()).sort((a, b) => b[1].savedAt - a[1].savedAt)[0] || [];
  const lesson = r && (r.mode === 'lesson' ? LESSONS.find(l => l.id === r.lesson.id) : r.lesson);
  if (!lesson) { box.innerHTML = ''; return; }
  const total = r.questions.length;
  box.innerHTML = `
    <div class="card resume-card">
      <div class="resume-top">
        <div>
          <div class="resume-label">하던 학습</div>
          <div class="resume-title">${r.mode === 'lesson' ? `${lesson.code} · ` : ''}${lesson.title}</div>
        </div>
        <button type="button" class="resume-drop" onclick="dropResume('${id}')" aria-label="하던 학습 지우기">✕</button>
      </div>
      <div class="resume-progress">
        <div class="progress-bar"><div class="progress-fill blue" style="width:${Math.round((r.step / total) * 100)}%;"></div></div>
        <span class="nowrap-unit">${Math.min(r.step, total)} / ${total}</span>
      </div>
      <button type="button" class="btn btn-secondary btn-block" onclick="resumeSession('${id}')">이어서 하기</button>
    </div>`;
}

function startSession(mode, lesson, questions, step = 0) {
  previewedLessonId = null;
  renderLessonPreviewCard();
  questions = filterListeningQuestions(questions);
  session = {
    mode, lesson, step, questions,
    selected: null, builtWords: [], checked: false, correctCount: 0, comboCount: 0,
    startedAt: Date.now(), wrongKeys: new Set(),
    newCount: (lesson.items || []).filter(it => !state.items[it.key]).length,
    reviewCount: 0
  };
  const own = new Set((lesson.items || []).map(it => it.key));
  session.reviewCount = new Set(questions.flatMap(q => q.keys || [q.key]).filter(k => k && !own.has(k))).size;
  document.getElementById('lessonModal').classList.add('open');
  document.getElementById('lessonModal').scrollTop = 0;
  if (window.MascotController) {
    window.MascotController.refreshSlots();
    window.MascotController.onLessonStart();
  }
  renderStep();
}

function openLesson(lessonId) {
  if (!isLessonUnlocked(lessonId)) {
    showToast('이전 레슨을 먼저 완료해 주세요.');
    return;
  }
  const lesson = LESSONS.find(l => l.id === lessonId);
  startSession('lesson', lesson, buildLesson(lesson), -1);
}

function startMistakeReview() {
  if (state.mistakes.length === 0) {
    showToast('현재 복습할 오답이 없습니다.');
    return;
  }
  const prioritized = [...state.mistakes].sort((a, b) => (b.wrongCount || 1) - (a.wrongCount || 1));
  session = {
    mode: 'review',
    lesson: { id: 'review', code: 'RV', title: '오답 복습', skill: 'vocab', isUnitTest: false },
    step: 0,
    questions: prioritized,
    selected: null,
    builtWords: [],
    checked: false,
    correctCount: 0,
    comboCount: 0,
    reviewCount: prioritized.length, newCount: 0, startedAt: Date.now(), wrongKeys: new Set()
  };
  document.getElementById('lessonModal').classList.add('open');
  if (window.MascotController) {
    window.MascotController.refreshSlots();
    window.MascotController.onLessonStart();
  }
  renderStep();
}

function closeLesson() {
  document.getElementById('lessonModal').classList.remove('open');
  session = null;
  if (window.MascotController) {
    window.MascotController.refreshSlots();
    window.MascotController.onReturnIdle();
  }
  renderJourney();
  renderVocab();
  renderStats();
  renderResume();
  if (document.getElementById('view-tools').classList.contains('active')) renderGrammar();
}

function openNextLessonFromResult() {
  const nextId = getNextLessonId();
  closeLesson();
  openLesson(nextId);
}

function switchVkScript(mode) {
  vkScriptMode = mode;
  renderVirtualKeyboard();
}

function applyVkTransform(fnType) {
  const inp = document.getElementById('qInput');
  if (!inp || session.checked) return;
  const val = inp.value;
  if (!val && fnType !== 'sokuon') return;
  const lastChar = val.slice(-1);
  const head = val.slice(0, -1);

  if (fnType === 'dakuten' && VK_DAKUTEN[lastChar]) {
    inp.value = head + VK_DAKUTEN[lastChar];
  } else if (fnType === 'handakuten' && VK_HANDAKUTEN[lastChar]) {
    inp.value = head + VK_HANDAKUTEN[lastChar];
  } else if (fnType === 'sokuon') {
    inp.value = val + (vkScriptMode === 'kata' ? 'ッ' : 'っ');
  } else if (fnType === 'choon') {
    inp.value = val + 'ー';
  } else if (fnType === 'space') {
    inp.value = val + ' ';
  } else if (fnType === 'backspace') {
    inp.value = head;
  } else if (fnType === 'clear') {
    inp.value = '';
  }
  session.selected = inp.value.trim();
}

function appendVkChar(ch) {
  const inp = document.getElementById('qInput');
  if (!inp || session.checked) return;
  inp.value = inp.value + ch;
  session.selected = inp.value.trim();
}

// 오십음도 모양 그대로: 세로줄은 아·이·우·에·오, 빈자리는 비워 둔다
const VK_ROWS = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や_ゆ_よ', 'らりるれろ', 'わ_を_ん'];
const toKata = text => [...text].map(c => (c === '_' ? c : String.fromCharCode(c.charCodeAt(0) + 0x60))).join('');

function renderVirtualKeyboard() {
  const box = document.getElementById('jpVirtualKeyboard');
  if (!box) return;
  const kata = vkScriptMode === 'kata';
  const rows = kata ? VK_ROWS.map(toKata) : VK_ROWS;
  const small = [...(kata ? 'ッャュョ' : 'っゃゅょ')];
  const key = (label, action, cls = '', aria = '') =>
    `<button type="button" class="jp-vk-key ${cls}" ${aria ? `aria-label="${aria}"` : ''} onclick="${action}">${label}</button>`;
  box.innerHTML = `
    <div class="jp-vk-box">
      <div class="jp-vk-tabs">
        <button type="button" class="${kata ? '' : 'on'}" onclick="switchVkScript('hira')">ひら <small>히라가나</small></button>
        <button type="button" class="${kata ? 'on' : ''}" onclick="switchVkScript('kata')">カタ <small>가타카나</small></button>
      </div>
      <div class="jp-vk-grid jp-vk-head" aria-hidden="true"><span>아</span><span>이</span><span>우</span><span>에</span><span>오</span></div>
      ${rows.map(row => `<div class="jp-vk-grid jp-vk-row">${[...row].map(k => (k === '_' ? '<span></span>' : key(k, `appendVkChar('${k}')`, 'jp'))).join('')}</div>`).join('')}
      <div class="jp-vk-mods">
        ${key('<b class="jp">゛</b><small>탁음</small>', "applyVkTransform('dakuten')", 'mod')}
        ${key('<b class="jp">゜</b><small>반탁음</small>', "applyVkTransform('handakuten')", 'mod')}
        ${small.map((c, i) => key(`<b class="jp">${c}</b><small>작게</small>`, i ? `appendVkChar('${c}')` : "applyVkTransform('sokuon')", 'mod')).join('')}
      </div>
      <div class="jp-vk-bottom">
        ${key('<b class="jp">ー</b>', "applyVkTransform('choon')", 'mod', '장음')}
        ${key('띄어쓰기', "applyVkTransform('space')", 'word')}
        ${key('모두 지움', "applyVkTransform('clear')", 'word')}
        ${key('<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 5H9l-7 7 7 7h12zM17 9l-6 6M11 9l6 6"/></svg>', "applyVkTransform('backspace')", 'del', '한 글자 지우기')}
      </div>
    </div>
  `;
}

function normalizeJpAnswer(str) {
  return String(str || '').replace(/[\s\u3000]+/g, '').trim();
}

function renderStep() {
  const body = document.getElementById('lessonBody');
  const footer = document.getElementById('lessonFooter');
  const footerInner = document.getElementById('lessonFooterInner');
  const titleEl = document.getElementById('lessonModalTitle');
  footer.className = 'lesson-footer';
  session.checked = false;
  if (session.step >= session.questions.length) clearResume(resumeId(session.mode, session.lesson));
  else saveResume();

  if (titleEl) {
    titleEl.textContent = `${session.lesson.code}. ${session.lesson.title}`;
  }

  const total = session.questions.length;
  const pct = session.step < 0 ? 8 : Math.round((session.step / total) * 100);
  document.getElementById('lessonProgressFill').style.width = `${pct}%`;
  document.getElementById('lessonStepText').textContent = session.step < 0 ? '개념' : `${Math.min(session.step + 1, total)} / ${total}`;

  if (session.step === -1) {
    const l = session.lesson;
    const studying = l.type === 'learn';
    body.innerHTML = `
      <span class="q-type-badge">LESSON ${l.code} · ${l.typeLabel}</span>
      <h2 class="intro-title">${l.title}</h2>
      ${l.points.length && l.type !== 'test' && (l.type === 'grammar' || l.code.endsWith('-1')) ? `<div class="card intro-points">${l.points.map(p => `<p>• ${p}</p>`).join('')}</div>` : ''}
      ${l.cards ? `<ol class="intro-list">${l.cards.map(c => `<li class="jp">${c[0]}</li>`).join('')}</ol>` : ''}
      ${studying ? `<div class="intro-chips">${l.items.map(it => `<span class="intro-chip jp${it.kind === 'sent' ? ' wide' : ''}">${it.jp}</span>`).join('')}</div>` : ''}
    `;
    const saved = loadResumes()[resumeId(session.mode, l)];
    const startText = studying || l.type === 'grammar' ? '하나씩 배우기' : '시작하기';
    footerInner.innerHTML = saved
      ? `<div class="resume-choice">
          <button class="btn btn-secondary btn-block" onclick="resumeSession('${resumeId(session.mode, l)}')">이어서 하기 (${saved.step} / ${saved.questions.length})</button>
          <button class="btn btn-outline btn-block" onclick="restartLesson()">처음부터</button>
        </div>`
      : `<button class="btn btn-primary btn-block" onclick="nextStep()">${startText}</button>`;
    return;
  }

  // 쓰기 연습장은 결과 화면 없이 바로 닫는다
  if (session.step >= total && session.mode === 'write') { closeLesson(); return; }

  if (session.step >= total) {
    const graded = session.questions.filter(x => x.type !== 'learn' && x.type !== 'write' && !x.retry).length;
    const scorePct = graded === 0 ? 100 : Math.round((session.correctCount / graded) * 100);
    const passLine = session.lesson.isUnitTest ? 80 : 70;
    const passed = session.mode !== 'lesson' || session.lesson.learning || scorePct >= passLine;
    if (session.startedAt) {
      state.studySec += Math.min(1800, Math.round((Date.now() - session.startedAt) / 1000));
      session.startedAt = null;
    }
    const prevLv = getLevelInfo(state.xp).lv;
    let xpGain = 0;
    let streakIncreased = false;

    if (passed && !session.rewardClaimed) {
      session.rewardClaimed = true;
      const firstClear = session.mode === 'lesson' && !state.completedLessons.includes(session.lesson.id);
      if (session.mode === 'lesson') xpGain = firstClear ? (session.lesson.isUnitTest ? 40 : 20) : 0;
      else if (session.mode === 'review') xpGain = 15;
      else if (session.mode === 'grammar') {
        const src = session.lesson.src;
        if (src !== null) {
          const before = state.grammarBest[src] || 0;
          state.grammarBest[src] = Math.max(before, scorePct);
          xpGain = before < GRAMMAR_PASS && scorePct >= GRAMMAR_PASS ? 10 : 0;
        }
      }
      else xpGain = session.srsAdvanced ? 15 : 0;
      state.xp += xpGain;
      streakIncreased = markStudiedToday();

      if (session.mode === 'lesson') {
        if (firstClear) state.completedLessons.push(session.lesson.id);
        if (!state.dailyLessons.includes(session.lesson.id)) {
          state.dailyLessons.push(session.lesson.id);
          state.dailyCompleted += 1;
        }
        if (state.dailyCompleted >= 3 && !state.dailyGoalBonusClaimed) {
          state.dailyGoalBonusClaimed = true;
          state.xp += 20;
          xpGain += 20;
          showToast('오늘의 학습 목표 달성 · +20 XP 추가');
        }
      }
      session.earnedXp = xpGain;
    } else {
      xpGain = session.earnedXp || 0;
    }

    const newLv = getLevelInfo(state.xp).lv;
    const leveledUp = passed && newLv > prevLv;
    saveState(leveledUp ? 'lv' : (streakIncreased ? 'streak' : (passed ? 'xp' : '')));

    const upcomingLesson = LESSONS.find(l => l.id === getNextLessonId()) || LESSONS[0];

    body.innerHTML = `
      <div style="text-align:center; padding:16px 8px;">
        <div id="mascotSlotResult" class="mascot-slot" style="justify-content:center; margin-bottom:10px;"></div>
        <h2 style="margin:0 0 6px; font-size:1.4rem; font-weight:900;">${passed ? (session.mode === 'grammar' ? (session.lesson.src !== null && scorePct >= GRAMMAR_PASS ? '문법 정복!' : '문법 훈련 끝!') : session.mode !== 'lesson' ? '복습 완료!' : leveledUp ? '레벨 상승 & 레슨 완료!' : '레슨 완료!') : `통과 기준 ${passLine}% 미달`}</h2>
        ${passed ? '' : `<p style="color:var(--text-muted); margin:0 0 14px; font-size:0.9375rem;">${passLine}% 이상이면 다음 레슨이 열려요.</p>`}
        ${passed ? `<div class="stat-pill lv nowrap-unit" style="font-size:0.95rem; padding:7px 14px; margin-bottom:14px;">${ICON.bolt} +${xpGain} XP 획득</div>` : ''}

        <div class="stats-grid" style="text-align:left; margin-bottom:12px;">
          <div class="stat-box" style="padding:11px;">
            <div class="stat-box-val" style="font-size:1.15rem;">${scorePct}% (${session.correctCount}/${graded})</div>
            <div class="stat-box-lbl">정답률 · 맞힌 문제 수</div>
          </div>
          <div class="stat-box" style="padding:11px;">
            <div class="stat-box-val" style="font-size:1.15rem; color:var(--secondary-dark);">+${session.newCount || 0} / ${session.reviewCount || 0}</div>
            <div class="stat-box-lbl">새 항목 / 복습 항목</div>
          </div>
        </div>

        ${session.mode === 'srs' && dueCount() ? `<button class="btn btn-secondary btn-block" style="margin-bottom:12px;" onclick="startSmartReview()">남은 복습 ${dueCount()}개 이어서 하기</button>` : ''}
        ${session.wrongKeys.size ? `<div class="card" style="text-align:left;"><strong>더 연습할 항목</strong><div class="link-pills">${[...session.wrongKeys].map(k => `<span class="link-pill jp">${CUR.ITEMS[k].jp} · ${CUR.ITEMS[k].ko}</span>`).join('')}</div></div>` : ''}
        <div class="card" style="text-align:left; background:var(--bg); margin-bottom:0;">
          <div style="font-size:0.8125rem; font-weight:900; color:var(--primary-dark);">다음 학습 안내</div>
          <div style="font-size:1rem; font-weight:900; margin-top:2px;">LESSON ${upcomingLesson.code} · ${upcomingLesson.title}</div>
        </div>
      </div>
    `;

    if (window.MascotController) {
      window.MascotController.refreshSlots();
      if (passed && streakIncreased) { // 불꽃이 켜지는 장면은 그날 처음 한 번만
        window.MascotController.finale({
          title: document.querySelector('#lessonBody h2').textContent,
          streak: state.streak, increased: streakIncreased, xp: xpGain, score: scorePct
        });
      } else if (passed) {
        window.MascotController.onWriteDone();
      } else {
        window.MascotController.onAnswerWrong();
      }
    }

    footerInner.innerHTML = session.mode === 'grammar'
      ? `<div class="gr-result"><button class="btn btn-outline" onclick="closeLesson()">마치기</button><button class="btn btn-primary" onclick="${session.lesson.src === null ? 'startGrammarMix()' : `startGrammarDrill(${session.lesson.src})`}">한 번 더 풀기</button></div>`
      : session.mode !== 'lesson'
      ? `<button class="btn btn-primary btn-block" onclick="closeLesson()">마치기</button>`
      : passed
      ? `<button class="btn btn-primary btn-block" onclick="openNextLessonFromResult()">다음 레슨 바로 시작하기 →</button>`
      : `<button class="btn btn-secondary btn-block" onclick="openLesson(${session.lesson.id})">다시 도전하기</button>`;
    document.getElementById('lessonProgressFill').style.width = '100%';
    return;
  }

  const q = session.questions[session.step];
  session.selected = null;
  session.builtWords = [];
  session.checked = false;

  if (window.MascotController) {
    window.MascotController.onQuestionView();
  }

  if (q.type === 'learn') {
    renderLearnCard(q.card);
    return;
  }
  if (q.type === 'write') {
    renderWriteStep(q);
    return;
  }

  let html = `
    <div class="q-top-bar">
      <span class="q-type-badge">${q.warm ? '지난 내용 복습' : q.retry ? '다시 확인' : '확인'} · ${q.label || '연습'}</span>
    </div>
    <h2 class="q-prompt">${q.prompt}</h2>
  `;

  if (q.type === 'listen') {
    html += `<div class="q-target"><button class="btn btn-secondary" onclick="speakJP('${q.audio}')">${ICON.sound} 일본어 음성 재생</button></div>`;
  } else if (q.listenOnly) {
    html += `<div class="q-target"><button class="btn btn-secondary" onclick="speakJP('${q.audio}')">${ICON.sound} 일본어 음성 재생</button></div>`;
  } else if (q.target) {
    html += `<div class="q-target jp">${q.target} ${q.audio ? `<button class="audio-btn" style="vertical-align:middle;" onclick="speakJP('${q.audio}')" aria-label="음성 재생">${ICON.sound}</button>` : ''}</div>`;
  }

  if (q.type === 'match') {
    session.matched = {};
    session.matchLeft = null;
    session.matchRight = shuffle(q.pairs.map(p => p[1]));
    html += '<div id="matchBox"></div>';
  } else if (q.type === 'mcq' || q.type === 'listen') {
    html += `<div class="options-grid">${shuffle(q.options).map(o => `<button class="opt-btn jp" onclick="pickOpt(this, '${o.replace(/'/g, "\\'")}')">${o}</button>`).join('')}</div>`;
  } else if (q.type === 'build') {
    html += `<div class="build-zone" id="buildZone"></div><div class="word-bank">${shuffleBank(q).map((w, i) => `<button class="word-chip jp" id="wb-${i}" onclick="pickWord('${w}', ${i})">${w}</button>`).join('')}</div>`;
  } else if (q.type === 'input') {
    html += `
      <input type="text" class="text-input-quiz jp" id="qInput" placeholder="일본어로 입력해 주세요" oninput="session.selected = this.value.trim()" />
      <div id="jpVirtualKeyboard"></div>
    `;
  }

  body.innerHTML = html;
  document.getElementById('lessonModal').scrollTop = 0;
  if (q.type === 'match') renderMatch();
  if (q.type === 'input') {
    renderVirtualKeyboard();
  }
  if (window.MascotController) {
    window.MascotController.refreshSlots();
  }
  footerInner.innerHTML = `<button class="btn btn-primary btn-block" onclick="submitAnswer()">정답 확인</button>`;
}

// 새 항목 하나를 크게 보여 주는 학습 카드
function renderLearnCard(card) {
  const body = document.getElementById('lessonBody');
  const footerInner = document.getElementById('lessonFooterInner');
  const speakBtn = text => `<button class="btn btn-secondary learn-speak" onclick="speakJP('${text}')">${ICON.sound} 듣기</button>`;
  const top = label => `<div class="q-top-bar"><span class="q-type-badge">${label}</span></div>`;
  let audio = '';
  let html = '';

  if (card.grammar) {
    const [form, desc, ex, exKo] = card.grammar;
    audio = ex.replace(/ /g, '');
    html = `${top('새로 배우기')}
      <div class="learn-card">
        <div class="learn-form jp">${form}</div>
        <p class="learn-desc">${desc}</p>
        <div class="learn-example">
          <div class="jp learn-example-jp">${ex}</div>
          <div class="learn-example-ko">${exKo}</div>
          ${speakBtn(audio)}
        </div>
      </div>`;
  } else {
    const it = card.item;
    const ex = exampleFor(it);
    audio = it.read.replace(/ /g, '');
    const exHtml = ex ? `
      <div class="learn-example" onclick="speakJP('${ex.read.replace(/ /g, '')}')">
        <div class="learn-label">${ex.kind === 'sent' ? '예문' : '이 단어에 나와요'} ${ICON.sound}</div>
        <div class="jp learn-example-jp">${ex.kind === 'sent' ? ex.jp : ex.jp.split(it.jp).join(`<mark>${it.jp}</mark>`)}</div>
        <div class="learn-example-ko">${ex.read !== ex.jp ? `${ex.read} · ` : ''}${ex.ko}</div>
      </div>` : '';

    if (it.kind === 'char') {
      const look = CUR.LOOK.find(g => g.includes(it.jp));
      const hira = /^[ァ-ヶ]+$/.test(it.jp) ? [...it.jp].map(c => String.fromCharCode(c.charCodeAt(0) - 0x60)).join('') : '';
      html = `${top('새 글자')}
        <div class="learn-card">
          <div class="learn-big jp">${it.jp}</div>
          <div class="learn-sound">${CUR.SOUND_KO[it.ko] || it.ko} <span>${it.ko}</span></div>
          ${speakBtn(audio)}
          ${hira ? `<div class="learn-note">히라가나 <b class="jp">${hira}</b> 와 같은 소리</div>` : ''}
          ${look ? `<div class="learn-note">모양이 비슷해요 <b class="jp">${[...look].join(' · ')}</b></div>` : ''}
          ${exHtml}
        </div>`;
    } else if (it.kind === 'sent') {
      html = `${top('새 문장')}
        <div class="learn-card">
          <div class="learn-sentence jp">${it.jp}</div>
          <div class="learn-mean">${it.ko}</div>
          ${speakBtn(audio)}
          <div class="learn-note">${it.tip}</div>
        </div>`;
    } else {
      html = `${top(it.on ? '새 한자' : '새 단어')}
        <div class="learn-card">
          <div class="learn-word jp">${it.jp}</div>
          ${it.read !== it.jp ? `<div class="learn-read jp">${it.on ? '훈 ' : ''}${it.read}</div>` : ''}
          ${it.on ? `<div class="learn-read jp">음 ${it.on}</div>` : ''}
          <div class="learn-mean">${it.ko}</div>
          ${speakBtn(audio)}
          ${it.on && CUR.KANJI_WORDS[it.jp] ? `<div class="learn-words">${CUR.KANJI_WORDS[it.jp].map(w => `
            <button type="button" class="learn-word-row" onclick="speakJP('${w.read}')">
              <b class="jp">${w.jp}</b><span class="jp">${w.read}</span><em>${w.ko}</em>${ICON.sound}
            </button>`).join('')}</div>` : exHtml}
        </div>`;
    }
  }

  body.innerHTML = html;
  document.getElementById('lessonModal').scrollTop = 0;
  if (window.MascotController) window.MascotController.refreshSlots();
  footerInner.innerHTML = '<button class="btn btn-primary btn-block" onclick="nextStep()">알겠어요 · 확인하기 →</button>';
  if ('speechSynthesis' in window) speakJP(audio);
}

function renderMatch() {
  const q = session.questions[session.step];
  const used = Object.values(session.matched);
  const nums = Object.keys(session.matched);
  const cell = (side, i, text, n, active) =>
    `<button class="opt-btn jp ${active || n >= 0 ? 'selected' : ''}" onclick="pickMatch('${side}', ${i})">${text}${n >= 0 ? ` <span class="match-no">${n + 1}</span>` : ''}</button>`;
  document.getElementById('matchBox').innerHTML = `<div class="match-grid">${q.pairs.map((p, i) =>
    cell('l', i, p[0], nums.indexOf(String(i)), session.matchLeft === i) +
    cell('r', i, session.matchRight[i], used.indexOf(session.matchRight[i]) >= 0 ? nums.findIndex(k => session.matched[k] === session.matchRight[i]) : -1, false)
  ).join('')}</div>`;
}

function pickMatch(side, i) {
  if (session.checked) return;
  if (side === 'l') {
    delete session.matched[i];
    session.matchLeft = i;
  } else if (session.matchLeft !== null) {
    const value = session.matchRight[i];
    Object.keys(session.matched).forEach(k => { if (session.matched[k] === value) delete session.matched[k]; });
    session.matched[session.matchLeft] = value;
    session.matchLeft = null;
  }
  renderMatch();
}

function shuffleBank(q) {
  let bank = shuffle(q.bank);
  // 정답 순서가 그대로 보이면 다시 섞기
  for (let n = 0; n < 10 && q.answer.every((w, i) => bank[i] === w); n++) bank = shuffle(q.bank);
  return bank;
}

function pickOpt(btn, val) {
  if (session.checked) return;
  document.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  session.selected = val;
}

function pickWord(word, idx) {
  if (session.checked) return;
  const chip = document.getElementById(`wb-${idx}`);
  const pos = session.builtWords.findIndex(x => x.idx === idx);
  if (pos >= 0) {
    session.builtWords.splice(pos, 1);
    chip.style.opacity = '1';
  } else {
    session.builtWords.push({ word, idx });
    chip.style.opacity = '0.35';
  }
  document.getElementById('buildZone').innerHTML = session.builtWords
    .map(x => `<button class="word-chip jp" onclick="pickWord('${x.word}', ${x.idx})">${x.word}</button>`)
    .join('');
}

function submitAnswer() {
  if (session.checked) return;
  const q = session.questions[session.step];
  let ok = false;

  if (q.type === 'match') {
    if (Object.keys(session.matched).length < q.pairs.length) { showToast('모두 연결해 주세요.'); return; }
    ok = q.pairs.every((p, i) => session.matched[i] === p[1]);
  } else if (q.type === 'build') {
    if (!session.builtWords.length) { showToast('단어 카드를 선택해 주세요.'); return; }
    ok = normalizeJpAnswer(session.builtWords.map(x => x.word).join('')) === normalizeJpAnswer(q.answer.join(''));
  } else if (q.type === 'input') {
    const val = (document.getElementById('qInput').value || '').trim();
    if (!val) { showToast('답을 입력해 주세요.'); return; }
    const normInput = normalizeJpAnswer(val);
    ok = q.answer.some(ans => normalizeJpAnswer(ans) === normInput);
  } else {
    if (!session.selected) { showToast('보기를 선택해 주세요.'); return; }
    ok = session.selected === q.answer;
  }

  session.checked = true;
  state.totalAnswered += 1;

  const stageOfItem = CUR.ITEMS[q.key] && CUR.LESSONS.find(l => l.id === CUR.ITEMS[q.key].lesson);
  const sk = (session.mode === 'review' && q.skill) || session.lesson.skill || (stageOfItem && stageOfItem.skill) || 'vocab';

  // 항목별 복습 일정 갱신
  const results = q.type === 'match' ? q.keys.map((k, i) => [k, session.matched[i] === q.pairs[i][1]]) : [[q.key, ok]];
  results.forEach(([k, right]) => {
    if (!CUR.ITEMS[k]) return;
    if (updateItem(k, right, q.label)) session.srsAdvanced = true;
    if (!right) session.wrongKeys.add(k);
  });
  if (!state.skillStats[sk]) state.skillStats[sk] = { right: 0, total: 0 };
  state.skillStats[sk].total += 1;

  const footer = document.getElementById('lessonFooter');
  const footerInner = document.getElementById('lessonFooterInner');

  // 단어 복습 결과를 복습 일정에 반영
  if (session.mode === 'weak_vocab' && q.vocabId) {
    if (ok) {
      if (advanceSrs(q.vocabId)) session.srsAdvanced = true;
    } else {
      state.vocabSrs[q.vocabId] = { stageIdx: 0, nextReview: addDaysStr(1), reviews: 1 };
      session.srsAdvanced = true;
    }
  }

  if (ok) {
    if (!q.retry) session.correctCount += 1;
    session.comboCount += 1;
    state.totalCorrect += 1;
    state.skillStats[sk].right += 1;
    // 같은 문제의 XP는 한 번만 지급
    const key = questionKey(q);
    if (!state.solved.includes(key)) state.solved.push(key);

    if (q.type === 'mcq' || q.type === 'listen') {
      document.querySelectorAll('.opt-btn').forEach(btn => {
        if (btn.textContent.trim() === q.answer) {
          btn.classList.add('is-right');
        }
      });
    }

    if (session.mode === 'review') {
      // 두 번 맞혀야 오답 노트에서 삭제
      const m = state.mistakes.find(x => questionKey(x) === questionKey(q));
      if (m) {
        m.clears = (m.clears || 0) + 1;
        if (m.clears < 2) askAgain(q);
      }
      state.mistakes = state.mistakes.filter(x => (x.clears || 0) < 2);
    }
    if (window.MascotController) {
      window.MascotController.onAnswerCorrect(session.comboCount);
    }
    footer.className = 'lesson-footer correct';
    footerInner.innerHTML = `
      <div class="feedback-title correct">✓ 정답${session.comboCount >= 2 ? ` · ${session.comboCount}연속` : ''}</div>
      <div class="feedback-desc">${q.explain}</div>
      <button class="btn btn-gold btn-block" onclick="nextStep()">다음 문제 →</button>
    `;
    saveState();
    saveResume(session.step + 1);
  } else {
    session.comboCount = 0;
    document.getElementById('lessonBody').classList.add('shake');
    setTimeout(() => document.getElementById('lessonBody').classList.remove('shake'), 320);

    if (q.type === 'mcq' || q.type === 'listen') {
      document.querySelectorAll('.opt-btn').forEach(btn => {
        const label = btn.textContent.trim();
        if (label === session.selected) {
          btn.classList.add('is-wrong');
        } else if (label === q.answer) {
          btn.classList.add('is-right');
        }
      });
    }

    // 학습 레슨에서 틀리면 카드를 다시 보고 한 번 더 확인 (두 번 틀릴 때만 오답 노트에 저장)
    const again = (session.mode === 'srs' || session.mode === 'grammar' || (session.mode === 'lesson' && session.lesson.learning)) && !q.retry && q.type !== 'match';
    if (again) {
      const card = q.card ? { type: 'learn', card: q.card } : (CUR.ITEMS[q.key] ? teach(CUR.ITEMS[q.key]) : null);
      // 몇 문제를 사이에 두고 다시 돌아온다
      session.questions.splice(Math.min(session.questions.length, session.step + 4), 0, ...(card ? [card] : []), { ...q, retry: true });
    }
    const { card: _card, retry: _retry, ...saved } = q;
    const existing = again ? null : state.mistakes.find(m => questionKey(m) === questionKey(q));
    if (again) {
      // 아직 저장하지 않음
    } else if (existing) {
      existing.wrongCount = (existing.wrongCount || 1) + 1;
      existing.clears = 0;
    } else {
      state.mistakes.push({ ...saved, skill: sk, wrongCount: 1 });
    }
    if (session.mode === 'review') askAgain(q);
    if (window.MascotController) {
      window.MascotController.onAnswerWrong();
    }
    const ansStr = Array.isArray(q.answer) ? q.answer.join(' ') : q.answer;
    footer.className = 'lesson-footer wrong';
    footerInner.innerHTML = `
      <div class="feedback-title wrong">✕ 정답: ${ansStr}</div>
      <div class="feedback-desc">${q.explain}</div>
      <button class="btn btn-primary btn-block" onclick="nextStep()">다음 문제 →</button>
    `;
    saveState();
    saveResume(session.step + 1);
  }
}

// 오답 복습에서는 두 번 맞힐 때까지 몇 문제 뒤에 다시 낸다 (한 문제당 최대 4번)
function askAgain(q) {
  const round = (q.round || 0) + 1;
  if (round > 3) return;
  const { retry: _r, clears: _c, ...rest } = q;
  session.questions.splice(Math.min(session.questions.length, session.step + 4), 0, { ...rest, retry: true, round });
}

function nextStep() {
  session.step += 1;
  renderStep();
}

// =========================================================================
// 5. JSON 백업 / 복원 / 초기화
// =========================================================================
function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nihongo-journey-${getTodayStr()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('JSON 백업 파일을 다운로드했습니다.');
}

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      state = { ...defaultState(), ...migrateCurriculum(JSON.parse(ev.target.result)) };
      openStages = null;
      writeResumes({});
      saveState();
      renderResume();
      renderJourney();
      renderStats();
      showToast('학습 기록을 복원했습니다.');
    } catch {
      showToast('올바른 JSON 파일이 아닙니다.');
    }
  };
  reader.readAsText(file);
}

function resetAllData() {
  if (!confirm('모든 학습 기록과 오답 노트를 초기화할까요?')) return;
  state = defaultState();
  openStages = null;
  writeResumes({});
  saveState();
  renderResume();
  renderJourney();
  renderStats();
  showToast('기록이 초기화되었습니다.');
}

updateHeader();
renderJourney();
renderResume();
if (window.MascotController) {
  window.MascotController.init();
}

// =========================================================================
// 팝업: 새 앱 버전 안내 · 그동안 바뀐 것
// update.json: [{ at, notes: 화면에 바로 적용되는 것, app: 앱을 새로 깔아야 되는 것 }] 최신이 위
// =========================================================================
(() => {
  if (window.NJ_PET) return;
  const SEEN = 'nj_news_seen';
  const RELEASE = 'https://api.github.com/repos/hkcute0317-svg/JAPANESE/releases/tags/deskpet';
  const installedAt = () => window.NJApp?.installedAt?.() || 0;
  const lessonOpen = () => Boolean(document.getElementById('lessonModal')?.classList.contains('open'));
  const readSeen = () => { try { return JSON.parse(localStorage.getItem(SEEN)); } catch { return null; } };
  const dayLabel = at => { const d = new Date(at); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
  const getLog = () => fetch('update.json', { cache: 'no-store' }).then(r => r.json());

  function popup(title, groups, buttons) {
    return new Promise(done => {
      const wrap = document.createElement('div');
      wrap.className = 'news-pop';
      wrap.innerHTML = `
        <div class="news-card" role="dialog" aria-modal="true">
          <h2></h2>
          <div class="news-list"></div>
          <div class="news-buttons">${buttons.map(([label, cls]) => `<button type="button" class="btn ${cls} btn-block">${label}</button>`).join('')}</div>
        </div>`;
      wrap.querySelector('h2').textContent = title;
      const list = wrap.querySelector('.news-list');
      groups.forEach(([head, lines]) => {
        if (head) list.appendChild(document.createElement('h3')).textContent = head;
        const ul = list.appendChild(document.createElement('ul'));
        lines.forEach(line => { ul.appendChild(document.createElement('li')).textContent = line; });
      });
      wrap.querySelectorAll('button').forEach((button, i) => { button.onclick = () => { wrap.remove(); done(i); }; });
      window.NJCloseNews = () => { if (!wrap.isConnected) return false; wrap.remove(); done(-1); return true; };
      document.body.appendChild(wrap);
    });
  }

  // 같은 날짜끼리 묶는다
  const byDay = rows => {
    const days = new Map();
    rows.forEach(([at, line]) => { const d = dayLabel(at); days.set(d, [...(days.get(d) || []), line]); });
    return [...days];
  };

  async function updatePopup(log) {
    const built = await fetch(RELEASE).then(r => r.json()).then(r => Date.parse(r.assets?.[0]?.updated_at)).catch(() => 0);
    if (!(built > installedAt() + 10 * 60000)) return;
    window.NJStale = true; // 앵무새도 이걸 보고 조른다
    const fresh = log.filter(x => Date.parse(x.at) > installedAt());
    const rows = (fresh.length ? fresh : log.slice(0, 1)).flatMap(x => [...(x.app || []), ...(x.notes || [])].map(n => [x.at, n]));
    const picked = await popup('새 앱 버전이 나왔어요', byDay(rows), [['업데이트', 'btn-primary'], ['나중에', 'btn-outline']]);
    if (picked === 0) window.NJApp.openUpdate();
  }

  async function newsPopup(log) {
    if (!log.length) return;
    let seen = readSeen();
    // 처음 온 사람에게는 지난 소식을 보여 주지 않는다
    if (!seen && !state.completedLessons.length && !state.xp) {
      localStorage.setItem(SEEN, JSON.stringify({ web: log[0].at, app: log[0].at }));
      return;
    }
    seen = seen || { web: '', app: '' };
    const after = (at, mark) => !mark || Date.parse(at) > Date.parse(mark);
    const rows = [];
    let appMark = seen.app;
    log.forEach(x => {
      if (after(x.at, seen.web)) (x.notes || []).forEach(n => rows.push([x.at, n]));
      // 앱을 새로 깔아야 되는 건 깐 뒤에 알려 준다
      if (installedAt() > Date.parse(x.at) && after(x.at, seen.app)) {
        (x.app || []).forEach(n => rows.push([x.at, n]));
        if (after(x.at, appMark)) appMark = x.at;
      }
    });
    if (rows.length) {
      rows.sort((a, b) => Date.parse(b[0]) - Date.parse(a[0]));
      await popup('그동안 바뀐 것', byDay(rows), [['확인', 'btn-primary']]);
    }
    localStorage.setItem(SEEN, JSON.stringify({ web: log[0].at, app: appMark }));
  }

  let shown = '';
  async function check() {
    const log = await getLog().catch(() => null);
    if (!log || lessonOpen() || document.querySelector('.news-pop')) return;
    shown = log[0]?.at || '';
    if (window.NJApp) await updatePopup(log);
    await newsPopup(log);
  }
  // 앱은 bridge.js가 NJApp을 붙인 뒤에
  window.addEventListener('load', () => setTimeout(check, 1500));

  // 오래 나갔다 돌아왔는데 그사이 바뀌었으면 새로 불러온다
  let left = 0;
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) { left = Date.now(); return; }
    if (!left || Date.now() - left < 10 * 60000 || lessonOpen()) return;
    const log = await getLog().catch(() => null);
    if (!log || lessonOpen()) return;
    if ((log[0]?.at || '') !== shown) location.reload();
    else check();
  });
})();

// =========================================================================
// 업적을 새로 달성하면 창으로 알려 준다 (레슨 중이거나 다른 창이 떠 있으면 기다린다)
// =========================================================================
(() => {
  const KEY = 'nj_badges_seen';
  const unlocked = () => ACHIEVEMENTS.filter(a => a.check(state));
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const write = ids => localStorage.setItem(KEY, JSON.stringify(ids));
  if (!read()) write(unlocked().map(a => a.id)); // 이미 가진 업적은 다시 띄우지 않는다

  setInterval(() => {
    if (document.hidden || document.querySelector('.badge-pop, .finale, .news-pop, .tips-page:not([hidden])')
      || document.getElementById('lessonModal').classList.contains('open')) return;
    const seen = read() || [];
    const fresh = unlocked().find(a => !seen.includes(a.id));
    if (!fresh) return;
    write([...seen, fresh.id]);
    const pop = document.createElement('div');
    pop.className = 'badge-pop';
    pop.setAttribute('role', 'dialog');
    pop.innerHTML = `<div><div class="badge-medal">${ICON[fresh.icon]}</div><small>업적 달성!</small><h2>${fresh.title}</h2><p>${fresh.desc}</p><button type="button" class="btn btn-primary btn-block">확인</button></div>`;
    pop.querySelector('button').onclick = () => pop.remove();
    document.body.appendChild(pop);
    window.SFX?.correct?.();
  }, 900);
})();

// =========================================================================
// 프로필을 '내 학습'과 '설정'으로 나눈다. 앱에서는 앱이 나누므로 여기서는 건너뛴다
// =========================================================================
(() => {
  if (window.NJApp) return;
  const profile = document.getElementById('view-profile');
  const settings = document.createElement('section');
  settings.id = 'appSettings';
  const sound = document.getElementById('soundToggle')?.closest('.card');
  const records = document.getElementById('importFile')?.closest('.card');
  settings.append(...[sound, records].filter(Boolean));
  profile.append(settings);
  const tabs = document.createElement('nav');
  tabs.className = 'pf-tabs';
  tabs.innerHTML = '<button type="button" role="tab" aria-selected="true">내 학습</button><button type="button" role="tab" aria-selected="false">설정</button>';
  profile.querySelector('.pf-title').after(tabs);
  [...tabs.children].forEach((tab, i) => {
    tab.onclick = () => {
      profile.classList.toggle('settings', i === 1);
      [...tabs.children].forEach(other => other.setAttribute('aria-selected', String(other === tab)));
    };
  });
})();

// =========================================================================
// 듣기 문제 제외 설정 UI
// =========================================================================
(() => {
  const settings = document.getElementById('appSettings');
  if (!settings) return;
  const soundCard = settings.querySelector('.sound-card');
  if (!soundCard) return;
  if (document.getElementById('excludeListeningToggle')) return;

  const row = document.createElement('label');
  row.style.cssText = `
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 16px 0 8px;
    cursor: pointer;
    border-top: 2px solid var(--line);
    margin-top: 12px;
  `;

  const textBox = document.createElement('span');
  textBox.style.cssText = `
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  `;

  const title = document.createElement('b');
  title.textContent = '듣기 문제 제외';
  title.style.cssText = `
    font-size: 1rem;
    font-weight: 900;
    color: var(--text);
  `;

  const description = document.createElement('small');
  description.textContent = '켜면 레슨에서 듣기 및 받아쓰기 문제가 출제되지 않습니다.';
  description.style.cssText = `
    font-size: 0.8rem;
    line-height: 1.5;
    color: var(--text-muted);
  `;

  const toggle = document.createElement('input');
  toggle.type = 'checkbox';
  toggle.id = 'excludeListeningToggle';
  toggle.style.cssText = `
    width: 22px;
    height: 22px;
    flex-shrink: 0;
    accent-color: var(--primary);
    cursor: pointer;
  `;

  toggle.checked = localStorage.getItem(LISTENING_EXCLUSION_KEY) === 'true';

  toggle.addEventListener('change', () => {
    localStorage.setItem(LISTENING_EXCLUSION_KEY, String(toggle.checked));
    showToast(toggle.checked ? '듣기 문제가 제외됩니다.' : '듣기 문제가 다시 출제됩니다.');
  });

  textBox.append(title, description);
  row.append(textBox, toggle);
  soundCard.appendChild(row);
})();

// =========================================================================
// 화면을 옆으로 밀면 아래 메뉴의 옆 화면으로 넘어간다
// =========================================================================
(() => {
  const SKIP = 'input, textarea, select, canvas, .write-board, .jp-vk, .tips-page';
  let start = null;
  document.addEventListener('touchstart', e => {
    const t = e.target;
    const inMain = t === document.body || t === document.documentElement || t.closest?.('main.container');
    start = e.touches.length === 1 && inMain && !t.closest(SKIP) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, at: Date.now() } : null;
  }, { passive: true });
  document.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    const quick = Date.now() - start.at < 700;
    start = null;
    if (!quick || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
    const buttons = [...document.querySelectorAll('.nav-btn')];
    const next = buttons[buttons.findIndex(b => b.classList.contains('active')) + (dx < 0 ? 1 : -1)];
    if (!next) return;
    next.click();
    const view = document.querySelector('.view.active');
    view.classList.add(dx < 0 ? 'from-right' : 'from-left');
    view.addEventListener('animationend', () => view.classList.remove('from-right', 'from-left'), { once: true });
  }, { passive: true });
})();

// =========================================================================
// 여정에서 레슨 길까지 내려오면, 지금 할 레슨으로 빠르게 내려간다 (맨 위로 갔다 오면 다시)
// =========================================================================
(() => {
  let armed = true;
  let touching = false;
  let frame = 0;
  let last = window.scrollY;

  const stop = () => { cancelAnimationFrame(frame); frame = 0; };
  const glide = to => {
    const from = window.scrollY;
    const length = Math.min(1600, 900 + Math.abs(to - from) / 5);
    const begin = performance.now();
    const step = now => {
      const t = Math.min(1, (now - begin) / length);
      window.scrollTo({ top: from + (to - from) * (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2), behavior: 'instant' });
      frame = t < 1 ? requestAnimationFrame(step) : 0;
    };
    frame = requestAnimationFrame(step);
  };

  const check = () => {
    if (!armed || touching || frame || !document.getElementById('view-journey').classList.contains('active')
      || document.getElementById('lessonModal').classList.contains('open')) return;
    const path = document.getElementById('journeyContent').getBoundingClientRect();
    const node = document.querySelector('.path-node.current');
    if (!node || path.top > window.innerHeight * 0.5) return;
    armed = false;
    const box = node.getBoundingClientRect();
    const to = window.scrollY + box.top + box.height / 2 - window.innerHeight / 2;
    if (to > window.scrollY + 120) glide(to);
  };

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y < 40) armed = true;
    else if (y > last) check(); // 내려갈 때만
    last = y;
  }, { passive: true });
  // 손을 댄 동안에는 끌어당기지 않고, 움직이던 중에 손을 대면 멈춘다
  document.addEventListener('touchstart', () => { touching = true; stop(); }, { passive: true });
  const release = () => { touching = false; if (window.scrollY > 40) check(); };
  document.addEventListener('touchend', release, { passive: true });
  document.addEventListener('touchcancel', release, { passive: true });
})();
