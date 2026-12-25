// =========================================================================
// 획순 보기 · 손가락으로 쓰기 (획 데이터: js/strokes.js)
// =========================================================================
const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(name, attrs, parent) {
  const el = document.createElementNS(SVG_NS, name);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  if (parent) parent.appendChild(el);
  return el;
}

// 길이 기준으로 같은 간격의 점 n개
function samplePath(path, n) {
  const len = path.getTotalLength();
  return Array.from({ length: n }, (_, i) => { const p = path.getPointAtLength(len * i / (n - 1)); return [p.x, p.y]; });
}

function sampleLine(points, n) {
  const acc = [0];
  for (let i = 1; i < points.length; i++) acc.push(acc[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const len = acc[acc.length - 1];
  let j = 1;
  return Array.from({ length: n }, (_, i) => {
    const at = len * i / (n - 1);
    while (j < points.length - 1 && acc[j] < at) j++;
    const t = (at - acc[j - 1]) / ((acc[j] - acc[j - 1]) || 1);
    return [points[j - 1][0] + (points[j][0] - points[j - 1][0]) * t, points[j - 1][1] + (points[j][1] - points[j - 1][1]) * t];
  });
}

// 위치·방향·모양이 비슷하면 통과 (좌표는 109×109 기준)
function strokeMatches(points, path) {
  if (points.length < 2) return false;
  const a = sampleLine(points, 24), b = samplePath(path, 24);
  const d = i => Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]);
  const mean = a.reduce((sum, _, i) => sum + d(i), 0) / a.length;
  return d(0) < 20 && d(23) < 22 && mean < 13;
}

