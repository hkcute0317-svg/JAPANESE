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
  let adding = false;
  let limit = 30;
  let dailyRevealAnswer = false;
  let filter = { keyword: '', category: 'ALL', onlyFavorite: false, sortBy: 'recent' };
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  let randomDirection = 'jpToKo';
  let randomQueue = createInfiniteRandomQueue(state.items, randomDirection);
  let currentRandomItem = randomQueue.next();
  let revealRandomAnswer = false;
  let randomUserInput = '';

  function render() {
    const stats = buildVocabStats(state);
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
            ? renderListTab(filteredItems)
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

  function wordForm(id, item) {
    const field = (name, label, value, hint) => `
      <label class="nj-vh-field">
        <span>${label}</span>
        <input name="${name}" class="nj-vh-input${name === 'meaningKo' ? '' : ' jp'}" value="${esc(value)}" placeholder="${hint}" autocomplete="off" />
      </label>`;
    return `
      <form id="${id}" class="nj-vh-card nj-vh-form">
        ${field('kanji', '일본어', item.kanji, '예: 勉強')}
        ${field('reading', '읽기 (한자일 때)', item.reading, '예: べんきょう')}
        ${field('meaningKo', '뜻', item.meaningKo, '예: 공부')}
        <div class="nj-vh-form-actions">
          <button type="button" data-cancel class="btn btn-outline">취소</button>
          <button type="submit" class="btn btn-primary">${id === 'add-vocab-form' ? '추가하기' : '저장'}</button>
        </div>
      </form>`;
  }

  function wordCard(item) {
    if (item.id === editingId) return wordForm('edit-vocab-form', item);
    const word = item.kanji || item.reading;
    const tested = Number(item.testedCount || 0);
    return `
      <article class="nj-vh-card nj-vh-item">
        <div class="nj-vh-item-top">
          <div class="nj-vh-item-text">
            <div class="nj-vh-word jp">${esc(word)}</div>
            ${item.reading && item.reading !== word ? `<div class="nj-vh-reading jp">${esc(item.reading)}</div>` : ''}
            <div class="nj-vh-mean">${esc(item.meaningKo)}</div>
          </div>
          <div class="nj-vh-actions">
            <button type="button" data-speak="${esc(item.reading || word)}" class="nj-vh-icon-btn" aria-label="발음 듣기">${ICON.sound}</button>
            <button type="button" data-fav="${esc(item.id)}" class="nj-vh-icon-btn${item.isFavorite ? ' is-on' : ''}" aria-label="즐겨찾기" aria-pressed="${Boolean(item.isFavorite)}">${item.isFavorite ? '★' : '☆'}</button>
          </div>
        </div>
        <div class="nj-vh-item-foot">
          <span>${tested ? `${getMasteryLabel(item)} · 정답률 ${calcAccuracy(item)}%` : '아직 시험 전'}</span>
          <span>
            <button type="button" data-edit="${esc(item.id)}" class="nj-vh-link">수정</button>
            <button type="button" data-del="${esc(item.id)}" class="nj-vh-link">삭제</button>
          </span>
        </div>
      </article>`;
  }

  function renderWordList(items) {
    if (!items.length) return '<div class="nj-vh-empty">조건에 맞는 단어가 없습니다.</div>';
    return items.slice(0, limit).map(wordCard).join('') +
      (items.length > limit ? `<button type="button" data-more class="btn btn-outline btn-block">더 보기 (${items.length - limit}개 남음)</button>` : '');
  }

  function renderListTab(items) {
    return `
      ${adding
        ? wordForm('add-vocab-form', {})
        : '<button type="button" id="open-add" class="btn btn-primary btn-block nj-vh-add">+ 단어 추가</button>'}

      <input id="vocab-search" class="nj-vh-input nj-vh-search" value="${esc(filter.keyword)}" placeholder="단어·읽기·뜻 검색" />
      <div class="nj-vh-toolbar">
        <select id="vocab-sort" class="nj-vh-select" aria-label="정렬">
          <option value="recent" ${filter.sortBy === 'recent' ? 'selected' : ''}>최신순</option>
          <option value="accuracyAsc" ${filter.sortBy === 'accuracyAsc' ? 'selected' : ''}>정답률 낮은순</option>
          <option value="wrongDesc" ${filter.sortBy === 'wrongDesc' ? 'selected' : ''}>오답 많은순</option>
          <option value="kanjiAsc" ${filter.sortBy === 'kanjiAsc' ? 'selected' : ''}>일본어순</option>
        </select>
        <button id="toggle-fav-filter" type="button" class="nj-vh-btn nj-vh-btn-outline nj-vh-btn-fav ${filter.onlyFavorite ? 'is-on' : ''}" aria-pressed="${filter.onlyFavorite}">★ 즐겨찾기</button>
        <span class="nj-vh-count">${items.length}개</span>
      </div>

      <div class="nj-vh-list">${renderWordList(items)}</div>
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
          <div class="nj-vh-prompt jp">${esc(promptText)}</div>
          <input id="random-input" class="nj-vh-input" value="${esc(randomUserInput)}" placeholder="답안을 입력해 보세요" style="max-width:320px;margin-top:14px;text-align:center;" />
          <div style="margin-top:12px;">
            <button id="reveal-random" type="button" class="nj-vh-btn nj-vh-btn-soft-blue">정답 확인</button>
          </div>
          ${revealRandomAnswer ? `<div class="nj-vh-answer-reveal">${esc(answerText)}</div>` : ''}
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
    // 삭제한 단어는 진행 중인 묶음에서 뺀다
    while (session && !session.finished && !state.items.some((i) => i.id === session.queueIds[session.currentPos])) {
      session.queueIds.splice(session.currentPos, 1);
      if (session.currentPos >= session.queueIds.length) session.finished = true;
    }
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
            ? `<div class="nj-vh-answer-reveal" style="background:var(--secondary-soft);color:var(--secondary-dark);">오늘 선택한 ${session.completedIds.length}개 단어의 3단계 학습을 완료했습니다!</div>`
            : `
              <div class="nj-vh-meta" style="margin-bottom:10px;">
                <span><b>${session.stage}단계</b> (${session.stage === 1 ? '전체 학습' : session.stage === 2 ? '오답 복습' : '최종 확인'})</span>
                <span>진행 <b>${session.currentPos + 1} / ${session.queueIds.length}</b></span>
              </div>
              ${
                currentWord
                  ? `
                  <div class="nj-vh-quiz-stage">
                    <div class="nj-vh-prompt jp">${esc(currentWord.kanji || currentWord.reading)}</div>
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
                        ${esc(currentWord.reading)} · ${esc(currentWord.meaningKo)}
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
              <div class="nj-vh-card nj-vh-item-top" >
                <div>
                  <span class="nj-vh-word jp">${esc(item.kanji || item.reading)}</span>
                  <div class="nj-vh-sub">${esc(item.reading && item.reading !== (item.kanji || item.reading) ? `${item.reading} · ` : '')}${esc(item.meaningKo)}</div>
                </div>
                <div class="nj-vh-meta" style="margin:0;">
                  <span style="color:var(--primary-dark);font-weight:700;">오답 ${item.wrongCount}회</span>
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
          <div class="nj-vh-stat-value" style="color:var(--primary);">${stats.reviewNeededCount}</div>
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

  function readForm(form) {
    const data = Object.fromEntries([...new FormData(form).entries()].map(([k, v]) => [k, v.trim()]));
    if (!data.kanji) data.kanji = data.reading;
    if (!data.kanji || !data.meaningKo) throw new Error('일본어와 뜻을 입력해 주세요.');
    // 가나로만 된 단어는 읽기를 따로 적지 않아도 된다
    if (!data.reading && /^[ぁ-ヿー\s]+$/.test(data.kanji)) data.reading = data.kanji;
    return data;
  }

  function bindForm(root, selector, save) {
    const form = root.querySelector(selector);
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        save(readForm(form));
        render();
      } catch (err) {
        showToast(err.message);
      }
    });
    form.querySelector('[data-cancel]').addEventListener('click', () => {
      adding = false;
      editingId = null;
      render();
    });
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
        editingId = btn.dataset.edit;
        adding = false;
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
    root.querySelector('[data-more]')?.addEventListener('click', () => {
      limit += 30;
      render();
    });
    bindForm(root, '#edit-vocab-form', (data) => {
      updateVocabItem(state, editingId, data);
      editingId = null;
    });
  }

  function bindEvents() {
    containerEl.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        adding = false;
        editingId = null;
        if (activeTab === 'random') {
          // 추가·삭제한 단어가 반영되도록 다시 섞는다
          randomQueue = createInfiniteRandomQueue(state.items, randomDirection);
          currentRandomItem = randomQueue.next();
          revealRandomAnswer = false;
          randomUserInput = '';
        }
        render();
      });
    });

    containerEl.querySelector('#open-add')?.addEventListener('click', () => {
      adding = true;
      editingId = null;
      render();
      containerEl.querySelector('#add-vocab-form input')?.focus();
    });
    bindForm(containerEl, '#add-vocab-form', (data) => {
      addVocabItem(state, data);
      adding = false;
      Object.assign(filter, { keyword: '', onlyFavorite: false, sortBy: 'recent' });
      showToast('단어를 추가했습니다.');
    });

    containerEl.querySelector('#vocab-search')?.addEventListener('input', (e) => {
      filter.keyword = e.target.value;
      limit = 30;
      const items = queryVocabItems(state.items, filter);
      const list = containerEl.querySelector('.nj-vh-list');
      list.innerHTML = renderWordList(items);
      containerEl.querySelector('.nj-vh-count').textContent = `${items.length}개`;
      bindListEvents(list);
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
