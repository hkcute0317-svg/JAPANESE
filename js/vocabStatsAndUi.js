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
  let activeTab = 'list';
  let editingId = null;
  let dailyRevealAnswer = false;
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
      <div class="nj-vh-tabs">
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
            <button type="button" data-tab="${key}" class="nj-vh-tab ${activeTab === key ? 'is-active' : ''}">${label}</button>`
          )
          .join('')}
      </div>

      <div class="nj-vh-panel">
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
    `;

    bindEvents();
  }

  function renderListTab(items, categories) {
    return `
      <form id="add-vocab-form" class="nj-vh-form">
        <input name="kanji" class="nj-vh-input" placeholder="일본어 (예: 勉強)" required />
        <input name="reading" class="nj-vh-input" placeholder="읽기 (예: べんきょう)" required />
        <input name="meaningKo" class="nj-vh-input" placeholder="한글 뜻 (예: 공부)" required />
        <input name="category" class="nj-vh-input" placeholder="카테고리 (예: 일상)" />
        <input name="exampleJp" class="nj-vh-input" placeholder="예문 (예: 日本語を勉強します。)" />
        <input name="exampleKo" class="nj-vh-input" placeholder="해석 (예: 일본어를 공부합니다.)" />
        <button type="submit" class="nj-vh-btn nj-vh-btn-primary">+ 단어 추가</button>
      </form>

      <div class="nj-vh-toolbar">
        <input id="vocab-search" class="nj-vh-input" value="${filter.keyword}" placeholder="검색 (단어·읽기·뜻·예문)" />
        <select id="vocab-category" class="nj-vh-select">
          ${categories.map((c) => `<option value="${c}" ${filter.category === c ? 'selected' : ''}>${c === 'ALL' ? '전체 카테고리' : c}</option>`).join('')}
        </select>
        <select id="vocab-sort" class="nj-vh-select">
          <option value="recent" ${filter.sortBy === 'recent' ? 'selected' : ''}>최신순</option>
          <option value="accuracyAsc" ${filter.sortBy === 'accuracyAsc' ? 'selected' : ''}>정답률 낮은순</option>
          <option value="wrongDesc" ${filter.sortBy === 'wrongDesc' ? 'selected' : ''}>오답 많은순</option>
          <option value="kanjiAsc" ${filter.sortBy === 'kanjiAsc' ? 'selected' : ''}>일본어순</option>
        </select>
        <button id="toggle-fav-filter" type="button" class="nj-vh-btn nj-vh-btn-outline nj-vh-btn-fav ${filter.onlyFavorite ? 'is-on' : ''}">★ 즐겨찾기</button>
      </div>

      <div class="nj-vh-list">
        ${
          items
            .map((item) => {
              const acc = calcAccuracy(item);
              return `
                <article class="nj-vh-card">
                  <div class="nj-vh-item-top">
                    <div>
                      <span class="nj-vh-word">${item.kanji || item.reading}</span>
                      <span class="nj-vh-sub">${item.reading} · ${item.meaningKo}</span>
                      <span class="nj-vh-badge">${item.category || '기본'}</span>
                    </div>
                    <div class="nj-vh-actions">
                      <button type="button" data-speak="${item.kanji || item.reading}" class="nj-vh-icon-btn">🔊</button>
                      <button type="button" data-fav="${item.id}" class="nj-vh-icon-btn">${item.isFavorite ? '★' : '☆'}</button>
                      <button type="button" data-edit="${item.id}" class="nj-vh-icon-btn">
                        수정
                      </button>
                      <button type="button" data-del="${item.id}" class="nj-vh-icon-btn nj-vh-btn-soft-red">
                        삭제
                      </button>
                    </div>
                  </div>
                  ${item.exampleJp ? `<div class="nj-vh-example">${item.exampleJp}<br/><span class="nj-vh-sub">${item.exampleKo || ''}</span></div>` : ''}
                  <div class="nj-vh-meta">
                    <span>정답률 <b>${acc}%</b></span>
                    <span>시험 <b>${item.testedCount}</b>회</span>
                    <span>정답 <b>${item.correctCount}</b>회</span>
                    <span>오답 <b>${item.wrongCount}</b>회</span>
                    <span>상태 <b>${getMasteryLabel(item)}</b></span>
                  </div>
                </article>
              `;
            })
            .join('') || '<div class="nj-vh-empty">조건에 맞는 단어가 없습니다.</div>'
        }
      </div>
    `;
  }

  function renderRandomTab() {
    if (!currentRandomItem) {
      return '<div class="nj-vh-card nj-vh-empty">등록된 단어가 없습니다. 먼저 단어를 추가해 주세요.</div>';
    }
    const promptText = randomDirection === 'jpToKo' ? currentRandomItem.kanji || currentRandomItem.reading : currentRandomItem.meaningKo;
    const answerText =
      randomDirection === 'jpToKo'
        ? `${currentRandomItem.meaningKo} (${currentRandomItem.reading})`
        : `${currentRandomItem.kanji || currentRandomItem.reading} (${currentRandomItem.reading})`;

    return `
      <div class="nj-vh-card">
        <div class="nj-vh-quiz-head">
          <select id="random-dir" class="nj-vh-select" style="width:auto;">
            <option value="jpToKo" ${randomDirection === 'jpToKo' ? 'selected' : ''}>일본어 → 한국어</option>
            <option value="koToJp" ${randomDirection === 'koToJp' ? 'selected' : ''}>한국어 → 일본어</option>
          </select>
          <button id="random-speak" type="button" class="nj-vh-btn nj-vh-btn-outline">🔊 발음 듣기</button>
        </div>

        <div class="nj-vh-quiz-stage">
          <div class="nj-vh-prompt">${promptText}</div>
          <input id="random-input" class="nj-vh-input" value="${randomUserInput}" placeholder="답안을 입력해 보세요" style="max-width:320px;margin-top:14px;text-align:center;" />
          <div style="margin-top:12px;">
            <button id="reveal-random" type="button" class="nj-vh-btn nj-vh-btn-soft-blue">정답 확인</button>
          </div>
          ${revealRandomAnswer ? `<div class="nj-vh-answer-reveal">${answerText}</div>` : ''}
        </div>

        <div class="nj-vh-grade-grid">
          <button id="random-wrong" type="button" class="nj-vh-btn nj-vh-btn-soft-red">오답 처리</button>
          <button id="random-correct" type="button" class="nj-vh-btn nj-vh-btn-soft-blue">정답 처리</button>
        </div>
      </div>
    `;
  }

  function renderDailyTab() {
    const session = state.dailySession;
    const currentId = session && !session.finished ? session.queueIds[session.currentPos] : null;
    const currentWord = state.items.find((i) => i.id === currentId);

    return `
      <div class="nj-vh-card">
        <div class="nj-vh-quiz-head">
          <label class="nj-vh-meta" style="margin:0;font-size:14px;">
            <b>하루 학습 단어 수</b>
            <input id="daily-goal-input" type="number" min="10" max="50" step="1" value="${state.dailyGoal || 10}" class="nj-vh-input" style="width:74px;padding:6px 8px;" />
            <span>개</span>
          </label>
          <button id="start-daily-btn" type="button" class="nj-vh-btn nj-vh-btn-red">
            ${session && !session.finished ? '새 묶음 다시 시작' : '하루 학습 시작'}
          </button>
        </div>
        <p class="nj-vh-sub" style="margin:0 0 12px 0;">목표 수를 변경해도 현재 진행 중인 묶음은 유지되고, 다음 묶음부터 적용됩니다.</p>

        ${
          !session
            ? '<div class="nj-vh-empty">정답률이 낮고 오늘 아직 학습하지 않은 단어를 우선으로 3단계 반복을 시작합니다.</div>'
            : session.finished
            ? `<div class="nj-vh-answer-reveal" style="background:#dbeafe;color:#1d4ed8;">오늘 선택한 ${session.completedIds.length}개 단어의 3단계 학습을 완료했습니다!</div>`
            : `
              <div class="nj-vh-meta" style="margin-bottom:10px;">
                <span><b>${session.stage}단계</b> (${session.stage === 1 ? '전체 학습' : session.stage === 2 ? '오답 복습' : '최종 확인'})</span>
                <span>진행 <b>${session.currentPos + 1} / ${session.queueIds.length}</b></span>
              </div>
              ${
                currentWord
                  ? `
                  <div class="nj-vh-quiz-stage">
                    <div class="nj-vh-prompt">${currentWord.kanji || currentWord.reading}</div>
                    <button
                      id="reveal-daily"
                      type="button"
                      class="nj-vh-btn nj-vh-btn-soft-blue"
                      style="margin-top:14px;"
                    >
                      정답 확인
                    </button>

                    ${dailyRevealAnswer ? `
                      <div class="nj-vh-answer-reveal">
                        ${currentWord.reading} · ${currentWord.meaningKo}
                      </div>

                      <div class="nj-vh-grade-grid">
                        <button id="daily-wrong" type="button"
                          class="nj-vh-btn nj-vh-btn-soft-red">
                          틀림
                        </button>

                        <button id="daily-correct" type="button"
                          class="nj-vh-btn nj-vh-btn-soft-blue">
                          맞힘
                        </button>
                      </div>
                    ` : ''}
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
      <div class="nj-vh-list">
        ${
          wrongItems
            .map(
              (item) => `
              <div class="nj-vh-card nj-vh-item-top" style="border-color:#fecaca;">
                <div>
                  <span class="nj-vh-word" style="font-size:18px;">${item.kanji || item.reading}</span>
                  <span class="nj-vh-sub">${item.reading} · ${item.meaningKo}</span>
                </div>
                <div class="nj-vh-meta" style="margin:0;">
                  <span style="color:#dc2626;font-weight:700;">오답 ${item.wrongCount}회</span>
                  <span>정답률 <b>${calcAccuracy(item)}%</b></span>
                </div>
              </div>`
            )
            .join('') || '<div class="nj-vh-card nj-vh-empty">누적 오답 단어가 없습니다.</div>'
        }
      </div>
    `;
  }

  function renderStatsTab(stats) {
    return `
      <div class="nj-vh-stats-grid">
        <div class="nj-vh-stat-box">
          <div class="nj-vh-stat-label">등록 단어</div>
          <div class="nj-vh-stat-value">${stats.totalCount}</div>
        </div>
        <div class="nj-vh-stat-box">
          <div class="nj-vh-stat-label">전체 정답률</div>
          <div class="nj-vh-stat-value">${stats.overallAccuracy}%</div>
        </div>
        <div class="nj-vh-stat-box">
          <div class="nj-vh-stat-label">숙달 단어</div>
          <div class="nj-vh-stat-value">${stats.masteredCount}</div>
        </div>
        <div class="nj-vh-stat-box">
          <div class="nj-vh-stat-label">복습 필요</div>
          <div class="nj-vh-stat-value" style="color:#e11d48;">${stats.reviewNeededCount}</div>
        </div>
      </div>

      <div class="nj-vh-card" style="margin-bottom:12px;">
        <div class="nj-vh-stat-label" style="margin-bottom:10px;">최근 7일 학습량 & 정답률</div>
        ${stats.last7Days
          .map(
            (d) => `
            <div class="nj-vh-bar-row">
              <span style="width:46px;font-weight:700;">${d.date.slice(5)}</span>
              <div class="nj-vh-bar-track">
                <div class="nj-vh-bar-fill" style="width:${Math.min(100, d.testedCount * 5)}%;"></div>
              </div>
              <span style="white-space:nowrap;">${d.testedCount}회 · ${d.accuracy}%</span>
            </div>`
          )
          .join('')}
      </div>

      <div class="nj-vh-card">
        <div class="nj-vh-stat-label" style="margin-bottom:8px;">카테고리별 정답률</div>
        ${stats.byCategory
          .map(
            (c) => `
            <div class="nj-vh-meta" style="margin:0 0 6px 0;justify-content:space-between;">
              <span><b>${c.category}</b> (${c.count}단어)</span>
              <span>정답률 <b>${c.accuracy}%</b></span>
            </div>`
          )
          .join('')}
      </div>
    `;
  }

  function renderSettingsTab() {
    return `
      <div class="nj-vh-card" style="display:grid;gap:14px;">
        <label class="nj-vh-meta" style="margin:0;font-size:14px;">
          <input id="auto-speak-toggle" type="checkbox" ${state.autoSpeak ? 'checked' : ''} />
          <b>시험 시 일본어 자동 발음 재생</b>
        </label>
        <div class="nj-vh-toolbar" style="margin:0;">
          <button id="export-csv-btn" type="button" class="nj-vh-btn nj-vh-btn-soft-blue">CSV 내보내기</button>
          <label class="nj-vh-btn nj-vh-btn-outline" style="cursor:pointer;">
            CSV 가져오기
            <input id="import-csv-input" type="file" accept=".csv,text/csv" style="display:none;" />
          </label>
        </div>
      </div>
    `;
  }

  function bindListEvents(root) {
    root.querySelectorAll('[data-speak]').forEach((btn) => {
      btn.addEventListener('click', () => speakJapanese(btn.dataset.speak, true));
    });
    root.querySelectorAll('[data-fav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleFavoriteVocab(state, btn.dataset.fav);
        render();
      });
    });
    root.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.items.find((v) => v.id === btn.dataset.edit);
        if (!item) return;

        editingId = item.id;

        const kanji = prompt('일본어', item.kanji || '');
        if (kanji === null) {
          editingId = null;
          return;
        }

        const reading = prompt('읽기', item.reading || '');
        if (reading === null) {
          editingId = null;
          return;
        }

        const meaningKo = prompt('뜻', item.meaningKo || '');
        if (meaningKo === null) {
          editingId = null;
          return;
        }

        const category = prompt('카테고리', item.category || '');
        if (category === null) {
          editingId = null;
          return;
        }

        const exampleJp = prompt('예문', item.exampleJp || '');
        if (exampleJp === null) {
          editingId = null;
          return;
        }

        const exampleKo = prompt('예문 해석', item.exampleKo || '');
        if (exampleKo === null) {
          editingId = null;
          return;
        }

        updateVocabItem(state, item.id, {
          kanji,
          reading,
          meaningKo,
          category,
          exampleJp,
          exampleKo
        });

        editingId = null;
        render();
      });
    });
    root.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!confirm('이 단어를 삭제할까요?')) return;
        deleteVocabItem(state, btn.dataset.del);
        render();
      });
    });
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
      const next = document.createElement('div');
      next.innerHTML = renderListTab(queryVocabItems(state.items, filter), []);
      const list = containerEl.querySelector('.nj-vh-list');
      list.innerHTML = next.querySelector('.nj-vh-list').innerHTML;
      bindListEvents(list);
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

    bindListEvents(containerEl);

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
      dailyRevealAnswer = false;
      startDailySession(state);
      render();
    });
    containerEl.querySelector('#reveal-daily')?.addEventListener('click', () => {
      dailyRevealAnswer = true;
      render();
    });
    const session = state.dailySession;
    const currentId = session && !session.finished ? session.queueIds[session.currentPos] : null;
    containerEl.querySelector('#daily-correct')?.addEventListener('click', () => {
      dailyRevealAnswer = false;
      answerDailySessionItem(state, currentId, true);
      render();
    });
    containerEl.querySelector('#daily-wrong')?.addEventListener('click', () => {
      dailyRevealAnswer = false;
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

  return {
    openTab(tab) {
      activeTab = tab;
      render();
    }
  };
}
