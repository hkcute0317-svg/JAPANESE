import { loadVocabState, saveVocabState } from './vocabManager.js';
import { mountVocabHub } from './vocabStatsAndUi.js';

let vocabState = null;
let vocabHub = null;

function getSeedWords() {
  const source = Array.isArray(window.NJ_VOCAB_DATA)
    ? window.NJ_VOCAB_DATA
    : [];

  return source
    .map((word) => {
      const kanji = String(word.jp || '')
        .replace(/\s*\([^)]*\)\s*$/, '')
        .trim();

      return {
        id: `curriculum_${word.id}`,
        kanji: kanji || word.speak || '',
        reading: word.speak || '',
        meaningKo: word.mean || '',
        pos: word.pos || '일반',
        exampleJp: word.ex || '',
        exampleKo: word.exMean || '',
        category: word.category || '기타',
        isFavorite: false
      };
    })
    .filter((word) => (word.kanji || word.reading) && word.meaningKo);
}

// 커리큘럼의 단어를 한 번만 추가 (기존 단어와 시험 기록은 유지)
function addCurriculumWords(state) {
  if (state.curriculumSeeded === 5 || typeof CUR === 'undefined') return;
  const have = new Set(state.items.map((i) => `${i.reading}|${i.meaningKo}`));
  const base = Date.now() - 100000;
  Object.values(CUR.ITEMS)
    .filter((it) => it.kind === 'word' && (state.curriculumSeeded !== 3 || (it.week >= 29 && it.week <= 32)) && !have.has(`${it.read}|${it.ko}`) && !state.items.some((i) => i.id === `cur_${it.jp}`))
    .forEach((it, n) => {
      state.items.push({
        id: `cur_${it.jp}`,
        kanji: it.jp,
        reading: it.read,
        meaningKo: it.ko,
        pos: '일반',
        exampleJp: '',
        exampleKo: '',
        category: CUR.STAGES.find((s) => s.id === it.stage).title,
        isFavorite: false,
        testedCount: 0,
        correctCount: 0,
        wrongCount: 0,
        lastTestedAt: null,
        createdAt: base - n,
        updatedAt: base - n
      });
    });
  state.curriculumSeeded = 5;
  saveVocabState(state);
}

function mount() {
  const root = document.getElementById('vocab-hub-root');
  if (!root) return;

  if (!vocabState) {
    vocabState = loadVocabState(getSeedWords());
    addCurriculumWords(vocabState);
  }

  if (!vocabHub) {
    vocabHub = mountVocabHub(root, vocabState);
  }
}

window.NJMountVocabHub = mount;

window.NJOpenWrongTab = () => {
  mount();
  vocabHub?.openTab('wrong');
};
