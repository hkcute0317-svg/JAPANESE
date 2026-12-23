import {
  calcAccuracy,
  getMasteryLabel,
  getTodayKey,
  addVocabItem,
  updateVocabItem,
  deleteVocabItem,
  toggleFavoriteVocab,
  queryVocabItems,
  exportVocabToCsv,
  importVocabFromCsv,
  saveVocabState
} from './vocabManager.js';
import {
  speakJapanese,
  recordVocabAnswer,
  createInfiniteRandomQueue,
  setDailyGoal,
  startDailySession,
  answerDailySessionItem
} from './vocabStudyEngine.js';

export function buildVocabStats(state) {
  const items = state.items || [];
  const totalCount = items.length;
  const totalTested = items.reduce((sum, i) => sum + Number(i.testedCount || 0), 0);
  const totalCorrect = items.reduce((sum, i) => sum + Number(i.correctCount || 0), 0);
  const overallAccuracy = totalTested > 0 ? Math.round((totalCorrect / totalTested) * 100) : 0;

  let masteredCount = 0;
  let learningCount = 0;
  let reviewNeededCount = 0;

  for (const item of items) {
    const label = getMasteryLabel(item);
    if (label === '숙달') masteredCount++;
    else if (label === '복습 필요') reviewNeededCount++;
    else learningCount++;
  }

  // 날짜별 학습량 (최근 7일)
  const last7Days = [];
  for (let offset = 6; offset >= 0; offset--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - offset);
    const key = getTodayKey(dt);
    const dayEntry = state.historyByDate?.[key] || { studiedIds: [], testedCount: 0, correctCount: 0 };
    const dayAcc = dayEntry.testedCount > 0 ? Math.round((dayEntry.correctCount / dayEntry.testedCount) * 100) : 0;
    last7Days.push({
      date: key,
      studiedCount: dayEntry.studiedIds?.length || 0,
      testedCount: dayEntry.testedCount || 0,
      accuracy: dayAcc
    });
  }

  // 카테고리별 정답률
  const categoryMap = {};
  for (const item of items) {
    const cat = item.category || '기본';
    if (!categoryMap[cat]) categoryMap[cat] = { category: cat, count: 0, tested: 0, correct: 0 };
    categoryMap[cat].count += 1;
    categoryMap[cat].tested += Number(item.testedCount || 0);
    categoryMap[cat].correct += Number(item.correctCount || 0);
  }
  const byCategory = Object.values(categoryMap).map((c) => ({
    ...c,
    accuracy: c.tested > 0 ? Math.round((c.correct / c.tested) * 100) : 0
  }));

  // 가장 많이 틀린 단어 TOP 5
  const mostWrong = [...items]
    .filter((i) => Number(i.wrongCount || 0) > 0)
    .sort((a, b) => Number(b.wrongCount || 0) - Number(a.wrongCount || 0))
    .slice(0, 5);

  return {
    totalCount,
    overallAccuracy,
    masteredCount,
    learningCount,
    reviewNeededCount,
    last7Days,
    byCategory,
    mostWrong,
    recentTests: state.recentTests || []
  };
}

