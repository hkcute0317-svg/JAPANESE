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

// 정해진 횟수(reps)를 모두 써야 다음으로 넘어간다. 한 번 쓰면 자동으로 다음 번이 시작된다.
function renderWriteStep(q) {
  const body = document.getElementById('lessonBody');
  const footerInner = document.getElementById('lessonFooterInner');
  const chars = q.chars;
  const reps = [...q.reps];
  const word = chars.join('');
  const run = { rep: 0, ci: 0, at: 0, misses: 0, total: 0, hinted: false, extra: false, done: false, locked: false, line: null, points: null, timer: 0 };
  const recall = () => reps[run.rep] === 'recall';

  body.innerHTML = `
    <div class="q-top-bar"><span class="q-type-badge" id="writeBadge"></span></div>
    <div class="write-head">
      <h2 class="q-prompt" id="writePrompt"></h2>
      <button type="button" class="audio-btn" id="writeSound" aria-label="발음 듣기">${ICON.sound}</button>
    </div>
    <div class="write-reps" id="writeReps" aria-hidden="true"></div>
    ${chars.length > 1 ? '<div class="write-chars jp" id="writeChars"></div>' : ''}
    <p class="write-status" id="writeStatus" aria-live="polite"></p>
    <div class="write-board" id="writeBoard"><svg id="writeSvg" viewBox="0 0 109 109" role="img" aria-label="글자 쓰기 칸"></svg></div>
    <div class="write-tools">
      <button type="button" class="btn btn-outline btn-sm" id="writeDemo">획순 보기</button>
      <button type="button" class="btn btn-outline btn-sm" id="writeClear">다시 쓰기</button>
    </div>
    <p class="write-credit">획순 데이터: KanjiVG (CC BY-SA 3.0)</p>
  `;
  const svg = document.getElementById('writeSvg');
  const board = document.getElementById('writeBoard');
  const status = document.getElementById('writeStatus');
  let paths = [], marks, demo;

  const footer = () => {
    const left = reps.length - run.rep;
    footerInner.innerHTML = run.done
      ? '<button class="btn btn-primary btn-block" onclick="nextStep()">다음 →</button>'
      : run.total >= 3
        ? '<button class="btn btn-outline btn-block" onclick="nextStep()">건너뛰기</button>'
        : `<button class="btn btn-outline btn-block" disabled>${left}번 더 쓰면 넘어가요</button>`;
  };

  const header = () => {
    document.getElementById('writeBadge').textContent = `${recall() ? '안 보고 쓰기' : '따라 쓰기'} · ${Math.min(run.rep + 1, reps.length)}/${reps.length}번째`;
    document.getElementById('writePrompt').innerHTML = recall()
      ? `「${q.hint}」를 기억해서 써 보세요`
      : `「<span class="jp">${word}</span>」를 따라 써 보세요`;
    document.getElementById('writeReps').innerHTML = reps.map((r, i) =>
      `<span class="write-rep ${r} ${i < run.rep || run.done ? 'done' : i === run.rep ? 'now' : ''}">${r === 'recall' ? '안 보고' : '따라'}</span>`).join('');
    const row = document.getElementById('writeChars');
    if (row) row.innerHTML = chars.map((c, i) =>
      `<span class="${i === run.ci && !run.done ? 'now' : ''}">${!recall() || i < run.ci || run.done ? c : '○'}</span>`).join('');
  };

  const paint = (hint = false) => {
    paths.forEach((p, i) => p.setAttribute('class', i < run.at ? 'w-done' : recall() ? 'w-hidden' : 'w-guide'));
    marks.replaceChildren();
    if (run.at >= paths.length) return;
    status.textContent = `${paths.length}획 중 ${run.at + 1}번째 획`;
    if (recall() && !hint) return;
    const d = STROKES[chars[run.ci]][run.at];
    const start = paths[run.at].getPointAtLength(0);
    svgEl('path', { d, class: 'w-next' }, marks);
    svgEl('circle', { cx: start.x, cy: start.y, r: 5.5, class: 'w-dot' }, marks);
    svgEl('text', { x: start.x, y: start.y + 2.6, class: 'w-num' }, marks).textContent = run.at + 1;
  };

  // 획을 순서대로 그려 보여 준다
  const play = () => {
    clearTimeout(run.timer);
    demo.replaceChildren();
    const strokes = STROKES[chars[run.ci]];
    let i = 0;
    const step = () => {
      if (!svg.isConnected) return;
      if (i >= strokes.length) { run.timer = setTimeout(() => { demo.replaceChildren(); paint(); }, 500); return; }
      const p = svgEl('path', { d: strokes[i], class: 'w-demo' }, demo);
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
      p.getBoundingClientRect();
      const ms = Math.max(300, len * 8);
      p.style.transition = `stroke-dashoffset ${ms}ms linear`;
      p.style.strokeDashoffset = 0;
      i += 1;
      run.timer = setTimeout(step, ms + 120);
    };
    marks.replaceChildren();
    step();
  };
  const stopDemo = () => { if (demo.childNodes.length) { clearTimeout(run.timer); demo.replaceChildren(); paint(); } };

  // 현재 글자의 칸을 새로 준비
  const setup = () => {
    clearTimeout(run.timer);
    run.at = 0;
    run.misses = 0;
    run.locked = false;
    run.line = null;
    svg.replaceChildren();
    board.classList.remove('ok');
    svgEl('path', { d: 'M54.5 4V105M4 54.5H105', class: 'w-grid' }, svg);
    const guide = svgEl('g', {}, svg);
    paths = STROKES[chars[run.ci]].map(d => svgEl('path', { d, class: 'w-guide' }, guide));
    marks = svgEl('g', {}, svg);
    demo = svgEl('g', {}, svg);
    header();
    paint();
    footer();
    if (run.rep === 0 && !recall()) play();
  };

  // 한 글자를 다 쓰면: 다음 글자 → 다음 번 → 완료
  const finishChar = () => {
    run.locked = true;
    board.classList.add('ok');
    if (run.ci < chars.length - 1) {
      status.textContent = '좋아요! 다음 글자';
      run.timer = setTimeout(() => { if (svg.isConnected) { run.ci += 1; setup(); } }, 550);
      return;
    }
    speakJP(q.sound || word);
    // 안 보고 쓰다가 도움을 받았으면 한 번 더
    if (recall() && run.hinted && !run.extra) { run.extra = true; reps.push('recall'); }
    if (run.rep < reps.length - 1) {
      const next = reps[run.rep + 1] === 'recall' ? '이번엔 안 보고 써 보세요' : '한 번 더 따라 써요';
      status.textContent = `좋아요! ${next}`;
      run.timer = setTimeout(() => { if (svg.isConnected) { run.rep += 1; run.ci = 0; run.hinted = false; setup(); } }, 900);
      return;
    }
    run.done = true;
    header();
    status.textContent = `${reps.length}번 모두 썼어요. 잘했어요!`;
    footer();
    window.MascotController?.onWriteDone();
  };

  const toBoard = e => {
    const r = svg.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * 109, (e.clientY - r.top) / r.height * 109];
  };
  svg.addEventListener('pointerdown', e => {
    e.preventDefault();
    stopDemo();
    if (run.done || run.locked || run.line) return;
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
      window.SFX?.stroke();
      paint();
      if (run.at >= paths.length) finishChar();
    } else {
      run.misses += 1;
      run.total += 1;
      if (run.misses >= 2) run.hinted = true;
      paint(run.misses >= 2);
      footer();
      status.textContent = '획의 시작점과 방향을 확인하고 다시 그어 보세요.';
    }
  };
  svg.addEventListener('pointerup', lift);
  svg.addEventListener('pointercancel', () => { run.line?.remove(); run.line = null; });

  document.getElementById('writeSound').onclick = () => speakJP(q.sound || word);
  document.getElementById('writeDemo').onclick = () => { if (!run.locked && !run.done) { if (recall()) run.hinted = true; play(); } };
  document.getElementById('writeClear').onclick = () => { if (!run.locked && !run.done) setup(); };

  document.getElementById('lessonModal').scrollTop = 0;
  setup();
  window.MascotController?.refreshSlots();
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
    [{ type: 'write', key, chars: [...it.jp], sound: it.read, hint: it.on ? `${it.ko} (${it.read})` : `${CUR.SOUND_KO[it.ko] || it.ko} (${it.ko})`, reps: ['trace', 'trace', 'trace', 'recall', 'recall'] }]);
}
