const VOCAB_STORAGE_KEY = 'nj_vocab_hub_v1';

const DEFAULT_STATE = {
  items: [],
  dailyGoal: 10,
  autoSpeak: true,
  dailySession: null, // 진행 중인 3단계 하루 학습 묶음
  historyByDate: {}, // { 'YYYY-MM-DD': { studiedIds: [], testedCount: 0, correctCount: 0 } }
  recentTests: [] // 최근 시험 기록
};

function createId(prefix = 'vocab') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function getTodayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadVocabState(seedItems = []) {
  try {
    const raw = localStorage.getItem(VOCAB_STORAGE_KEY);

    if (!raw) {
      const initial = structuredClone(DEFAULT_STATE);

      initial.items = seedItems.map((item) => ({
        ...item,
        testedCount: 0,
        correctCount: 0,
        wrongCount: 0,
        lastTestedAt: null,
        createdAt: Date.now(),
        updatedAt: Date.now()
      }));

      saveVocabState(initial);
      return initial;
    }

    const parsed = JSON.parse(raw);

    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      items: Array.isArray(parsed.items) ? parsed.items : [],
      historyByDate:
        parsed.historyByDate &&
        typeof parsed.historyByDate === 'object'
          ? parsed.historyByDate
          : {},
      recentTests: Array.isArray(parsed.recentTests)
        ? parsed.recentTests
        : []
    };
  } catch (err) {
    console.error('단어장 상태 로드 실패:', err);
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveVocabState(state) {
  try {
    localStorage.setItem(VOCAB_STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('단어장 상태 저장 실패:', err);
  }
}

export function calcAccuracy(item) {
  const tested = Number(item.testedCount || 0);
  if (tested <= 0) return 0;
  return Math.round((Number(item.correctCount || 0) / tested) * 100);
}

export function getMasteryLabel(item) {
  const tested = Number(item.testedCount || 0);
  const acc = calcAccuracy(item);
  if (tested >= 5 && acc >= 85 && Number(item.wrongCount || 0) <= 2) return '숙달';
  if (tested > 0 && acc < 60) return '복습 필요';
  return '학습 중';
}

export function addVocabItem(state, input) {
  const now = Date.now();
  const newItem = {
    id: createId('vocab'),
    kanji: (input.kanji || '').trim(),
    reading: (input.reading || '').trim(),
    meaningKo: (input.meaningKo || '').trim(),
    pos: (input.pos || '일반').trim(),
    exampleJp: (input.exampleJp || '').trim(),
    exampleKo: (input.exampleKo || '').trim(),
    category: (input.category || '기본').trim(),
    isFavorite: Boolean(input.isFavorite),
    testedCount: 0,
    correctCount: 0,
    wrongCount: 0,
    lastTestedAt: null,
    createdAt: now,
    updatedAt: now
  };
  if (!newItem.kanji && !newItem.reading) {
    throw new Error('일본어 또는 읽기는 최소 하나 이상 입력해야 합니다.');
  }
  if (!newItem.meaningKo) {
    throw new Error('한글 뜻을 입력해야 합니다.');
  }
  state.items.unshift(newItem);
  saveVocabState(state);
  return newItem;
}

export function updateVocabItem(state, id, patch) {
  const idx = state.items.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  state.items[idx] = {
    ...state.items[idx],
    ...patch,
    id: state.items[idx].id, // ID 불변 보장
    updatedAt: Date.now()
  };
  saveVocabState(state);
  return state.items[idx];
}

export function deleteVocabItem(state, id) {
  const nextItems = state.items.filter((item) => item.id !== id);
  if (nextItems.length === state.items.length) return false;
  state.items = nextItems;
  saveVocabState(state);
  return true;
}

export function toggleFavoriteVocab(state, id) {
  const target = state.items.find((item) => item.id === id);
  if (!target) return null;
  target.isFavorite = !target.isFavorite;
  target.updatedAt = Date.now();
  saveVocabState(state);
  return target;
}

export function queryVocabItems(items, { keyword = '', category = 'ALL', onlyFavorite = false, sortBy = 'recent' } = {}) {
  const q = keyword.trim().toLowerCase();
  let list = items.filter((item) => {
    if (onlyFavorite && !item.isFavorite) return false;
    if (category && category !== 'ALL' && item.category !== category) return false;
    if (!q) return true;
    return [item.kanji, item.reading, item.meaningKo]
      .filter(Boolean)
      .some((field) => String(field).toLowerCase().includes(q));
  });

  if (sortBy === 'accuracyAsc') {
    list = [...list].sort((a, b) => calcAccuracy(a) - calcAccuracy(b));
  } else if (sortBy === 'wrongDesc') {
    list = [...list].sort((a, b) => Number(b.wrongCount || 0) - Number(a.wrongCount || 0));
  } else if (sortBy === 'kanjiAsc') {
    list = [...list].sort((a, b) => (a.kanji || a.reading).localeCompare(b.kanji || b.reading, 'ja'));
  } else {
    list = [...list].sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
  }
  return list;
}

export function exportVocabToCsv(items) {
  const headers = ['id', 'kanji', 'reading', 'meaningKo', 'pos', 'exampleJp', 'exampleKo', 'category', 'isFavorite', 'testedCount', 'correctCount', 'wrongCount'];
  const escapeCsv = (val) => `"${String(val ?? '').replaceAll('"', '""')}"`;
  const rows = items.map((item) => headers.map((h) => escapeCsv(item[h])).join(','));
  return [headers.join(','), ...rows].join('\n');
}

// 따옴표 안의 쉼표·줄바꿈까지 처리하는 CSV 읽기
function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some(Boolean)) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

export function importVocabFromCsv(state, csvText) {
  const rows = parseCsv(csvText.replace(/^\uFEFF/, ''));
  if (rows.length < 2) return 0;
  let imported = 0;
  const have = new Set(state.items.map((v) => `${v.kanji}|${v.reading}|${v.meaningKo}`));

  for (let i = 1; i < rows.length; i++) {
    const [, kanji, reading, meaningKo, pos, exampleJp, exampleKo, category, isFavorite, testedCount, correctCount, wrongCount] = rows[i].map((v) => v.trim());
    if ((!kanji && !reading) || !meaningKo) continue;
    const sig = `${kanji || ''}|${reading || ''}|${meaningKo}`;
    if (have.has(sig)) continue; // 이미 있는 단어는 건너뜀
    have.add(sig);

    state.items.push({
      id: createId('vocab'),
      kanji: kanji || '',
      reading: reading || '',
      meaningKo,
      pos: pos || '일반',
      exampleJp: exampleJp || '',
      exampleKo: exampleKo || '',
      category: category || '가져오기',
      isFavorite: isFavorite === 'true',
      testedCount: Number(testedCount) || 0,
      correctCount: Number(correctCount) || 0,
      wrongCount: Number(wrongCount) || 0,
      lastTestedAt: null,
      createdAt: Date.now() + i,
      updatedAt: Date.now() + i
    });
    imported++;
  }
  saveVocabState(state);
  return imported;
}