function renderWriteStep(q) {
  const body = document.getElementById('lessonBody');
  const footerInner = document.getElementById('lessonFooterInner');
  const strokes = STROKES[q.ch];
  const run = { recall: Boolean(q.recall), at: 0, misses: 0, line: null, points: null, timer: 0 };

  body.innerHTML = `
    <div class="q-top-bar"><span class="q-type-badge">${run.recall ? '안 보고 쓰기' : '따라 쓰기'}</span><div id="mascotSlotQuiz" class="mascot-slot"></div></div>
    <div class="write-head">
      <h2 class="q-prompt">${q.recall && q.hint ? `「${q.hint}」를 써 보세요` : `「<span class="jp">${q.ch}</span>」를 써 보세요`}</h2>
      <button type="button" class="audio-btn" id="writeSound" aria-label="발음 듣기">${ICON.sound}</button>
    </div>
    <p class="write-status" id="writeStatus" aria-live="polite"></p>
    <div class="write-board"><svg id="writeSvg" viewBox="0 0 109 109" role="img" aria-label="글자 쓰기 칸"></svg></div>
    <div class="write-tools">
      <button type="button" class="btn btn-outline btn-sm" id="writeDemo">획순 보기</button>
      <button type="button" class="btn btn-outline btn-sm" id="writeClear">다시 쓰기</button>
      <button type="button" class="btn btn-outline btn-sm" id="writeMode"></button>
    </div>
    <p class="write-credit">획순 데이터: KanjiVG (CC BY-SA 3.0)</p>
  `;
  const svg = document.getElementById('writeSvg');
  const status = document.getElementById('writeStatus');
  svgEl('path', { d: 'M54.5 4V105M4 54.5H105', class: 'w-grid' }, svg);
  const guide = svgEl('g', {}, svg);
  const paths = strokes.map(d => svgEl('path', { d, class: 'w-guide' }, guide));
  const marks = svgEl('g', {}, svg);
  const demo = svgEl('g', {}, svg);

  const done = () => run.at >= paths.length;
  const footer = () => {
    footerInner.innerHTML = `<button class="btn ${done() ? 'btn-primary' : 'btn-outline'} btn-block" onclick="nextStep()">${done() ? '다음 →' : '건너뛰기'}</button>`;
  };
  const paint = (hint = false) => {
    paths.forEach((p, i) => p.setAttribute('class', i < run.at ? 'w-done' : run.recall ? 'w-hidden' : 'w-guide'));
    marks.replaceChildren();
    document.getElementById('writeMode').textContent = run.recall ? '따라 쓰기' : '안 보고 쓰기';
    if (done()) {
      status.textContent = `잘 썼어요! ${paths.length}획을 모두 썼습니다.`;
    } else {
      status.textContent = `${paths.length}획 중 ${run.at + 1}번째 획`;
      if (!run.recall || hint) {
        const start = paths[run.at].getPointAtLength(0);
        svgEl('path', { d: strokes[run.at], class: 'w-next' }, marks);
        svgEl('circle', { cx: start.x, cy: start.y, r: 5.5, class: 'w-dot' }, marks);
        svgEl('text', { x: start.x, y: start.y + 2.6, class: 'w-num' }, marks).textContent = run.at + 1;
      }
    }
    footer();
  };

  // 획을 순서대로 그려 보여 준다
  const play = () => {
    clearTimeout(run.timer);
    demo.replaceChildren();
    let i = 0;
    const step = () => {
      if (!svg.isConnected) return;
      if (i >= strokes.length) { run.timer = setTimeout(() => { demo.replaceChildren(); paint(); }, 600); return; }
      const p = svgEl('path', { d: strokes[i], class: 'w-demo' }, demo);
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
      p.getBoundingClientRect();
      const ms = Math.max(350, len * 9);
      p.style.transition = `stroke-dashoffset ${ms}ms linear`;
      p.style.strokeDashoffset = 0;
      i += 1;
      run.timer = setTimeout(step, ms + 150);
    };
    marks.replaceChildren();
    step();
  };
  const stopDemo = () => { clearTimeout(run.timer); if (demo.childNodes.length) { demo.replaceChildren(); paint(); } };

  const toBoard = e => {
    const r = svg.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * 109, (e.clientY - r.top) / r.height * 109];
  };
  svg.addEventListener('pointerdown', e => {
    e.preventDefault();
    stopDemo();
    if (done() || run.line) return;
    svg.setPointerCapture(e.pointerId);
    run.points = [toBoard(e)];
    run.line = svgEl('polyline', { class: 'w-ink' }, svg);
  });
  svg.addEventListener('pointermove', e => {
    if (!run.line) return;
    run.points.push(toBoard(e));
    run.line.setAttribute('points', run.points.map(p => p.join(',')).join(' '));
  });
  const lift = () => {
    if (!run.line) return;
    run.line.remove();
    run.line = null;
    if (strokeMatches(run.points, paths[run.at])) {
      run.at += 1;
      run.misses = 0;
      paint();
      if (done()) speakJP(q.sound || q.ch);
    } else {
      run.misses += 1;
      paint(run.misses >= 2);
      status.textContent = '획의 시작점과 방향을 확인하고 다시 그어 보세요.';
    }
  };
  svg.addEventListener('pointerup', lift);
  svg.addEventListener('pointercancel', () => { run.line?.remove(); run.line = null; });

  document.getElementById('writeSound').onclick = () => speakJP(q.sound || q.ch);
  document.getElementById('writeDemo').onclick = play;
  document.getElementById('writeClear').onclick = () => { stopDemo(); run.at = 0; run.misses = 0; paint(); };
  document.getElementById('writeMode').onclick = () => { stopDemo(); run.recall = !run.recall; run.at = 0; paint(); };

  document.getElementById('lessonModal').scrollTop = 0;
  if (window.MascotController) window.MascotController.refreshSlots();
  paint();
  if (!run.recall) play();
}

// ---------- 학습 도구: 글자 쓰기 연습장 ----------
const WRITE_SETS = [
  ['히라가나', k => /^[ぁ-ゖ]$/.test(k.jp) && k.kind === 'char'],
  ['가타카나', k => /^[ァ-ヺ]$/.test(k.jp) && k.kind === 'char'],
  ['한자', k => Boolean(k.on)]
];

function renderWritePane(set = 0) {
  const pane = document.getElementById('toolWritePane');
  const list = Object.values(CUR.ITEMS).filter(WRITE_SETS[set][1]);
  pane.innerHTML = `
    <div class="chip-row">${WRITE_SETS.map(([name], i) => `<button type="button" class="filter-chip ${i === set ? 'active' : ''}" onclick="renderWritePane(${i})">${name}</button>`).join('')}</div>
    <div class="concept-grid">${list.map(it => `
      <button type="button" class="kana-cell" onclick="openWriting('${it.key}')">
        <div class="kana-char jp">${it.jp}</div>
        <div class="kana-romaji">${it.ko}</div>
      </button>`).join('')}</div>`;
}

function openWriting(key) {
  const it = CUR.ITEMS[key];
  startSession('write', { id: 'write', code: '쓰기', title: `${it.jp} 쓰기 연습`, skill: null },
    [{ type: 'write', key, ch: it.jp, sound: it.read }]);
}
