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
    if (!noListen()) speakJP(q.sound || word);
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

let writeSet = 0;
// 가나 쓰기 화면이 보이면 'hira' | 'kata'. 앵무새가 이걸 보고 종이뭉치를 든다
window.NJTipsKind = () => {
  const pane = document.getElementById('toolWritePane');
  if (!pane || pane.style.display === 'none' || !document.getElementById('view-tools').classList.contains('active')) return null;
  return ['hira', 'kata'][writeSet] || null;
};

function renderWritePane(set = 0) {
  writeSet = set;
  const pane = document.getElementById('toolWritePane');
  const list = Object.values(CUR.ITEMS).filter(WRITE_SETS[set][1]);
  pane.innerHTML = `
    <div class="chip-row">${WRITE_SETS.map(([name], i) => `<button type="button" class="filter-chip ${i === set ? 'active' : ''}" onclick="renderWritePane(${i})">${name}</button>`).join('')}</div>
    ${set < 2 ? `<button type="button" class="btn btn-primary btn-block quiz-open" onclick="NJOpenQuiz('${set ? 'kata' : 'hira'}')">🎲 랜덤 시험</button>` : ''}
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

// ---------- 가나 연상 암기 꿀팁 ----------
const KANA_TIPS = {"hira":[["あ","a","아","📡","안테나","안테나(十)에 줄이 뱅뱅 감겨서 “아! 꼬였다”"],["い","i","이","🦷","앞니","앞니 두 개를 드러내고 “이~”"],["う","u","우","☂️","우산","위에 빗방울 하나, 아래는 휘어진 우산대"],["え","e","에","🤸","에어로빅","머리(점) 아래로 팔다리를 뻗어 에어로빅"],["お","o","오","⛳","오! 홀인원","깃대 옆에 공(점)이 떨어진다. “오!”"],["か","ka","카","🔪","칼","칼(力)로 잘라 낸 조각(점)이 튀었다"],["き","ki","키","🔑","열쇠(key)","가로 이빨 두 개 달린 열쇠"],["く","ku","쿠","🍪","쿠키","쿠키 끝에 뾰족한 모서리"],["け","ke","케","🔤","K","알파벳 K를 닮았다. 케이 → 케"],["こ","ko","코","👃","코밑","코 밑에 윗입술, 아랫입술 두 줄"],["さ","sa","사","🍎","사(4)","き에서 가로줄 하나를 빼면 さ"],["し","shi","시","🎣","시냇물 낚시","시냇물에 드리운 낚싯바늘"],["す","su","스","🌀","스르륵","줄을 긋고 한 바퀴 스르륵 감아 내린다"],["せ","se","세","3️⃣","세","획 획이 딱 세 개라서 “세”"],["そ","so","소","🧵","바느질","지그재그로 실을 ‘소’옥 꿰맨다"],["た","ta","타","🔤","ta","왼쪽은 t, 오른쪽은 a를 눕힌 모양"],["ち","chi","치","🖐️","치어!","숫자 5를 닮았다. 다섯 손가락 하이파이브 “치~”"],["つ","tsu","츠","🌊","쓰나미","크게 말려 들어오는 쓰나미(츠나미) 파도"],["て","te","테","🎾","테니스","알파벳 T가 휘어져 테니스 라켓처럼"],["と","to","토","🦶","토(toe)","발가락에 가시가 콕 박혔다"],["な","na","나","🎀","나비 리본","십자 옆에 점, 아래에 나비 리본 매듭"],["に","ni","니","2️⃣","니(2)","일본어 2는 ‘니’. 오른쪽에 줄이 두 개"],["ぬ","nu","누","🍜","누들","젓가락에 휘감긴 누들, 끝에 동그란 매듭"],["ね","ne","네","🐈","네코(고양이)","꼬리를 동그랗게 말고 앉은 고양이"],["の","no","노","🚫","No","동그란 금지 표시 “노!”"],["は","ha","하","🔤","ha","왼쪽은 h, 오른쪽은 a처럼"],["ひ","hi","히","😁","히~","입꼬리를 올리고 “히~” 웃는 입"],["ふ","fu","후","🗻","후지산","눈 덮인 후지산"],["へ","he","헤","⛰️","헥헥","헥헥거리며 넘는 언덕"],["ほ","ho","호","🎩","호! 모자","は에 가로줄 모자를 하나 더 썼다"],["ま","ma","마","🪄","마법 봉","두 번 긋고 끝을 동그랗게 돌리는 마법"],["み","mi","미","🎵","도레미","음표처럼 흘러가는 ‘미’"],["む","mu","무","🐄","음무~","뿔(점) 달린 소가 “무~”"],["め","me","메","👁️","눈(め)","일본어로 눈이 ‘메’. 눈동자 모양"],["も","mo","모","🪱","모으기","낚싯바늘(し)에 미끼 두 개를 모아 꿰었다"],["や","ya","야","🙌","야호!","팔을 비스듬히 벌리고 “야!”"],["ゆ","yu","유","🐟","유유히","유유히 헤엄치는 물고기"],["よ","yo","요","🧘","요가","다리를 꼬고 요가하는 사람"],["ら","ra","라","🍜","라면","라면 그릇 위로 김(점) 한 가닥"],["り","ri","리","🎗️","리본","길게 늘어진 리본 두 가닥"],["る","ru","루","💎","루비","끝에 동그란 루비 구슬이 있다"],["れ","re","레","👋","레츠 고","꼬리를 밖으로 쭉 뻗으며 “렛츠 고”"],["ろ","ro","로","🛣️","로드(길)","る에서 구슬이 빠졌다. 뻥 뚫린 길"],["わ","wa","와","🍚","와! 배불러","배가 볼록. “와, 많이 먹었다”"],["を","wo","오","🛁","오~ 욕조","욕조에 발을 담그고 “오~” (조사 ‘을/를’)"],["ん","n","응","🔤","n","알파벳 n을 흘려 쓴 모양. 받침 소리"]],"kata":[["ア","a","아","🪓","아야!","도끼날에 “아!”"],["イ","i","이","🧍","이 사람","옆으로 서 있는 사람, “이 사람”"],["ウ","u","우","☂️","우산","꼭지 달린 우산 지붕"],["エ","e","에","🏗️","에이치빔","공사장의 H빔을 눕힌 모양"],["オ","o","오","🤺","오! 펜싱","한 발 내딛고 칼을 뻗으며 “오!”"],["カ","ka","카","🔪","칼","か에서 점만 뺀 모양"],["キ","ki","키","🔑","열쇠(key)","き의 윗부분. 열쇠 이빨"],["ク","ku","쿠","👨‍🍳","쿡(cook)","비스듬히 쓴 요리사 모자"],["ケ","ke","케","🔤","K","K를 기울여 놓은 모양"],["コ","ko","코","📐","코너","네모난 방의 코너"],["サ","sa","사","🪜","사다리","기대 놓은 사다리"],["シ","shi","시","😊","시시 웃음","눈 두 개가 세로로, 입은 아래에서 위로"],["ス","su","스","⛷️","스키","다리를 벌리고 스키 타는 사람"],["セ","se","세","3️⃣","세","せ를 각지게 만든 모양"],["ソ","so","소","🌧️","소나기","빗방울 하나, 위에서 아래로 쏟아진다"],["タ","ta","타","🥁","타! 북채","ク에 줄 하나 더. 북을 “타!”"],["チ","chi","치","🍢","치킨꼬치","꼬치에 꽂은 치킨"],["ツ","tsu","츠","💧","쓰나미 물방울","눈 두 개가 가로로, 획은 위에서 아래로"],["テ","te","테","📺","텔레비전","지붕 위의 텔레비전 안테나"],["ト","to","토","🌿","토막","나무 토막에서 삐죽 나온 가지"],["ナ","na","나","🗡️","나이프","십자로 놓인 나이프"],["ニ","ni","니","2️⃣","니(2)","줄 두 개, 일본어 2 ‘니’"],["ヌ","nu","누","🥢","누들","젓가락으로 누들을 콕 집는다"],["ネ","ne","네","👔","네! 대답","넥타이 매고 “네!”"],["ノ","no","노","🚣","노","배를 젓는 노 한 자루"],["ハ","ha","하","👨","하하","팔자 수염 아저씨가 “하하”"],["ヒ","hi","히","🪑","히터","의자에 앉아 히터 쬐는 옆모습"],["フ","fu","후","🌬️","후~","입에서 “후~” 바람이 꺾여 나간다"],["ヘ","he","헤","⛰️","헥헥","히라가나 へ와 똑같은 언덕"],["ホ","ho","호","🎄","호호호","크리스마스 트리, 산타의 “호호호”"],["マ","ma","마","🍸","마시자","마티니 잔을 기울인다"],["ミ","mi","미","🚀","미사일","미사일 세 발이 나란히"],["ム","mu","무","💪","무쇠 팔","팔뚝을 구부려 ‘무’쇠 근육"],["メ","me","메","❌","메롱","X 표시 하며 “메롱”"],["モ","mo","모","🧱","모서리","も를 각지게 만든 모양"],["ヤ","ya","야","🙌","야호!","や를 각지게 만든 모양"],["ユ","yu","유","🚢","유(U)보트","물 위로 올라온 잠수함 잠망경"],["ヨ","yo","요","🍴","요리 포크","옆으로 누운 요리용 포크"],["ラ","ra","라","🍜","라면","라면 그릇에 뚜껑(윗줄)"],["リ","ri","리","🎗️","리본","り와 거의 똑같다"],["ル","ru","루","🌱","루트(뿌리)","두 갈래로 뻗은 뿌리"],["レ","re","레","✨","레이저","바닥에 튕겨 올라가는 레이저"],["ロ","ro","로","🤖","로봇","네모난 로봇 머리"],["ワ","wa","와","🍷","와인","와인 잔"],["ヲ","wo","오","🚩","오! 깃발","フ에 줄 하나 더. 거의 안 쓰는 ‘오’"],["ン","n","응","🙂","응!","점 하나 찍고 아래에서 위로 “응!” 끄덕"]]};
const KANA_PAIRS = {"hira":[["さ き","さ는 가로줄 1개, き는 2개"],["ぬ め","ぬ는 끝에 매듭, め는 없음"],["ね れ わ","끝이 ね는 동그랗게, れ는 밖으로, わ는 안으로"],["は ほ","ほ는 가로줄이 하나 더"],["る ろ","る는 구슬 있음, ろ는 없음"]],"kata":[["シ ツ","シ는 점이 세로, 아래→위. ツ는 점이 가로, 위→아래"],["ソ ン","ソ는 위→아래, ン은 아래→위"],["ク タ ケ","タ는 안에 점 하나, ケ는 왼쪽이 짧게 삐침"],["ウ ワ フ","ウ는 꼭지 있음, ワ는 없음, フ는 왼쪽 벽도 없음"],["コ ユ ヨ","コ는 2획, ユ는 아래가 튀어나옴, ヨ는 가운데 줄"]]};
const TIP_ROWS = ['아', '카', '사', '타', '나', '하', '마', '야', '라', '와'];
const TIP_SIZES = [5, 5, 5, 5, 5, 5, 5, 3, 5, 3];

let tipsClosing = 0;
window.NJOpenTips = kind => {
  let page = document.getElementById('tipsPage');
  if (!page) {
    page = document.createElement('div');
    page.id = 'tipsPage';
    page.className = 'tips-page';
    page.setAttribute('role', 'dialog');
    page.setAttribute('aria-label', '연상 암기 꿀팁');
    document.body.appendChild(page);
    page.onclick = e => {
      const tab = e.target.closest('[data-kind]');
      if (tab) return window.NJOpenTips(tab.dataset.kind);
      if (e.target.closest('.tips-close')) return window.NJCloseTips();
      const say = e.target.closest('[data-say]');
      if (say) speakJP(say.dataset.say);
    };
  }
  let at = 0;
  const groups = TIP_SIZES.map((size, i) => {
    const cards = KANA_TIPS[kind].slice(at, at += size).map(([kana, romaji, ko, pic, word, text]) => `
      <button type="button" class="tip-card" data-say="${kana}">
        <span class="tip-kana jp">${kana}</span>
        <span class="tip-body"><span class="tip-sound">[${ko}] ${romaji}</span><b>${word}</b><span>${text}</span></span>
        <span class="tip-pic" aria-hidden="true">${pic}</span>
      </button>`).join('');
    return `<h3>${TIP_ROWS[i]}행</h3>${cards}`;
  }).join('');
  page.innerHTML = `
    <div class="tips-inner">
      <div class="tips-head">
        <button type="button" class="tips-close" aria-label="닫기">✕</button>
        <button type="button" class="filter-chip ${kind === 'hira' ? 'active' : ''}" data-kind="hira">히라가나</button>
        <button type="button" class="filter-chip ${kind === 'kata' ? 'active' : ''}" data-kind="kata">가타카나</button>
      </div>
      ${groups}
      <h3>헷갈리는 짝</h3>
      ${KANA_PAIRS[kind].map(([k, text]) => `<div class="tip-pair"><b class="jp">${k}</b><span>${text}</span></div>`).join('')}
    </div>`;
  clearTimeout(tipsClosing);
  page.classList.remove('closing');
  page.hidden = false;
  page.scrollTop = 0;
  document.body.style.overflow = 'hidden';
};

// 꿀팁이나 시험 화면을 닫는다 (뒤로 가기 버튼도 이걸 부른다)
window.NJCloseTips = () => {
  if (window.NJCloseNews?.()) return true;
  const page = document.querySelector('.tips-page:not([hidden])');
  if (!page || page.hidden || page.classList.contains('closing')) return false;
  page.classList.add('closing');
  clearTimeout(quiz.timer);
  tipsClosing = setTimeout(() => { page.hidden = true; page.classList.remove('closing'); }, 180);
  document.body.style.overflow = '';
  return true;
};

// ---------- 가나 랜덤 시험: 나갈 때까지 계속 ----------
const quiz = { kind: 'hira', mode: 'pick', deck: [], last: '', right: 0, total: 0, timer: 0 };
const shuffled = list => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

// 46자를 한 바퀴 섞어 내고, 다 내면 다시 섞는다
function nextKana() {
  if (!quiz.deck.length) quiz.deck = shuffled(KANA_TIPS[quiz.kind]);
  if (quiz.deck[quiz.deck.length - 1][0] === quiz.last) quiz.deck.unshift(quiz.deck.pop());
  const item = quiz.deck.pop();
  quiz.last = item[0];
  return item;
}

window.NJOpenQuiz = kind => {
  Object.assign(quiz, { kind, deck: [], right: 0, total: 0 });
  let page = document.getElementById('quizPage');
  if (!page) {
    page = document.createElement('div');
    page.id = 'quizPage';
    page.className = 'tips-page';
    page.setAttribute('role', 'dialog');
    page.setAttribute('aria-label', '가나 랜덤 시험');
    document.body.appendChild(page);
    page.onclick = e => {
      if (e.target.closest('.tips-close')) return window.NJCloseTips();
      const tab = e.target.closest('[data-mode]');
      if (tab) { quiz.mode = tab.dataset.mode; askKana(); }
    };
  }
  page.innerHTML = `
    <div class="tips-inner">
      <div class="tips-head">
        <button type="button" class="tips-close" aria-label="나가기">✕</button>
        <button type="button" class="filter-chip" data-mode="pick">고르기</button>
        <button type="button" class="filter-chip" data-mode="write">쓰기</button>
        <span class="quiz-score" id="quizScore"></span>
      </div>
      <div id="quizBody"></div>
    </div>`;
  clearTimeout(tipsClosing);
  page.classList.remove('closing');
  page.hidden = false;
  document.body.style.overflow = 'hidden';
  askKana();
};

function scoreQuiz(right) {
  quiz.total += 1;
  if (right) quiz.right += 1;
  window.SFX?.[right ? 'correct' : 'wrong']?.();
  paintScore();
}
function paintScore() {
  document.getElementById('quizScore').textContent = `${quiz.right} / ${quiz.total}`;
}

function askKana() {
  clearTimeout(quiz.timer);
  document.querySelectorAll('#quizPage [data-mode]').forEach(b => b.classList.toggle('active', b.dataset.mode === quiz.mode));
  paintScore();
  if (quiz.mode === 'write') askWrite(nextKana());
  else askPick(nextKana());
}
const later = ms => { quiz.timer = setTimeout(askKana, ms); };

function askPick([kana, romaji, ko]) {
  const body = document.getElementById('quizBody');
  const toSound = Math.random() < 0.5; // 글자 보고 발음 / 발음 보고 글자
  const label = t => (toSound ? `${t[2]} (${t[1]})` : t[0]);
  // 헷갈리는 짝이 있으면 보기에 먼저 섞는다
  const close = KANA_PAIRS[quiz.kind].filter(([k]) => k.split(' ').includes(kana)).flatMap(([k]) => k.split(' '));
  const others = shuffled(KANA_TIPS[quiz.kind].filter(t => t[0] !== kana));
  others.sort((a, b) => close.includes(b[0]) - close.includes(a[0]));
  const options = shuffled([[kana, romaji, ko], ...others.slice(0, 3)]);
  body.innerHTML = `
    <p class="quiz-ask">${toSound ? '이 글자의 발음은?' : '이 발음의 글자는?'}</p>
    <div class="quiz-q ${toSound ? 'jp' : ''}">${toSound ? kana : `${ko} <small>${romaji}</small>`}</div>
    <div class="quiz-options">${options.map(t => `<button type="button" class="opt-btn ${toSound ? '' : 'jp quiz-kana'}" data-k="${t[0]}">${label(t)}</button>`).join('')}</div>`;
  let done = false;
  body.querySelectorAll('.opt-btn').forEach(btn => {
    btn.onclick = () => {
      if (done) return;
      done = true;
      const right = btn.dataset.k === kana;
      body.querySelector(`[data-k="${kana}"]`).classList.add('is-right');
      if (!right) btn.classList.add('is-wrong');
      scoreQuiz(right);
      speakJP(kana);
      later(right ? 800 : 1800);
    };
  });
}

function askWrite([kana, romaji, ko]) {
  const body = document.getElementById('quizBody');
  body.innerHTML = `
    <p class="quiz-ask">안 보고 써 보세요</p>
    <div class="quiz-q">${ko} <small>${romaji}</small></div>
    <p class="write-status" id="quizStatus" aria-live="polite"></p>
    <div class="write-board" id="quizBoard"><svg viewBox="0 0 109 109" role="img" aria-label="글자 쓰기 칸"></svg></div>
    <div class="write-tools">
      <button type="button" class="btn btn-outline btn-sm" id="quizSound">발음 듣기</button>
      <button type="button" class="btn btn-outline btn-sm" id="quizGiveUp">모르겠어요</button>
    </div>`;
  const board = document.getElementById('quizBoard');
  const svg = board.querySelector('svg');
  const status = document.getElementById('quizStatus');
  svgEl('path', { d: 'M54.5 4V105M4 54.5H105', class: 'w-grid' }, svg);
  const paths = STROKES[kana].map(d => svgEl('path', { d, class: 'w-hidden' }, svg));
  const hint = svgEl('g', {}, svg);
  let at = 0, misses = 0, helped = false, done = false, line = null, points = null;
  const count = () => { status.textContent = `${paths.length}획 중 ${at + 1}번째 획`; };
  count();

  const where = e => {
    const box = svg.getBoundingClientRect();
    return [(e.clientX - box.left) * 109 / box.width, (e.clientY - box.top) * 109 / box.height];
  };
  svg.addEventListener('pointerdown', e => {
    if (done) return;
    e.preventDefault();
    svg.setPointerCapture(e.pointerId);
    points = [where(e)];
    line = svgEl('polyline', { class: 'w-ink', points: points.join(' ') }, svg);
  });
  svg.addEventListener('pointermove', e => {
    if (!line) return;
    points.push(where(e));
    line.setAttribute('points', points.join(' '));
  });
  svg.addEventListener('pointercancel', () => { line?.remove(); line = null; });
  svg.addEventListener('pointerup', () => {
    if (!line) return;
    line.remove();
    line = null;
    if (!strokeMatches(points, paths[at])) {
      misses += 1;
      status.textContent = '획의 시작점과 방향을 확인하고 다시 그어 보세요.';
      if (misses >= 2) { helped = true; hint.replaceChildren(); svgEl('path', { d: STROKES[kana][at], class: 'w-next' }, hint); }
      return;
    }
    paths[at].setAttribute('class', 'w-done');
    hint.replaceChildren();
    window.SFX?.stroke?.();
    at += 1;
    misses = 0;
    if (at < paths.length) return count();
    done = true;
    board.classList.add('ok');
    status.textContent = `${kana}  정답!`;
    scoreQuiz(!helped);
    speakJP(kana);
    later(1100);
  });
  document.getElementById('quizSound').onclick = () => speakJP(kana);
  document.getElementById('quizGiveUp').onclick = () => {
    if (done) return;
    done = true;
    hint.replaceChildren();
    paths.forEach(p => p.setAttribute('class', 'w-done'));
    status.textContent = `정답은 ${kana}`;
    scoreQuiz(false);
    speakJP(kana);
    later(2200);
  };
}
