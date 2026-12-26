import { calcAccuracy, getTodayKey, saveVocabState } from './vocabManager.js';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function speakJapanese(text, autoSpeak = true) {
  if (!autoSpeak || !text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const volume = window.NJVolume ? window.NJVolume.get('voice') : 1;
  if (!volume) return;
  const utter = new SpeechSynthesisUtterance(text);
  utter.volume = volume;
  utter.lang = 'ja-JP';
  utter.rate = 0.95;
  window.speechSynthesis.speak(utter);
}

/**
 * 시험 정답/오답 기록 반영 (무한 랜덤 시험 & 하루 학습 공통)
 */
export function recordVocabAnswer(state, itemId, isCorrect, source = 'random') {
  const item = state.items.find((v) => v.id === itemId);
  if (!item) return null;

  item.testedCount = Number(item.testedCount || 0) + 1;
  if (isCorrect) {
    item.correctCount = Number(item.correctCount || 0) + 1;
  } else {
    item.wrongCount = Number(item.wrongCount || 0) + 1;
  }
  item.lastTestedAt = Date.now();
  item.updatedAt = Date.now();

  const today = getTodayKey();
  if (!state.historyByDate[today]) {
    state.historyByDate[today] = { studiedIds: [], testedCount: 0, correctCount: 0 };
  }
  state.historyByDate[today].testedCount += 1;
  if (isCorrect) state.historyByDate[today].correctCount += 1;

  state.recentTests.unshift({
    id: `test_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    itemId: item.id,
    kanji: item.kanji || item.reading,
    meaningKo: item.meaningKo,
    isCorrect,
    source,
    testedAt: Date.now()
  });
  state.recentTests = state.recentTests.slice(0, 50);

  saveVocabState(state);
  return item;
}

/**
 * 무한 랜덤 시험 큐 생성기
 * 한 바퀴가 끝나면 다시 섞어 종료할 때까지 무한 출제
 */
export function createInfiniteRandomQueue(items, direction = 'jpToKo') {
  let pool = shuffle(items.map((i) => i.id));
  let index = 0;

  return {
    direction,
    next() {
      if (items.length === 0) return null;
      if (index >= pool.length) {
        pool = shuffle(items.map((i) => i.id));
        index = 0;
      }
      const id = pool[index++];
      return items.find((item) => item.id === id) || null;
    }
  };
}

/**
 * 하루 학습 목표 수 설정
 * 진행 중인 세션은 유지하고, 새 목표는 다음 묶음부터 적용
 */
export function setDailyGoal(state, goalCount) {
  const safeGoal = Math.max(10, Math.min(50, Number(goalCount) || 10));
  state.dailyGoal = safeGoal;
  saveVocabState(state);
  return safeGoal;
}

/**
 * 하루 학습 단어 선정:
 * 1) 정답률이 낮은 단어 우선
 * 2) 아직 오늘 학습하지 않은 단어 우선
 * 3) 목표 수량 부족 시 다른 단어로 채움
 */
export function startDailySession(state) {
  const today = getTodayKey();
  const studiedTodaySet = new Set(state.historyByDate[today]?.studiedIds || []);
  const targetCount = Math.min(state.dailyGoal || 10, state.items.length);

  const ranked = [...state.items].sort((a, b) => {
    const aUnseenToday = studiedTodaySet.has(a.id) ? 1 : 0;
    const bUnseenToday = studiedTodaySet.has(b.id) ? 1 : 0;
    if (aUnseenToday !== bUnseenToday) return aUnseenToday - bUnseenToday;

    const accDiff = calcAccuracy(a) - calcAccuracy(b);
    if (accDiff !== 0) return accDiff;

    return Number(a.testedCount || 0) - Number(b.testedCount || 0);
  });

  const selectedIds = ranked.slice(0, targetCount).map((i) => i.id);

  state.dailySession = {
    createdDate: today,
    goalCount: targetCount,
    stage: 1, // 1: 전체 학습, 2: 오답 복습, 3: 최종 확인
    selectedIds,
    queueIds: [...selectedIds],
    currentPos: 0,
    stageWrongIds: [],
    completedIds: [],
    finished: false
  };
  saveVocabState(state);
  return state.dailySession;
}

export function answerDailySessionItem(state, itemId, isCorrect) {
  const session = state.dailySession;
  if (!session || session.finished) return null;

  recordVocabAnswer(state, itemId, isCorrect, 'daily');

  if (!isCorrect && !session.stageWrongIds.includes(itemId)) {
    session.stageWrongIds.push(itemId);
  }

  session.currentPos += 1;

  // 현재 단계 완료 판정
  if (session.currentPos >= session.queueIds.length) {
    if (session.stage === 1) {
      if (session.stageWrongIds.length > 0) {
        session.stage = 2;
        session.queueIds = [...session.stageWrongIds];
        session.stageWrongIds = [];
        session.currentPos = 0;
      } else {
        // 1단계 전부 맞히면 3단계 최종 확인으로 이동
        session.stage = 3;
        session.queueIds = [...session.selectedIds];
        session.stageWrongIds = [];
        session.currentPos = 0;
      }
    } else if (session.stage === 2) {
      if (session.stageWrongIds.length > 0) {
        // 2단계에서 또 틀린 단어는 2단계 재반복
        session.queueIds = [...session.stageWrongIds];
        session.stageWrongIds = [];
        session.currentPos = 0;
      } else {
        session.stage = 3;
        session.queueIds = [...session.selectedIds];
        session.stageWrongIds = [];
        session.currentPos = 0;
      }
    } else if (session.stage === 3) {
      if (session.stageWrongIds.length > 0) {
        // 3단계에서 틀린 단어가 있으면 틀린 단어 재확인 후 완료
        session.queueIds = [...session.stageWrongIds];
        session.stageWrongIds = [];
        session.currentPos = 0;
      } else {
        session.finished = true;
        const today = getTodayKey();
        if (!state.historyByDate[today]) {
          state.historyByDate[today] = { studiedIds: [], testedCount: 0, correctCount: 0 };
        }
        const merged = new Set([...state.historyByDate[today].studiedIds, ...session.selectedIds]);
        state.historyByDate[today].studiedIds = [...merged];
        session.completedIds = [...session.selectedIds];
      }
    }
  }

  saveVocabState(state);
  return session;
}
