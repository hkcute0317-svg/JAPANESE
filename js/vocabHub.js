import { loadVocabState } from './vocabManager.js';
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

function mount() {
  const root = document.getElementById('vocab-hub-root');
  if (!root) return;

  if (!vocabState) {
    vocabState = loadVocabState(getSeedWords());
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