export function mountVocabHub(containerEl, state) {
  let activeTab = 'list'; // list | random | daily | wrong | stats | settings
  let filter = { keyword: '', category: 'ALL', onlyFavorite: false, sortBy: 'recent' };
  let randomDirection = 'jpToKo';
  let randomQueue = createInfiniteRandomQueue(state.items, randomDirection);
  let currentRandomItem = randomQueue.next();
  let revealRandomAnswer = false;
  let randomUserInput = '';

  function render() {
    const stats = buildVocabStats(state);
    const categories = ['ALL', ...new Set(state.items.map((i) => i.category || '기본'))];
    const filteredItems = queryVocabItems(state.items, filter);
    const wrongItems = state.items.filter((i) => Number(i.wrongCount || 0) > 0);

    containerEl.innerHTML = `
      <section style="font-family:sans-serif;max-width:680px;margin:0 auto;padding:12px;">
        <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;border-bottom:2px solid #e5e7eb;">
          ${[
            ['list', '단어 목록'],
            ['random', '랜덤 시험'],
            ['daily', '하루 학습'],
            ['wrong', `오답 노트 (${wrongItems.length})`],
            ['stats', '학습 통계'],
            ['settings', '단어장 설정']
          ]
            .map(
              ([key, label]) => `
              <button data-tab="${key}" style="padding:8px 12px;border:none;border-radius:8px;cursor:pointer;white-space:nowrap;font-weight:700;background:${
                activeTab === key ? '#dc2626' : '#f3f4f6'
              };color:${activeTab === key ? '#fff' : '#111827'};">${label}</button>`
            )
            .join('')}
        </div>

        <div style="margin-top:14px;">
          ${
            activeTab === 'list'
              ? renderListTab(filteredItems, categories)
              : activeTab === 'random'
              ? renderRandomTab()
              : activeTab === 'daily'
              ? renderDailyTab()
              : activeTab === 'wrong'
              ? renderWrongTab(wrongItems)
              : activeTab === 'stats'
              ? renderStatsTab(stats)
              : renderSettingsTab()
          }
        </div>
      </section>
    `;

    bindEvents();
  }

  function renderListTab(items, categories) {
    return `
      <form id="add-vocab-form" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#eff6ff;padding:12px;border-radius:12px;margin-bottom:14px;">
        <input name="kanji" placeholder="일본어 (예: 勉強)" required style="padding:8px;border-radius:8px;border:1px solid #cbd5e1;" />
        <input name="reading" placeholder="읽기 (예: べんきょう)" required style="padding:8px;border-radius:8px;border:1px solid #cbd5e1;" />
        <input name="meaningKo" placeholder="한글 뜻 (예: 공부)" required style="padding:8px;border-radius:8px;border:1px solid #cbd5e1;" />
        <input name="category" placeholder="카테고리 (예: 일상)" style="padding:8px;border-radius:8px;border:1px solid #cbd5e1;" />
        <input name="exampleJp" placeholder="예문 (예: 日本語を勉強します。)" style="padding:8px;border-radius:8px;border:1px solid #cbd5e1;" />
        <input name="exampleKo" placeholder="해석 (예: 일본어를 공부합니다.)" style="padding:8px;border-radius:8px;border:1px solid #cbd5e1;" />
        <button type="submit" style="grid-column:1 / -1;padding:10px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">+ 단어 추가</button>
      </form>

      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
        <input id="vocab-search" value="${filter.keyword}" placeholder="검색 (단어·읽기·뜻·예문)" style="flex:1;min-width:180px;padding:8px;border-radius:8px;border:1px solid #cbd5e1;" />
        <select id="vocab-category" style="padding:8px;border-radius:8px;border:1px solid #cbd5e1;">
          ${categories.map((c) => `<option value="${c}" ${filter.category === c ? 'selected' : ''}>${c === 'ALL' ? '전체 카테고리' : c}</option>`).join('')}
        </select>
        <select id="vocab-sort" style="padding:8px;border-radius:8px;border:1px solid #cbd5e1;">
          <option value="recent" ${filter.sortBy === 'recent' ? 'selected' : ''}>최신순</option>
          <option value="accuracyAsc" ${filter.sortBy === 'accuracyAsc' ? 'selected' : ''}>정답률 낮은순</option>
          <option value="wrongDesc" ${filter.sortBy === 'wrongDesc' ? 'selected' : ''}>오답 많은순</option>
          <option value="kanjiAsc" ${filter.sortBy === 'kanjiAsc' ? 'selected' : ''}>일본어순</option>
        </select>
        <button id="toggle-fav-filter" type="button" style="padding:8px 10px;border-radius:8px;border:1px solid #f59e0b;background:${filter.onlyFavorite ? '#fef3c7' : '#fff'};cursor:pointer;">★ 즐겨찾기</button>
      </div>

      <div style="display:grid;gap:10px;">
        ${items
          .map((item) => {
            const acc = calcAccuracy(item);
            return `
              <div style="border:1px solid #e5e7eb;border-radius:12px;padding:12px;background:#fff;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <div>
                    <strong style="font-size:18px;">${item.kanji || item.reading}</strong>
                    <span style="color:#6b7280;margin-left:6px;">${item.reading} · ${item.meaningKo}</span>
                  </div>
                  <div style="display:flex;gap:6px;">
                    <button data-speak="${item.kanji || item.reading}" type="button" style="padding:4px 8px;border-radius:6px;border:1px solid #d1d5db;background:#f9fafb;cursor:pointer;">🔊</button>
                    <button data-fav="${item.id}" type="button" style="padding:4px 8px;border-radius:6px;border:1px solid #d1d5db;background:#f9fafb;cursor:pointer;">${item.isFavorite ? '★' : '☆'}</button>
                    <button data-del="${item.id}" type="button" style="padding:4px 8px;border-radius:6px;border:1px solid #fecaca;background:#fef2f2;color:#dc2626;cursor:pointer;">삭제</button>
                  </div>
                </div>
                ${item.exampleJp ? `<div style="margin-top:6px;font-size:13px;color:#374151;">${item.exampleJp} <span style="color:#6b7280;">(${item.exampleKo || ''})</span></div>` : ''}
                <div style="margin-top:8px;font-size:12px;color:#4b5563;display:flex;gap:12px;flex-wrap:wrap;">
                  <span>정답률 <b>${acc}%</b></span>
                  <span>시험 ${item.testedCount}회</span>
                  <span>정답 ${item.correctCount}회</span>
                  <span>오답 ${item.wrongCount}회</span>
                  <span>[${getMasteryLabel(item)}]</span>
                </div>
              </div>
            `;
          })
          .join('') || '<p style="color:#6b7280;">조건에 맞는 단어가 없습니다.</p>'}
      </div>
    `;
  }

  function renderRandomTab() {
    if (!currentRandomItem) {
      return '<p>등록된 단어가 없습니다. 먼저 단어를 추가해 주세요.</p>';
    }
    const promptText = randomDirection === 'jpToKo' ? currentRandomItem.kanji || currentRandomItem.reading : currentRandomItem.meaningKo;
    const answerText =
      randomDirection === 'jpToKo'
        ? `${currentRandomItem.meaningKo} (${currentRandomItem.reading})`
        : `${currentRandomItem.kanji || currentRandomItem.reading} (${currentRandomItem.reading})`;

    return `
      <div style="border:1px solid #e5e7eb;border-radius:14px;padding:18px;background:#fff;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <select id="random-dir" style="padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;">
            <option value="jpToKo" ${randomDirection === 'jpToKo' ? 'selected' : ''}>일본어 → 한국어</option>
            <option value="koToJp" ${randomDirection === 'koToJp' ? 'selected' : ''}>한국어 → 일본어</option>
          </select>
          <button id="random-speak" type="button" style="padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#f9fafb;cursor:pointer;">🔊 발음 듣기</button>
        </div>
        <div style="text-align:center;padding:24px 10px;">
          <div style="font-size:28px;font-weight:800;">${promptText}</div>
          <input id="random-input" value="${randomUserInput}" placeholder="답안을 입력해 보세요" style="margin-top:14px;width:100%;max-width:320px;padding:10px;border-radius:8px;border:1px solid #cbd5e1;text-align:center;" />
          <div style="margin-top:12px;">
            <button id="reveal-random" type="button" style="padding:8px 14px;border-radius:8px;border:1px solid #2563eb;background:#eff6ff;color:#1d4ed8;font-weight:700;cursor:pointer;">정답 확인</button>
          </div>
          ${revealRandomAnswer ? `<div style="margin-top:14px;font-size:18px;font-weight:700;color:#dc2626;">${answerText}</div>` : ''}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
          <button id="random-wrong" type="button" style="padding:12px;border:none;border-radius:10px;background:#fee2e2;color:#b91c1c;font-weight:700;cursor:pointer;">오답 처리</button>
          <button id="random-correct" type="button" style="padding:12px;border:none;border-radius:10px;background:#dbeafe;color:#1d4ed8;font-weight:700;cursor:pointer;">정답 처리</button>
        </div>
      </div>
    `;
  }

  function renderDailyTab() {
    const session = state.dailySession;
    const currentId = session && !session.finished ? session.queueIds[session.currentPos] : null;
    const currentWord = state.items.find((i) => i.id === currentId);

    return `
      <div style="border:1px solid #e5e7eb;border-radius:14px;padding:16px;background:#fff;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
          <label style="font-weight:700;">
            하루 학습 단어 수:
            <input id="daily-goal-input" type="number" min="1" max="100" value="${state.dailyGoal || 10}" style="width:68px;padding:6px;border-radius:6px;border:1px solid #cbd5e1;margin-left:6px;" />개
          </label>
          <button id="start-daily-btn" type="button" style="padding:8px 14px;border:none;border-radius:8px;background:#dc2626;color:#fff;font-weight:700;cursor:pointer;">
            ${session && !session.finished ? '새 묶음 다시 시작' : '하루 학습 시작'}
          </button>
        </div>
        <p style="font-size:12px;color:#6b7280;margin-top:-6px;margin-bottom:14px;">※ 목표 수를 바꿔도 현재 진행 중인 학습 묶음은 유지되고, 다음 묶음부터 적용됩니다.</p>

        ${
          !session
            ? '<p style="color:#4b5563;">정답률이 낮고 오늘 아직 학습하지 않은 단어를 우선으로 뽑아 3단계 반복 학습을 시작합니다.</p>'
            : session.finished
            ? `<div style="padding:16px;background:#eff6ff;border-radius:10px;font-weight:700;color:#1d4ed8;">오늘 선택한 ${session.completedIds.length}개 단어의 3단계 학습을 완료했습니다!</div>`
            : `
              <div style="font-size:13px;color:#374151;margin-bottom:10px;">
                <b>${session.stage}단계</b> (${session.stage === 1 ? '전체 학습' : session.stage === 2 ? '오답 복습' : '최종 확인'}) · 진행 ${session.currentPos + 1} / ${session.queueIds.length}
              </div>
              ${
                currentWord
                  ? `
                  <div style="text-align:center;padding:20px;border:1px dashed #cbd5e1;border-radius:12px;">
                    <div style="font-size:26px;font-weight:800;">${currentWord.kanji || currentWord.reading}</div>
                    <div style="color:#6b7280;margin-top:4px;">${currentWord.reading} · ${currentWord.meaningKo}</div>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px;">
                      <button id="daily-wrong" type="button" style="padding:10px;border:none;border-radius:8px;background:#fee2e2;color:#b91c1c;font-weight:700;cursor:pointer;">틀림</button>
                      <button id="daily-correct" type="button" style="padding:10px;border:none;border-radius:8px;background:#dbeafe;color:#1d4ed8;font-weight:700;cursor:pointer;">맞힘</button>
                    </div>
                  </div>`
                  : ''
              }
            `
        }
      </div>
    `;
  }

  function renderWrongTab(wrongItems) {
    return `
      <div style="display:grid;gap:10px;">
        ${
          wrongItems.length
            ? wrongItems
                .map(
                  (item) => `
                  <div style="border:1px solid #fecaca;background:#fff;border-radius:12px;padding:12px;display:flex;justify-content:space-between;align-items:center;">
                    <div>
                      <b>${item.kanji || item.reading}</b> (${item.reading}) — ${item.meaningKo}
                    </div>
                    <div style="font-size:13px;color:#dc2626;font-weight:700;">오답 ${item.wrongCount}회 · 정답률 ${calcAccuracy(item)}%</div>
                  </div>`
                )
                .join('')
            : '<p style="color:#6b7280;">누적 오답 단어가 없습니다.</p>'
        }
      </div>
    `;
  }

  function renderStatsTab(stats) {
    return `
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:14px;">
        <div style="padding:12px;border-radius:12px;background:#f9fafb;border:1px solid #e5e7eb;">등록 단어: <b>${stats.totalCount}</b></div>
        <div style="padding:12px;border-radius:12px;background:#f9fafb;border:1px solid #e5e7eb;">전체 정답률: <b>${stats.overallAccuracy}%</b></div>
        <div style="padding:12px;border-radius:12px;background:#f9fafb;border:1px solid #e5e7eb;">숙달 단어: <b>${stats.masteredCount}</b></div>
        <div style="padding:12px;border-radius:12px;background:#f9fafb;border:1px solid #e5e7eb;">복습 필요: <b>${stats.reviewNeededCount}</b></div>
      </div>

      <div style="border:1px solid #e5e7eb;border-radius:12px;padding:12px;background:#fff;margin-bottom:12px;">
        <div style="font-weight:700;margin-bottom:8px;">최근 7일 학습량 & 정답률</div>
        ${stats.last7Days
          .map(
            (d) => `
            <div style="display:flex;align-items:center;gap:8px;font-size:12px;margin-bottom:6px;">
              <span style="width:76px;">${d.date.slice(5)}</span>
              <div style="flex:1;background:#f3f4f6;border-radius:6px;overflow:hidden;height:14px;">
                <div style="width:${Math.min(100, d.testedCount * 5)}%;background:#2563eb;height:100%;"></div>
              </div>
              <span>시험 ${d.testedCount} · 정답률 ${d.accuracy}%</span>
            </div>`
          )
          .join('')}
      </div>

      <div style="border:1px solid #e5e7eb;border-radius:12px;padding:12px;background:#fff;">
        <div style="font-weight:700;margin-bottom:8px;">카테고리별 정답률</div>
        ${stats.byCategory
          .map((c) => `<div style="font-size:13px;margin-bottom:4px;">${c.category}: <b>${c.accuracy}%</b> (${c.count}단어)</div>`)
          .join('')}
      </div>
    `;
  }

  function renderSettingsTab() {
    return `
      <div style="border:1px solid #e5e7eb;border-radius:12px;padding:14px;background:#fff;display:grid;gap:12px;">
        <label style="display:flex;align-items:center;gap:8px;font-weight:700;">
          <input id="auto-speak-toggle" type="checkbox" ${state.autoSpeak ? 'checked' : ''} />
          시험 시 일본어 자동 발음 재생
        </label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button id="export-csv-btn" type="button" style="padding:8px 12px;border-radius:8px;border:1px solid #2563eb;background:#eff6ff;color:#1d4ed8;font-weight:700;cursor:pointer;">CSV 내보내기</button>
          <label style="padding:8px 12px;border-radius:8px;border:1px solid #16a34a;background:#f0fdf4;color:#15803d;font-weight:700;cursor:pointer;">
            CSV 가져오기
            <input id="import-csv-input" type="file" accept=".csv,text/csv" style="display:none;" />
          </label>
        </div>
      </div>
    `;
  }

  function bindEvents() {
    containerEl.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        render();
      });
    });

    const addForm = containerEl.querySelector('#add-vocab-form');
    if (addForm) {
      addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(addForm);
        try {
          addVocabItem(state, Object.fromEntries(fd.entries()));
          render();
        } catch (err) {
          alert(err.message);
        }
      });
    }

    containerEl.querySelector('#vocab-search')?.addEventListener('input', (e) => {
      filter.keyword = e.target.value;
      render();
    });
    containerEl.querySelector('#vocab-category')?.addEventListener('change', (e) => {
      filter.category = e.target.value;
      render();
    });
    containerEl.querySelector('#vocab-sort')?.addEventListener('change', (e) => {
      filter.sortBy = e.target.value;
      render();
    });
    containerEl.querySelector('#toggle-fav-filter')?.addEventListener('click', () => {
      filter.onlyFavorite = !filter.onlyFavorite;
      render();
    });

    containerEl.querySelectorAll('[data-speak]').forEach((btn) => {
      btn.addEventListener('click', () => speakJapanese(btn.dataset.speak, true));
    });
    containerEl.querySelectorAll('[data-fav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleFavoriteVocab(state, btn.dataset.fav);
        render();
      });
    });
    containerEl.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deleteVocabItem(state, btn.dataset.del);
        render();
      });
    });

    containerEl.querySelector('#random-dir')?.addEventListener('change', (e) => {
      randomDirection = e.target.value;
      randomQueue = createInfiniteRandomQueue(state.items, randomDirection);
      currentRandomItem = randomQueue.next();
      revealRandomAnswer = false;
      randomUserInput = '';
      render();
    });
    containerEl.querySelector('#random-speak')?.addEventListener('click', () => {
      speakJapanese(currentRandomItem?.kanji || currentRandomItem?.reading, true);
    });
    containerEl.querySelector('#random-input')?.addEventListener('input', (e) => {
      randomUserInput = e.target.value;
    });
    containerEl.querySelector('#reveal-random')?.addEventListener('click', () => {
      revealRandomAnswer = true;
      render();
    });
    const handleRandomGrade = (isCorrect) => {
      if (!currentRandomItem) return;
      recordVocabAnswer(state, currentRandomItem.id, isCorrect, 'random');
      currentRandomItem = randomQueue.next();
      revealRandomAnswer = false;
      randomUserInput = '';
      render();
    };
    containerEl.querySelector('#random-correct')?.addEventListener('click', () => handleRandomGrade(true));
    containerEl.querySelector('#random-wrong')?.addEventListener('click', () => handleRandomGrade(false));

    containerEl.querySelector('#daily-goal-input')?.addEventListener('change', (e) => {
      setDailyGoal(state, e.target.value);
    });
    containerEl.querySelector('#start-daily-btn')?.addEventListener('click', () => {
      startDailySession(state);
      render();
    });
    const session = state.dailySession;
    const currentId = session && !session.finished ? session.queueIds[session.currentPos] : null;
    containerEl.querySelector('#daily-correct')?.addEventListener('click', () => {
      answerDailySessionItem(state, currentId, true);
      render();
    });
    containerEl.querySelector('#daily-wrong')?.addEventListener('click', () => {
      answerDailySessionItem(state, currentId, false);
      render();
    });

    containerEl.querySelector('#auto-speak-toggle')?.addEventListener('change', (e) => {
      state.autoSpeak = e.target.checked;
      saveVocabState(state);
    });
    containerEl.querySelector('#export-csv-btn')?.addEventListener('click', () => {
      const csv = exportVocabToCsv(state.items);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'nihongo_vocab.csv';
      a.click();
      URL.revokeObjectURL(url);
    });
    containerEl.querySelector('#import-csv-input')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      const count = importVocabFromCsv(state, text);
      alert(`${count}개 단어를 가져왔습니다.`);
      render();
    });
  }

  render();
}
