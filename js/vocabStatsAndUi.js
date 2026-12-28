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

// 단어장 시험 + 레슨에서 푼 기록을 합친다
function withRecord(item) {
  const r = window.NJLessonRecord?.(`word:${item.kanji}`);
  const right = Number(item.correctCount || 0) + Number(r?.right || 0);
  const wrong = Number(item.wrongCount || 0) + Number(r?.wrong || 0);
  const tested = Number(item.testedCount || 0) + Number(r?.right || 0) + Number(r?.wrong || 0);
  return { ...item, correctCount: right, wrongCount: wrong, testedCount: tested };
}

export function buildVocabStats(state) {
  const items = (state.items || []).map(withRecord);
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
  let openId = null;
  let view = 'all';
  let adding = false;
  let limit = 30;
  let result = null; // 채점 결과: { ok, input }. 기록은 '다음'을 누를 때 한다
  let filter = { keyword: '', category: 'ALL', onlyFavorite: false, sortBy: 'recent' };
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  let randomDirection = 'jpToKo';
  let randomQueue = createInfiniteRandomQueue(state.items, randomDirection);
  let currentRandomItem = randomQueue.next();

  // 띄어쓰기·괄호·물결표는 무시하고, 뜻이 여러 개면 하나만 맞아도 정답
  const clean = (v) => String(v || '').normalize('NFKC').toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s~〜.!?。、'"\-]/g, '');
  const choices = (v) => String(v || '').split(/[,;/·、，]|또는/)
    .flatMap((part) => [clean(part.replace(/[(（\[][^)）\]]*[)）\]]/g, '')), clean(part.replace(/[()（）\[\]]/g, ''))])
    .filter(Boolean);
  const isRight = (input, item, toJp) => {
    const answers = toJp ? [...choices(item.kanji), ...choices(item.reading)] : choices(item.meaningKo);
    const typed = clean(input);
    return Boolean(typed) && (answers.includes(typed) || (!toJp && typed === clean(item.meaningKo)));
  };

  // 답 칸과 확인 → 채점 결과와 다음
  function answerBox(answerText, toJp) {
    if (!result) {
      return `
        <form id="quiz-form" style="margin-top:14px;">
          <input id="quiz-input" class="nj-vh-input${toJp ? ' jp' : ''}" placeholder="${toJp ? '일본어로 쓰기' : '뜻 쓰기'}" autocomplete="off" style="max-width:320px;text-align:center;" />
          <div class="vh-quiz-actions">
            <button type="button" id="quiz-pass" class="btn btn-outline">모르겠어요</button>
            <button type="submit" class="btn btn-primary">확인</button>
          </div>
        </form>`;
    }
    return `
      <div class="vh-result ${result.ok ? 'ok' : 'no'}" role="status">
        <b>${result.ok ? '정답!' : '아쉬워요'}</b>
        <span class="jp">${esc(answerText)}</span>
        ${!result.ok && result.input ? `<small>내가 쓴 답: ${esc(result.input)}</small><button type="button" id="quiz-mine" class="nj-vh-link">내 답도 맞아요</button>` : ''}
      </div>
      <button type="button" id="quiz-next" class="btn btn-primary btn-block">다음</button>`;
  }

  function render() {
    const stats = buildVocabStats(state);
    const merged = state.items.map(withRecord);
    const wrongItems = merged.filter((i) => i.wrongCount > 0).sort((a, b) => b.wrongCount - a.wrongCount);
    const testing = activeTab === 'random' || activeTab === 'daily';

    containerEl.innerHTML = `
      <div class="nj-vh-tabs">
        ${[
          ['list', '단어', activeTab === 'list'],
          ['random', '시험', testing],
          ['wrong', `오답 ${wrongItems.length || ''}`, activeTab === 'wrong'],
          ['stats', '관리', activeTab === 'stats']
        ]
          .map(([key, label, on]) => `<button type="button" data-tab="${key}" class="nj-vh-tab ${on ? 'is-active' : ''}">${label}</button>`)
          .join('')}
      </div>
      ${testing ? `<div class="nj-vh-chips">
        <button type="button" data-tab="random" class="nj-vh-chip ${activeTab === 'random' ? 'is-on' : ''}">랜덤 시험</button>
        <button type="button" data-tab="daily" class="nj-vh-chip ${activeTab === 'daily' ? 'is-on' : ''}">하루 학습</button>
      </div>` : ''}

      <div class="nj-vh-panel">
        ${
          activeTab === 'list'
            ? renderListTab(listItems())
            : activeTab === 'random'
            ? renderRandomTab()
            : activeTab === 'daily'
            ? renderDailyTab()
            : activeTab === 'wrong'
            ? renderWrongTab(wrongItems)
            : renderStatsTab(stats) + renderSettingsTab()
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

  // 검색·즐겨찾기 → 보기(전체/헷갈림/안 푼) → 정렬
  function listItems() {
    let items = queryVocabItems(state.items, filter).map(withRecord);
    if (view === 'weak') items = items.filter((i) => i.testedCount && calcAccuracy(i) < 70);
    if (view === 'unseen') items = items.filter((i) => !i.testedCount);
    if (filter.sortBy === 'accuracyAsc') items.sort((a, b) => (a.testedCount ? calcAccuracy(a) : 101) - (b.testedCount ? calcAccuracy(b) : 101));
    if (filter.sortBy === 'wrongDesc') items.sort((a, b) => b.wrongCount - a.wrongCount);
    return items;
  }

  // 단어 한 줄: 누르면 자세히, 오른쪽에 정답률
  function wordCard(item) {
    if (item.id === editingId) return wordForm('edit-vocab-form', item);
    const word = item.kanji || item.reading;
    const tested = item.testedCount;
    const acc = calcAccuracy(item);
    const tone = !tested ? 'none' : acc >= 80 ? 'good' : acc >= 50 ? 'mid' : 'bad';
    const open = item.id === openId;
    return `
      <article class="nj-vh-card nj-vh-item">
        <div class="nj-vh-row">
          <button type="button" data-open="${esc(item.id)}" class="nj-vh-main" aria-expanded="${open}">
            <span><b class="nj-vh-word jp">${esc(word)}</b>${item.reading && item.reading !== word ? `<span class="nj-vh-reading jp">${esc(item.reading)}</span>` : ''}</span>
            <span class="nj-vh-mean">${esc(item.meaningKo)}</span>
          </button>
          <span class="nj-vh-acc ${tone}" aria-label="${tested ? `정답률 ${acc}%` : '아직 안 푼 단어'}">
            <b>${tested ? `${acc}%` : '–'}</b><i><em style="width:${tested ? acc : 0}%"></em></i>
          </span>
          <button type="button" data-speak="${esc(item.reading || word)}" class="nj-vh-icon-btn" aria-label="발음 듣기">${ICON.sound}</button>
        </div>
        ${open ? `<div class="nj-vh-detail">
          <span>${tested ? `맞힘 ${item.correctCount} · 틀림 ${item.wrongCount} · ${getMasteryLabel(item)}` : '아직 안 푼 단어'}</span>
          <span class="nj-vh-detail-actions">
            <button type="button" data-fav="${esc(item.id)}" class="nj-vh-btn nj-vh-btn-fav ${item.isFavorite ? 'is-on' : ''}" aria-pressed="${Boolean(item.isFavorite)}">${item.isFavorite ? '★' : '☆'}</button>
            <button type="button" data-edit="${esc(item.id)}" class="nj-vh-btn">수정</button>
            <button type="button" data-del="${esc(item.id)}" class="nj-vh-btn">삭제</button>
          </span>
        </div>` : ''}
      </article>`;
  }

  function renderWordList(items) {
    if (!items.length) return '<div class="nj-vh-empty">조건에 맞는 단어가 없습니다.</div>';
    return items.slice(0, limit).map(wordCard).join('') +
      (items.length > limit ? `<button type="button" data-more class="btn btn-outline btn-block">더 보기 (${items.length - limit}개 남음)</button>` : '');
  }

  function renderListTab(items) {
    const chip = (key, label) => `<button type="button" data-view="${key}" class="nj-vh-chip ${view === key ? 'is-on' : ''}">${label}</button>`;
    return `
      ${adding
        ? wordForm('add-vocab-form', {})
        : '<button type="button" id="open-add" class="btn btn-primary btn-block nj-vh-add">+ 단어 추가</button>'}
      ${adding ? '' : '<button type="button" data-tab="random" class="btn btn-outline vh-test-btn">단어 시험 보기</button>'}
      <input id="vocab-search" class="nj-vh-input nj-vh-search" value="${esc(filter.keyword)}" placeholder="단어·읽기·뜻 검색" />
      <div class="nj-vh-chips">
        ${chip('all', '전체')}${chip('weak', '헷갈림')}${chip('unseen', '안 푼 단어')}
        <button id="toggle-fav-filter" type="button" class="nj-vh-chip ${filter.onlyFavorite ? 'is-on' : ''}" aria-pressed="${filter.onlyFavorite}">★</button>
      </div>
      <div class="nj-vh-toolbar">
        <span class="nj-vh-count">${items.length}개</span>
        <select id="vocab-sort" class="nj-vh-select" aria-label="정렬">
          <option value="recent" ${filter.sortBy === 'recent' ? 'selected' : ''}>최신순</option>
          <option value="accuracyAsc" ${filter.sortBy === 'accuracyAsc' ? 'selected' : ''}>정답률 낮은순</option>
          <option value="wrongDesc" ${filter.sortBy === 'wrongDesc' ? 'selected' : ''}>오답 많은순</option>
          <option value="kanjiAsc" ${filter.sortBy === 'kanjiAsc' ? 'selected' : ''}>일본어순</option>
        </select>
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
          <button id="random-speak" type="button" class="nj-vh-btn nj-vh-btn-outline">${ICON.sound} 발음 듣기</button>
        </div>

        <div class="nj-vh-quiz-stage">
          <div class="nj-vh-prompt jp">${esc(promptText)}</div>
          ${answerBox(answerText, randomDirection === 'koToJp')}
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

        ${
          !session
            ? ''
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
                    ${answerBox(`${currentWord.reading} · ${currentWord.meaningKo}`, false)}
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
                  <span style="color:var(--primary-dark);font-weight:800;">틀림 ${item.wrongCount}회</span>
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

  function refreshList() {
    const items = listItems();
    const list = containerEl.querySelector('.nj-vh-list');
    list.innerHTML = renderWordList(items);
    containerEl.querySelector('.nj-vh-count').textContent = `${items.length}개`;
    bindListEvents(list);
  }

  function bindListEvents(root) {
    root.querySelectorAll('[data-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openId = openId === btn.dataset.open ? null : btn.dataset.open;
        refreshList();
      });
    });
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
        }
        result = null;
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
      refreshList();
    });
    containerEl.querySelector('#vocab-sort')?.addEventListener('change', (e) => {
      filter.sortBy = e.target.value;
      render();
    });
    containerEl.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        view = btn.dataset.view;
        limit = 30;
        render();
      });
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
      result = null;
      render();
    });
    containerEl.querySelector('#random-speak')?.addEventListener('click', () => {
      speakJapanese(currentRandomItem?.kanji || currentRandomItem?.reading, true);
    });
    const session = state.dailySession;
    const dailyId = session && !session.finished ? session.queueIds[session.currentPos] : null;
    const current = () => (activeTab === 'daily' ? state.items.find((i) => i.id === dailyId) : currentRandomItem);
    const grade = (input) => {
      const item = current();
      if (!item) return;
      const ok = isRight(input, item, activeTab === 'random' && randomDirection === 'koToJp');
      result = { ok, input };
      (ok ? window.SFX?.correct : window.SFX?.wrong)?.();
      render();
      containerEl.querySelector('#quiz-next')?.focus();
    };
    containerEl.querySelector('#quiz-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = containerEl.querySelector('#quiz-input').value.trim();
      if (input) grade(input);
    });
    containerEl.querySelector('#quiz-pass')?.addEventListener('click', () => grade(''));
    containerEl.querySelector('#quiz-mine')?.addEventListener('click', () => {
      result = { ok: true, input: result.input };
      render();
    });
    containerEl.querySelector('#quiz-next')?.addEventListener('click', () => {
      const ok = result.ok;
      result = null;
      if (activeTab === 'daily') {
        answerDailySessionItem(state, dailyId, ok);
      } else if (currentRandomItem) {
        recordVocabAnswer(state, currentRandomItem.id, ok, 'random');
        currentRandomItem = randomQueue.next();
      }
      render();
      containerEl.querySelector('#quiz-input')?.focus();
    });

    containerEl.querySelector('#daily-goal-input')?.addEventListener('change', (e) => {
      setDailyGoal(state, e.target.value);
    });
    containerEl.querySelector('#start-daily-btn')?.addEventListener('click', () => {
      result = null;
      startDailySession(state);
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
