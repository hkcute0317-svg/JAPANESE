// =========================================================================
// 몸통 일체형 꼬리 + 'ㅡ'자 눈 깜빡임 금강앵무 마스코트 컨트롤러
// =========================================================================
(function () {
  // ---------- 효과음: 파일 없이 브라우저에서 직접 만든다 ----------
  const SOUND_KEY = 'nj_sound';
  let audio = null;
  let soundOn = true;
  try { soundOn = localStorage.getItem(SOUND_KEY) !== 'off'; } catch { /* 저장소를 못 쓰면 켜 둔다 */ }

  // 발음은 0~100%, 효과음은 0~200% (발음의 최대치는 기기 음량이라 효과음을 낮추면 더 또렷하게 들린다)
  const VOLUME_KEY = 'nj_volume';
  const BOOST = 2.6; // 효과음 전체 크기
  const volume = { voice: 1, sfx: 1 };
  try {
    const saved = JSON.parse(localStorage.getItem(VOLUME_KEY)) || {};
    if (saved.voice >= 0 && saved.voice <= 1) volume.voice = saved.voice;
    if (saved.sfx >= 0 && saved.sfx <= 2) volume.sfx = saved.sfx;
  } catch { /* 기본값 */ }
  let master = null;
  window.NJVolume = {
    get: kind => volume[kind],
    set(kind, value) {
      volume[kind] = value;
      if (master) master.gain.value = volume.sfx * BOOST;
      try { localStorage.setItem(VOLUME_KEY, JSON.stringify(volume)); } catch { /* 무시 */ }
    }
  };

  function output() {
    if (!master) {
      master = audio.createGain();
      master.gain.value = volume.sfx * BOOST;
      // 크게 키워도 찢어지지 않게 넘치는 부분만 눌러 준다
      const limiter = audio.createDynamicsCompressor();
      limiter.threshold.value = -6;
      limiter.knee.value = 4;
      limiter.ratio.value = 12;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.15;
      master.connect(limiter).connect(audio.destination);
    }
    return master;
  }

  function context() {
    if (!soundOn) return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audio = audio || new Ctx();
    if (audio.state === 'suspended') audio.resume();
    return audio;
  }

  // 음 하나: 주파수(from→to), 시작 시점, 길이
  function tone(from, at, len, { to = from, type = 'sine', vol = 0.16 } = {}) {
    const ctx = context();
    if (!ctx) return;
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + len);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(gain).connect(output());
    osc.start(t);
    osc.stop(t + len + 0.02);
  }

  // 불이 붙는 '화르륵' 소리
  function whoosh(at, len) {
    const ctx = context();
    if (!ctx) return;
    const t = ctx.currentTime + at;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    src.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(300, t);
    filter.frequency.exponentialRampToValueAtTime(2200, t + len);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.3, t + len * 0.3);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(filter).connect(gain).connect(output());
    src.start(t);
  }

  // 오리 같은 '꽥': 톱니파를 콧소리 대역만 통과시킨다
  function quack(at = 0, pitch = 1, vol = 0.5) {
    const ctx = context();
    if (!ctx) return;
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(330 * pitch, t);
    osc.frequency.linearRampToValueAtTime(470 * pitch, t + 0.04);
    osc.frequency.exponentialRampToValueAtTime(240 * pitch, t + 0.19);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    gain.gain.setValueAtTime(vol, t + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    [[1050, 3, 1], [2300, 5, 0.6]].forEach(([freq, q, level]) => {
      const band = ctx.createBiquadFilter();
      const part = ctx.createGain();
      band.type = 'bandpass';
      band.frequency.value = freq * pitch;
      band.Q.value = q;
      part.gain.value = level;
      osc.connect(band).connect(part).connect(gain);
    });
    gain.connect(output());
    osc.start(t);
    osc.stop(t + 0.22);
  }

  const SFX = {
    quack() { quack(0, 0.95 + Math.random() * 0.15); },
    angry() { [0, 0.16, 0.32].forEach((at, i) => quack(at, 1.25 + i * 0.08, 0.6)); },
    lift() { quack(0, 1.3, 0.3); },
    tap() { tone(520, 0, 0.06, { to: 340, type: 'triangle', vol: 0.12 }); },
    stroke() { tone(700, 0, 0.07, { to: 1000, vol: 0.08 }); },
    pop() { tone(180, 0, 0.09, { to: 720, type: 'triangle', vol: 0.18 }); whoosh(0.02, 0.16); },
    write() { tone(660, 0, 0.1); tone(990, 0.08, 0.18); },
    correct() { tone(880, 0, 0.13); tone(1318.5, 0.1, 0.28); },
    wrong() { tone(233, 0, 0.18, { to: 196, type: 'square', vol: 0.07 }); tone(175, 0.17, 0.3, { to: 130, type: 'square', vol: 0.07 }); },
    flame() { whoosh(0, 0.5); tone(220, 0, 0.45, { to: 880, type: 'triangle', vol: 0.1 }); },
    complete() {
      [523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * 0.11, 0.2, { type: 'triangle' }));
      [523.25, 783.99, 1046.5].forEach(f => tone(f, 0.36, 0.7, { type: 'triangle', vol: 0.1 }));
    }
  };
  window.SFX = SFX;

  // 버튼을 누르면 '톡' (일본어 음성이 나오는 버튼과 정답 확인은 제외)
  document.addEventListener('click', e => {
    if (!e.isTrusted) return;
    const el = e.target.closest('button, .filter-chip');
    if (!el || el.matches('.audio-btn') || /speak|submitAnswer/i.test(el.getAttribute('onclick') || '')) return;
    if (el.id === 'writeSound') return;
    SFX.tap();
  }, true);

  const PRESSABLE = '.btn, .tab-btn, .filter-chip, .opt-btn, .word-chip, .kana-cell, .audio-btn, .jp-vk-key, .nav-btn, .goal-bar button, .nj-vh-tab, .nj-vh-chip, .nj-vh-btn, .nj-vh-icon-btn';
  document.addEventListener('click', e => {
    const btn = e.target.closest(PRESSABLE);
    if (!btn || btn.disabled || !btn.animate) return;
    const sig = el => [el.id, el.getAttribute('onclick'), JSON.stringify({ ...el.dataset }), el.id || el.getAttribute('onclick') || Object.keys(el.dataset).length ? '' : el.textContent.trim()].join('|');
    const key = sig(btn);
    requestAnimationFrame(() => {
      const el = btn.isConnected ? btn : [...document.querySelectorAll(PRESSABLE)].find(x => sig(x) === key);
      el?.animate(
        [{ transform: 'translateY(5px)', boxShadow: '0 0 0 transparent' }, { transform: 'translateY(5px)', boxShadow: '0 0 0 transparent', offset: 0.45 }, {}],
        { duration: 210, easing: 'ease-out' }
      );
    });
  }, true);
  // 아이폰에서도 누르는 동안 내려가 보이게
  document.addEventListener('touchstart', () => {}, { passive: true });

  function paintSoundToggle() {
    const btn = document.getElementById('soundToggle');
    if (btn) btn.textContent = soundOn ? '효과음 켜짐' : '효과음 꺼짐';
  }

  // 소리 크기 조절 (프로필 카드와 레슨 화면 스피커 버튼)
  function paintVolume() {
    document.querySelectorAll('[data-volume-panel]').forEach(panel => {
      const row = (kind, label, max) => `
        <label class="vol-row">
          <span>${label}</span>
          <input type="range" min="0" max="${max}" step="10" value="${Math.round(volume[kind] * 100)}" data-volume="${kind}">
          <output>${Math.round(volume[kind] * 100)}%</output>
        </label>`;
      panel.innerHTML = row('voice', '발음', 100) + row('sfx', '효과음', 200);
    });
  }
  document.addEventListener('input', e => {
    const slider = e.target.closest('[data-volume]');
    if (!slider) return;
    window.NJVolume.set(slider.dataset.volume, slider.value / 100);
    document.querySelectorAll(`[data-volume="${slider.dataset.volume}"]`).forEach(el => {
      el.value = slider.value;
      el.nextElementSibling.textContent = `${slider.value}%`;
    });
  });
  // 손을 떼면 그 크기로 한 번 들려준다
  document.addEventListener('change', e => {
    const kind = e.target.closest('[data-volume]')?.dataset.volume;
    if (kind === 'sfx') SFX.correct();
    if (kind === 'voice' && typeof speakJP === 'function' && volume.voice) speakJP('こんにちは');
  });
  document.addEventListener('click', e => {
    const pop = document.getElementById('volumePop');
    const button = document.getElementById('volumeButton');
    if (!pop || !button) return;
    const open = e.target.closest('#volumeButton') ? pop.hidden : !pop.hidden && Boolean(e.target.closest('#volumePop'));
    pop.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  });
  paintVolume();
  document.addEventListener('click', e => {
    if (!e.target.closest('#soundToggle')) return;
    soundOn = !soundOn;
    try { localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off'); } catch { /* 무시 */ }
    paintSoundToggle();
    SFX.correct();
  });
  paintSoundToggle();

  // 앵무새는 꼭 필요할 때만 말한다
  const ANGRY_AFTER = 5;      // 연속으로 이만큼 때리면 화냄
  const READ_AFTER = 12000;   // 이만큼 안 건드리면 책을 읽음

  let currentState = 'idle';
  let currentExpr = 'default';
  let stateTimer = null;
  let bubbleTimer = null;
  let readTimer = null;
  let pokeCount = 0;
  let lastPokeAt = 0;

  const PET_KEY = 'nj_mascot_pos';
  let pet = null;
  let petPos = loadPos(); // 화면 크기에 대한 비율 { x, y }
  let drag = null;
  let ignoreClick = false;

  function loadPos() {
    try {
      const p = JSON.parse(localStorage.getItem(PET_KEY));
      if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) return p;
    } catch { /* 저장소를 못 쓰면 기본 위치 */ }
    return null;
  }

  function savePos() {
    try { localStorage.setItem(PET_KEY, JSON.stringify(petPos)); } catch { /* 무시 */ }
  }

  // 화면 밖이나 하단 버튼 위로는 가지 않는다
  function placePet() {
    if (!pet) return;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const inLesson = document.getElementById('lessonModal')?.classList.contains('open');
    pet.classList.toggle('in-lesson', Boolean(inLesson)); // 공부할 때는 조금 작게
    pet.classList.remove('mini');
    const w = pet.offsetWidth || 117;
    const h = pet.offsetHeight || 112;
    const bar = document.querySelector(inLesson ? '#lessonFooter' : '.bottom-nav');
    const floor = (bar && bar.offsetHeight ? bar.getBoundingClientRect().top : vh) - h - 6;
    let x = petPos ? petPos.x * vw : vw - w - 8;
    let y = petPos ? petPos.y * vh : floor - 4;
    x = Math.min(Math.max(4, x), vw - w - 4);
    y = Math.min(Math.max(56, y), Math.max(56, floor));
    // 글씨 쓰는 칸을 가리면 작아져서 위로 비켜난다
    // 자판을 쓰는 동안은 글자를 가리지 않게 잠깐 숨고, 채점하면 다시 나온다
    const typing = inLesson && document.getElementById('jpVirtualKeyboard')
      && !document.getElementById('lessonFooter').matches('.correct, .wrong');
    pet.classList.toggle('typing', Boolean(typing));
    const board = inLesson && document.getElementById('writeBoard');
    let mini = false;
    if (board) {
      const b = board.getBoundingClientRect();
      if (x < b.right && x + w > b.left && y < b.bottom && y + h > b.top) {
        mini = true;
        x = vw - 62;
        y = Math.max(56, document.getElementById('lessonBody').getBoundingClientRect().top + 2);
      }
    }
    pet.classList.toggle('mini', mini);
    pet.style.left = `${Math.round(x)}px`;
    pet.style.top = `${Math.round(y)}px`;
    placeBubble();
  }

  function placeBubble() {
    const bubble = pet?.querySelector('[data-mascot-bubble]');
    if (!bubble || !bubble.textContent) return;
    const r = pet.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const w = bubble.offsetWidth;
    const h = bubble.offsetHeight;
    const center = r.left + r.width / 2;
    const left = Math.min(Math.max(8, center - w / 2), vw - w - 8);
    const below = r.top - h - 14 < 56;
    bubble.classList.toggle('below', below);
    bubble.style.left = `${Math.round(left - r.left)}px`;
    bubble.style.top = `${Math.round(below ? r.height + 12 : -h - 12)}px`;
    bubble.style.setProperty('--tail', `${Math.round(Math.min(Math.max(18, center - left), w - 18))}px`);
  }

  // ---------- 이어지는 동작: 등 뒤에서 꺼내고, 쓰고, 다시 넣는다 ----------
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || !document.body.animate;
  const wait = ms => new Promise(done => setTimeout(done, ms));
  const PROPS = {
    book: { hidden: 'translate(0px, 0px) scale(0.3)', peek: 'translate(40px, -6px) scale(0.45)', front: 'translate(0px, 0px) scale(0.5, 0.95)', open: 'translate(0px, 0px) scale(1, 1)', pose: 'reading' },
    phone: { hidden: 'translate(0px, 0px) scale(0.3)', peek: 'translate(40px, -6px) scale(0.5)', front: 'translate(0px, 0px) scale(1)', pose: 'reading' },
    paper: { hidden: 'translate(0px, 0px) scale(0.3)', peek: 'translate(40px, -6px) scale(0.45)', front: 'translate(0px, 0px) scale(0.5, 0.95)', open: 'translate(0px, 0px) scale(1, 1)', pose: 'reading' },
    apple: { hidden: 'translate(0px, 0px) scale(0.3)', peek: 'translate(40px, -6px) scale(0.6)', front: 'translate(0px, 0px) scale(1)', pose: 'eating', grip: 'hugging' },
    scroll: { hidden: 'translate(0px, 0px) scale(0.3)', peek: 'translate(40px, -6px) scale(0.6)', front: 'translate(0px, 0px) scale(1)', pose: 'loaded', grip: 'hauling' },
    popper: { hidden: 'translate(-48px, 6px) scale(0.4)', peek: 'translate(8px, 10px) scale(0.7)', front: 'translate(0px, 0px) scale(1)', pose: 'popping' }
  };

  const move = (el, from, to, ms, easing = 'cubic-bezier(.4,0,.2,1)') => {
    el.style.transform = to;
    return el.animate([{ transform: from }, { transform: to }], { duration: ms, easing }).finished.catch(() => {});
  };

  // 누르거나 내려놓을 때 몸을 눌렀다 튕긴다. 부를 때마다 처음부터 다시 움직인다
  const JELLY = {
    poke: [[1.2, 0.76, 0], [0.88, 1.14, -5], [1.08, 0.92, 0], [0.97, 1.03, 0]]
  };
  function jelly(box, name, ms) {
    if (!box?.animate || calm()) return;
    box.macawJelly?.cancel();
    const steps = JELLY[name].map(([x, y, up]) => ({ transform: `translateY(${up}px) scale(${x}, ${y})` }));
    box.macawJelly = box.animate([{ transform: 'none' }, ...steps, { transform: 'none' }], { duration: ms, easing: 'ease-in-out' });
  }

  // 새 동작을 시작하면 이전 동작은 그 자리에서 멈춘다
  function begin(box) {
    const token = {};
    box.macawAct = token;
    return () => box.isConnected && box.macawAct === token;
  }

  // 소품과 자세를 바로 정리
  function reset(box) {
    if (!box) return;
    box.macawAct = null;
    box.macawHolding = null;
    box.classList.remove('reaching', 'reading', 'popping', 'flip', 'holding', 'walking', 'sitting', 'lying', 'eating', 'munch', 'loaded', 'handsy', 'hugging', 'hauling', 'chomp');
    delete box.dataset.bite;
    box.querySelectorAll('.macaw-book, .macaw-popper, .macaw-phone, .macaw-paper, .macaw-apple, .macaw-scroll').forEach(el => {
      el.getAnimations().forEach(a => a.cancel());
      el.style.opacity = '';
      el.style.transform = '';
    });
  }

  async function takeOut(box, name, alive) {
    const prop = PROPS[name];
    const svg = box.querySelector('svg');
    const el = svg.querySelector(`.macaw-${name}`);
    box.classList.add('reaching');          // 날개를 뒤로 뻗고 돌아본다
    await wait(220);
    if (!alive()) return null;
    svg.insertBefore(el, svg.querySelector('#macaw-tail')); // 몸 뒤에서
    el.style.opacity = '1';
    await move(el, prop.hidden, prop.peek, 230);              // 옆으로 삐죽 나오고
    if (!alive()) return null;
    svg.appendChild(el);                                      // 앞으로 가져온다
    box.classList.remove('reaching');
    box.classList.add(prop.pose);
    box.macawHolding = name;
    await move(el, prop.peek, prop.front, 300);
    return alive() ? el : null;
  }

  // 날개를 앞으로 모아 소품을 잡는다 / 다시 벌린다
  function grip(box, name) {
    const svg = box.querySelector('svg');
    const hands = svg.querySelector('.macaw-hands');
    svg.appendChild(hands);
    box.classList.add('handsy');
    getComputedStyle(hands.firstElementChild).transform; // 처음 자리를 먼저 잡아야 부드럽게 움직인다
    box.classList.add(PROPS[name].grip);
  }
  async function ungrip(box, name) {
    box.classList.remove(PROPS[name].grip, 'chomp');
    await wait(240);
    box.classList.remove('handsy');
  }

  async function putAway(box, alive) {
    const name = box.macawHolding;
    if (!name) { reset(box); return; }
    const prop = PROPS[name];
    const svg = box.querySelector('svg');
    const el = svg.querySelector(`.macaw-${name}`);
    if (prop.open) await move(el, prop.open, prop.front, 200); // 책은 먼저 덮는다
    if (prop.grip) await ungrip(box, name);
    if (!alive()) return;
    box.classList.remove(prop.pose);
    box.classList.add('reaching');
    await move(el, prop.front, prop.peek, 260);
    if (!alive()) return;
    svg.insertBefore(el, svg.querySelector('#macaw-tail'));
    await move(el, prop.peek, prop.hidden, 240);
    if (!alive()) return;
    reset(box);
  }

  // 지금 보는 앱에 맞춰: 'phone'은 핸드폰, 'read'는 책이나 신문, 'any'는 아무거나
  const SCENES = { phone: ['phone'], read: ['book', 'paper', 'apple'], any: ['book', 'paper', 'phone', 'apple'], site: ['book', 'apple'] };
  const HOBBIES = SCENES.any;
  let scene = window.NJ_PET ? 'any' : 'site'; // 펫 창에서는 아무거나, 사이트에서는 책

  // 가만히 두면 책을 꺼내 읽는다 (공부 중에는 산만하지 않게 읽지 않음)
  async function startReading() {
    const box = pet?.querySelector('[data-mascot-box]');
    if (!box || calm()) return;
    const alive = begin(box);
    hideBubbles();
    applyVisuals('idle', 'default');
    const name = SCENES[scene][Math.floor(Math.random() * SCENES[scene].length)];
    const item = await takeOut(box, name, alive);
    if (!item) return;
    if (name === 'apple') return eatApple(box, item, alive);
    if (PROPS[name].open) await move(item, PROPS[name].front, PROPS[name].open, 300); // 펼친다
    // 한참 지나면 넣고 다른 것을 꺼낸다
    if (alive() && SCENES[scene].length > 1) readTimer = setTimeout(restartIdle, 60000 + Math.random() * 60000);
  }

  // 사과를 세 입에 먹는다. 손은 내내 사과를 잡고 있다
  async function eatApple(box, apple, alive) {
    grip(box, 'apple');
    await wait(700);
    for (let bite = 1; bite <= 3; bite++) {
      if (!alive()) return;
      box.classList.add('chomp');
      await move(apple, PROPS.apple.front, 'translate(0px, -10px) scale(1)', 220);
      if (!alive()) return;
      box.dataset.bite = bite;
      box.classList.add('munch');
      box.classList.remove('chomp');
      await move(apple, 'translate(0px, -10px) scale(1)', PROPS.apple.front, 260);
      await wait(520);
      if (!alive()) return;
      box.classList.remove('munch');
      await wait(1100);
    }
    if (!alive()) return;
    await ungrip(box, 'apple');
    if (!alive()) return;
    reset(box);
    restartIdle();
  }

  // ---------- 글자 쓰기의 가나 화면: 종이뭉치(암기 꿀팁)를 낑낑 들고 있는다 ----------
  const tipsKind = () => (window.NJ_PET ? null : window.NJTipsKind?.() || null);
  const CALLS = ['이거 봐!', '꿀팁 있어!', '눌러 봐!'];
  let offering = false;
  let nextCall = 0;
  function callOut() {
    showBubble(CALLS[Math.floor(Math.random() * CALLS.length)], 2200);
    nextCall = Date.now() + 20000 + Math.random() * 10000;
  }
  async function offerTips() {
    const box = pet?.querySelector('[data-mascot-box]');
    if (offering || !box || drag || pet.classList.contains('away')) return;
    const want = tipsKind() && !document.getElementById('lessonModal')?.classList.contains('open');
    const has = box.macawHolding === 'scroll';
    if (Boolean(want) === has) {
      const reading = document.getElementById('tipsPage');
      if (has && Date.now() > nextCall && !(reading && !reading.hidden)) callOut();
      return;
    }
    offering = true;
    clearTimeout(readTimer);
    if (want) {
      if (box.macawHolding) await putAway(box, begin(box));
      reset(box);
      if (calm()) holdStill(box);
      else await takeOut(box, 'scroll', begin(box));
      if (box.macawHolding === 'scroll') {
        grip(box, 'scroll');
        if (!drag) callOut();
      }
    } else {
      hideBubbles();
      if (calm()) reset(box);
      else await putAway(box, begin(box));
      restartIdle();
    }
    offering = false;
  }
  // 움직임 줄이기를 켠 기기에서는 바로 들고 있게
  function holdStill(box) {
    const svg = box.querySelector('svg');
    const el = svg.querySelector('.macaw-scroll');
    svg.appendChild(el);
    el.style.opacity = '1';
    box.macawHolding = 'scroll';
    box.classList.add('loaded');
  }
  if (!window.NJ_PET) setInterval(offerTips, 400);

  function restartIdle(delay) {
    clearTimeout(readTimer);
    if (tipsKind()) return; // 종이뭉치를 든 동안은 다른 걸 꺼내지 않는다
    if (scene === 'phone') return; // 폰 볼 때는 넣지 않는다
    const box = pet?.querySelector('[data-mascot-box]');
    if (HOBBIES.includes(box?.macawHolding) || box?.classList.contains('reaching')) putAway(box, begin(box));
    readTimer = setTimeout(() => {
      if (!pet || drag || pet.classList.contains('away') || document.getElementById('lessonModal')?.classList.contains('open')) return;
      startReading();
    }, typeof delay === 'number' ? delay : READ_AFTER);
  }

  const petBox = () => pet?.querySelector('[data-mascot-box]');
  let acting = false;
  let fetching = false;

  // 폰 보는 앱에서는 무슨 일이 있어도 다시 폰을 꺼낸다
  async function keepPhone() {
    const box = petBox();
    if (fetching || scene !== 'phone' || drag || !box || calm() || box.macawHolding === 'phone') return;
    fetching = true;
    clearTimeout(readTimer);
    stand();
    if (box.macawHolding) await putAway(box, begin(box));
    reset(box);
    if (scene === 'phone' && !drag) await takeOut(box, 'phone', begin(box));
    fetching = false;
  }
  if (window.NJ_PET) setInterval(keepPhone, 1200);

  // 폰을 손에 든 채로 (들려서 버둥거릴 때)
  function holdPhone(box) {
    const svg = box.querySelector('svg');
    const el = svg.querySelector('.macaw-phone');
    svg.appendChild(el);
    el.style.opacity = '1';
    el.style.transform = PROPS.phone.front;
    box.macawHolding = 'phone';
    box.classList.add('holding');
  }

  // 'walking', 'sitting', 'lying'
  async function act(name, direction) {
    const box = petBox();
    if (!box || scene === 'phone' || drag || calm()) return;
    clearTimeout(readTimer);
    acting = true;
    if (box.macawHolding) await putAway(box, begin(box));
    if (!acting || scene === 'phone' || drag) return;
    reset(box);
    box.classList.add(name);
    if (name === 'walking' && direction > 0) box.classList.add('flip');
  }

  function stand() {
    const box = petBox();
    box?.classList.remove('walking', 'sitting', 'lying', 'flip');
    if (!acting) return;
    acting = false;
    restartIdle();
  }

  function liftPet() {
    drag.on = true;
    clearTimeout(readTimer);
    const box = pet.querySelector('[data-mascot-box]');
    if (box.macawHolding !== 'scroll') reset(box); // 종이뭉치는 들려 가면서도 안 놓는다
    hideBubbles();
    pet.classList.add('dragging');
    SFX.lift();
  }

  // 꾹 누르면 들어 올려 원하는 곳으로 옮긴다
  function bindDrag() {
    const box = pet.querySelector('[data-mascot-box]');
    box.addEventListener('contextmenu', e => e.preventDefault());
    box.addEventListener('pointerdown', e => {
      e.preventDefault();
      ignoreClick = false;
      const r = pet.getBoundingClientRect();
      drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, x0: e.clientX, y0: e.clientY, on: false };
      box.setPointerCapture(e.pointerId);
      drag.timer = setTimeout(() => {
        if (!drag) return;
        liftPet();
        navigator.vibrate?.(25);
      }, 320);
    });
    box.addEventListener('pointermove', e => {
      if (!drag) return;
      // 마우스는 바로 끌어도 옮겨진다
      if (!drag.on && e.pointerType === 'mouse' && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6) {
        clearTimeout(drag.timer);
        liftPet();
      }
      if (!drag.on) return;
      // 좌우나 위아래로 빠르게 여러 번 흔들면 어지러워한다
      drag.shake = drag.shake || { x: { at: e.clientX, dir: 0, n: 0, t: 0 }, y: { at: e.clientY, dir: 0, n: 0, t: 0 } };
      for (const [axis, value] of [['x', e.clientX], ['y', e.clientY]]) {
        const s = drag.shake[axis];
        if ((value - s.at) * s.dir > 0) s.at = value;
        else if (Math.abs(value - s.at) > 24) {
          s.dir = value > s.at ? 1 : -1;
          s.at = value;
          s.n = e.timeStamp - s.t > 450 ? 1 : s.n + 1;
          s.t = e.timeStamp;
          if (s.n >= 5) dizzy();
        }
      }
      petPos = { x: (e.clientX - drag.dx) / document.documentElement.clientWidth, y: (e.clientY - drag.dy) / window.innerHeight };
      placePet();
    });
    const end = () => {
      if (!drag) return;
      clearTimeout(drag.timer);
      if (drag.on) {
        ignoreClick = true;
        const r = pet.getBoundingClientRect();
        petPos = { x: r.left / document.documentElement.clientWidth, y: r.top / window.innerHeight };
        savePos();
      }
      pet.classList.remove('dragging');
      if (drag.on) {
        // 내려놓으면 살짝 눌렸다 일어난다
        const box = pet.querySelector('[data-mascot-box]');
        box.classList.add('landing');
        setTimeout(() => box.classList.remove('landing'), 500);
        jelly(box, 'poke', 620);
      }
      drag = null;
      restartIdle();
    };
    box.addEventListener('pointerup', end);
    box.addEventListener('pointercancel', end);
  }

  // 색종이: (x, y)에서 angle 방향 부채꼴로 뿜는다
  function confetti(x, y, angle, delay = 0) {
    const colors = ['#EF3E3E', '#FFC414', '#1C86F2', '#35C46A', '#FF9420', '#FF6FA0'];
    for (let i = 0; i < 34; i++) {
      const bit = document.createElement('i');
      bit.className = `confetti ${['', 'dot', 'curl'][i % 3]}`;
      bit.style.left = `${x}px`;
      bit.style.top = `${y}px`;
      bit.style.color = colors[i % colors.length];
      document.body.appendChild(bit);
      const a = angle + (Math.random() - 0.5) * 1.1;
      const dist = 50 + Math.random() * 130;
      const dx = Math.cos(a) * dist;
      const dy = Math.sin(a) * dist;
      bit.animate([
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) rotate(220deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx * 1.2}px,${dy + 90}px) rotate(460deg)`, opacity: 0 }
      ], { duration: 900 + Math.random() * 500, delay, easing: 'cubic-bezier(.15,.7,.45,1)', fill: 'backwards' })
        .onfinish = () => bit.remove();
    }
  }

  async function popper(box, shots = 1) {
    if (!box || calm()) return;
    reset(box);
    const alive = begin(box);
    const inFinale = Boolean(box.closest('.finale'));
    const rect = box.getBoundingClientRect();
    // 화면 오른쪽에 있으면 몸을 돌려 왼쪽 위를 향해 쏜다
    const flip = !inFinale && rect.left + rect.width / 2 > document.documentElement.clientWidth / 2;
    box.classList.toggle('flip', flip);
    const el = await takeOut(box, 'popper', alive);
    if (!el) return;
    await wait(120);
    for (let n = 0; n < shots && alive(); n++) {
      SFX.pop();
      // 살짝 뒤로 밀렸다가 돌아온다
      el.animate([{ transform: 'none' }, { transform: 'translate(-3px, 3px) rotate(-7deg)', offset: 0.25 }, { transform: 'none' }], { duration: 360, easing: 'ease-in-out' });
      const r = box.getBoundingClientRect();
      const angle = inFinale ? -1.75 : flip ? -2.2 : -0.94;
      confetti(r.left + r.width * (flip ? 0.01 : 0.99), r.top + r.height * 0.31, angle);
      await wait(420);
    }
    await wait(260);
    if (alive()) await putAway(box, alive);
  }

  const boxHolding = () => pet?.querySelector('[data-mascot-box]')?.macawHolding;

  // ---------- 잡고 흔들면 어지러워한다 ----------
  const dizzyStyle = document.createElement('style');
  dizzyStyle.textContent = `
    .macaw-phone, .macaw-paper, .macaw-apple, .macaw-scroll { opacity: 0; pointer-events: none; transform-box: view-box; transform-origin: 50px 72px; }
    .macaw-apple .bite1, .macaw-apple .bite2, [data-bite] .macaw-apple .bite0 { display: none; }
    [data-bite="1"] .macaw-apple .bite1, [data-bite="2"] .macaw-apple .bite2 { display: inline; }
    [data-bite="3"] .macaw-apple { display: none; }
    .macaw-munch { opacity: 0; pointer-events: none; }
    .eye-bag { fill: #7B5A86; opacity: 0; transition: opacity 1.5s; }
    .phone-light { opacity: 0; pointer-events: none; }
    .mascot-container.tired .eye-bag { opacity: 0.95; }
    .mascot-container.tired #eye-left, .mascot-container.tired #eye-right { ry: 2.4px; }
    .mascot-container.tired .mascot-svg { filter: brightness(0.93) saturate(0.85); }
    .mascot-container.tired .phone-light { opacity: 0.5; filter: blur(5px); animation: phoneLight 3.2s linear infinite; }
    @keyframes phoneLight { 0%, 100% { fill: #5CC8FF; } 25% { fill: #C58BFF; } 50% { fill: #FF9BC8; } 75% { fill: #FFE36B; } }
    .phone-shake { transform-box: view-box; transform-origin: 50px 80px; }
    .mascot-container.munch .macaw-munch { opacity: 1; animation: munch 0.35s ease-out; transform-box: view-box; transform-origin: 50px 52px; }
    .mascot-container.munch #eye-left, .mascot-container.munch #eye-right { ry: 1px; }
    .mascot-container.munch .crumb { animation: crumb 0.7s ease-in forwards; }
    .macaw-hands { display: none; pointer-events: none; }
    .mascot-container.handsy .macaw-hands { display: inline; }
    .mascot-container.handsy #wing-left, .mascot-container.handsy #wing-right { opacity: 0; animation: none !important; }
    .macaw-hands .hand { transition: transform 0.22s ease; }
    .macaw-hands .hand path:first-child { stroke: #B93232; stroke-width: 1.2; }
    .mascot-container.hugging .hand.left { transform: translate(6px, 15px); }
    .mascot-container.hugging .hand.right { transform: translate(-6px, 15px); }
    .mascot-container.hugging.chomp .hand.left { transform: translate(6px, 5px); }
    .mascot-container.hugging.chomp .hand.right { transform: translate(-6px, 5px); }
    .mascot-container.hauling .hand.left { transform: translate(7px, 23px); }
    .mascot-container.hauling .hand.right { transform: translate(-7px, 23px); }
    .haul-sweat { opacity: 0; }
    .macaw-pet.dragging .mascot-container .haul-sweat { display: none; }
    .mascot-container.loaded .stack-sway, .mascot-container.loaded.handsy .macaw-hands { transform-box: view-box; transform-origin: 50px 91px; animation: teeter 1.7s ease-in-out infinite; }
    .mascot-container.loaded #macaw-body { animation: strain 1.7s ease-in-out infinite; }
    .mascot-container.loaded .haul-sweat { animation: drip 2.4s ease-in infinite; }
    @keyframes teeter { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
    @keyframes strain { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(1.5px) scale(1.02, 0.98); } }
    @keyframes drip { 0% { opacity: 0; transform: translateY(-3px); } 20%, 60% { opacity: 1; } 85%, 100% { opacity: 0; transform: translateY(9px); } }
    @media (prefers-reduced-motion: reduce) { .mascot-container.loaded * { animation: none !important; } .mascot-container.loaded .haul-sweat { opacity: 1; } }
    @keyframes munch { from { transform: scale(0.6); } 70% { transform: scale(1.12); } to { transform: scale(1); } }
    @keyframes crumb { to { transform: translateY(26px); opacity: 0; } }
    .macaw-dizzy { opacity: 0; pointer-events: none; }
    .mascot-container.dizzy .macaw-dizzy { opacity: 1; }
    .mascot-container.dizzy #eye-left, .mascot-container.dizzy #eye-right { opacity: 0; }
    .mascot-container.dizzy #beak-open { opacity: 1; }
    .mascot-container.dizzy .mascot-svg { transform-origin: 50% 88%; animation: woozy 1.1s ease-in-out infinite; }
    .macaw-dizzy .swirl { transform-box: view-box; transform-origin: 39.5px 34px; animation: swirl 0.8s linear infinite; }
    .macaw-dizzy .swirl.right { transform-origin: 60.5px 34px; }
    .macaw-dizzy .star { animation: orbit 1.2s linear infinite; }
    .macaw-dizzy .star.two { animation-delay: -0.4s; }
    .macaw-dizzy .star.three { animation-delay: -0.8s; }
    @keyframes swirl { to { transform: rotate(360deg); } }
    @keyframes woozy { 0%, 100% { transform: rotate(-6deg); } 50% { transform: rotate(6deg); } }
    @keyframes orbit {
      0%, 100% { transform: translate(27px, 0); } 16.7% { transform: translate(13px, 5px); }
      33.3% { transform: translate(-13px, 5px); } 50% { transform: translate(-27px, 0); }
      66.7% { transform: translate(-13px, -5px); } 83.3% { transform: translate(13px, -5px); }
    }`;
  document.head.appendChild(dizzyStyle);
  let dizzyTimer = null;
  function dizzy() {
    const box = pet?.querySelector('[data-mascot-box]');
    if (!box) return;
    if (!box.classList.contains('dizzy')) SFX.quack();
    box.classList.add('dizzy');
    clearTimeout(dizzyTimer);
    dizzyTimer = setTimeout(() => box.classList.remove('dizzy'), 2600);
  }

  // 톡 건드리면 꽥. 계속 때리면 화낸다
  function handleMascotPoke() {
    const now = Date.now();
    pokeCount = now - lastPokeAt < 1500 ? pokeCount + 1 : 1;
    lastPokeAt = now;
    restartIdle();
    jelly(pet.querySelector('[data-mascot-box]'), 'poke', 520);
    if (boxHolding() === 'popper') reset(pet.querySelector('[data-mascot-box]'));

    const inLesson = document.getElementById('lessonModal')?.classList.contains('open');
    const back = { durationMs: 700, fallbackState: inLesson ? 'learning' : 'idle', fallbackExpr: inLesson ? 'confident' : 'default' };
    if (pokeCount >= ANGRY_AFTER) {
      SFX.angry();
      trigger('angry', 'angry', { ...back, durationMs: 1800 });
      showBubble('그만 때려!!', 1800);
    } else {
      SFX.quack();
      hideBubbles();
      // 세 번째부터는 슬슬 눈썹이 올라간다
      trigger('poked', pokeCount >= 3 ? 'annoyed' : 'surprised', { ...back, durationMs: pokeCount >= 3 ? 1500 : 700 });
    }
  }

  document.addEventListener('click', e => {
    const box = e.target.closest('[data-mascot-box]');
    if (!box) return;
    e.stopPropagation();
    if (ignoreClick) { ignoreClick = false; return; }
    if (box.macawHolding === 'scroll' && tipsKind()) {
      window.NJOpenTips(tipsKind());
      return;
    }
    handleMascotPoke();
  }, true);

  window.addEventListener('resize', placePet);

  function buildMacawMarkup(sizeClass) {
    return `
      <div class="mascot-container ${sizeClass} state-idle" data-mascot-box data-mascot-expr="default">
        <svg class="mascot-svg" viewBox="0 0 108 100" role="img" aria-label="아카링고 금강앵무 캐릭터">
          <!-- 몸통 뒤쪽 안쪽에 겹쳐 자연스럽게 붙은 꼬리 -->
          <g id="macaw-tail" class="macaw-part">
            <path d="M64 62 C80 60, 95 66, 103 75 C94 80, 78 78, 63 72 Z" fill="#D94343" />
            <path d="M82 66 C91 68, 98 71, 103 75 C96 78, 88 77, 81 74 Z" fill="#4D8FD8" />
            <path d="M72 64 C78 66, 83 68, 87 71 C81 72, 76 71, 71 68 Z" fill="#F2C94C" />
          </g>

          <!-- 모서리가 둥근 네모 두 발 -->
          <g id="foot-left" class="macaw-part">
            <rect x="27" y="78" width="16" height="9" rx="4.5" ry="4.5" fill="#F2994A" />
          </g>
          <g id="foot-right" class="macaw-part">
            <rect x="57" y="78" width="16" height="9" rx="4.5" ry="4.5" fill="#F2994A" />
          </g>

          <!-- 왼쪽 날개 -->
          <g id="wing-left" class="macaw-part">
            <path d="M24 38 C11 42, 10 60, 21 66 C26 62, 28 49, 24 38 Z" fill="#D94343" />
            <path d="M17 42 C12 46, 12 52, 15 56 C18 51, 20 46, 21 43 Z" fill="#F2C94C" />
            <path d="M13 54 C12 60, 16 64, 21 66 C18 61, 17 58, 16 54 Z" fill="#4D8FD8" />
          </g>

          <!-- 오른쪽 날개 -->
          <g id="wing-right" class="macaw-part">
            <path d="M76 38 C89 42, 90 60, 79 66 C74 62, 72 49, 76 38 Z" fill="#D94343" />
            <path d="M83 42 C88 46, 88 52, 85 56 C82 51, 80 46, 79 43 Z" fill="#F2C94C" />
            <path d="M87 54 C88 60, 84 64, 79 66 C82 61, 83 58, 84 54 Z" fill="#4D8FD8" />
          </g>

          <!-- 머리와 몸통을 하나로 연결한 둥근 실루엣 + 얼굴 패치 + 눈 + 부리 -->
          <g id="macaw-body" class="macaw-part">
            <path d="M24 34 C24 14, 38 9, 50 9 C62 9, 76 14, 76 34 C78 55, 72 80, 50 80 C28 80, 22 55, 24 34 Z" fill="#D94343" />

            <!-- 눈 주변 부드러운 흰색 얼굴 패치 -->
            <g id="face-patch" class="macaw-part">
              <ellipse cx="38.5" cy="34" rx="10.5" ry="12.5" fill="#FFFDF9" />
              <ellipse cx="61.5" cy="34" rx="10.5" ry="12.5" fill="#FFFDF9" />
            </g>

            <!-- 검은 눈('ㅡ' 형태로 납작해지며 깜빡임) -->
            <ellipse id="eye-left" class="macaw-part" cx="39.5" cy="34" rx="3.8" ry="4.4" fill="#292929" />
            <ellipse id="eye-right" class="macaw-part" cx="60.5" cy="34" rx="3.8" ry="4.4" fill="#292929" />

            <!-- 폰을 오래 보면 생기는 다크써클 -->
            <path class="eye-bag" d="M32 39 Q39.5 49 47 39 Q39.5 43 32 39 Z M53 39 Q60.5 49 68 39 Q60.5 43 53 39 Z" />

            <!-- 금강앵무 특유의 굽은 검은 부리 -->
            <g id="beak-part" class="macaw-part">
              <path d="M44 38 Q50 35 56 38 L52 50 Q50 53 47 50 Z" fill="#292929" />
              <ellipse id="beak-open" cx="50" cy="51" rx="3" ry="2" fill="#FFFDF9" />
            </g>
            <!-- 기쁠 때: 웃는 눈 + 반짝임 -->
          <g class="macaw-joy">
            <path d="M34.5 35.5 Q39.5 28.5 44.5 35.5 M55.5 35.5 Q60.5 28.5 65.5 35.5" fill="none" stroke="#292929" stroke-width="3" stroke-linecap="round" />
            <path class="macaw-spark" d="M12 8 L14.4 15 L21 17.4 L14.4 19.8 L12 27 L9.6 19.8 L3 17.4 L9.6 15 Z" fill="#F2C94C" />
            <path class="macaw-spark late" d="M93 4 L94.8 9 L100 10.8 L94.8 12.6 L93 18 L91.2 12.6 L86 10.8 L91.2 9 Z" fill="#F2C94C" />
          </g>

          <!-- 화났을 때: 눈썹 + 힘줄 표시 -->
          <g class="macaw-anger">
            <ellipse class="macaw-flush" cx="50" cy="30" rx="25" ry="17" fill="#FF2A1A" />
            <path class="macaw-brow" d="M32 25 L45 30.5 M68 25 L55 30.5" stroke="#292929" stroke-width="3" stroke-linecap="round" />
            <path class="macaw-vein" d="M80 8 Q84 12 80 16 M92 8 Q88 12 92 16 M80 8 Q84 12 80 16 M82 6 Q86 10 90 6 M82 18 Q86 14 90 18" fill="none" stroke="#E0262C" stroke-width="2.6" stroke-linecap="round" />
          </g>

          <!-- 틀렸을 때: 얼굴에 드리우는 그늘과 땀방울 -->
          <g class="macaw-gloom">
            <path d="M24 36 C23 14, 38 9, 50 9 C62 9, 77 14, 76 36 Q63 24 50 28 Q37 24 24 36 Z" fill="#232B55" opacity="0.55" />
            <path d="M33 13 V25 M39 11 V27 M45 10 V22 M55 10 V22 M61 11 V27 M67 13 V25" stroke="#141A3A" stroke-width="1.8" stroke-linecap="round" />
            <path class="macaw-sweat" d="M84 14 C88 21, 91 24, 91 28 A6 6 0 0 1 79 28 C79 24, 81 20, 84 14 Z" fill="#8FD0FF" stroke="#2F7FC1" stroke-width="1.5" />
          </g>
          <!-- 흔들면: 빙글빙글 눈 + 머리 위 별 -->
          <g class="macaw-dizzy">
            <path class="swirl left" d="M39.5 34 a1 1 0 0 1 2 0 a2 2 0 0 1 -4 0 a3 3 0 0 1 6 0 a4 4 0 0 1 -8 0" fill="none" stroke="#292929" stroke-width="1.6" stroke-linecap="round" />
            <path class="swirl right" d="M60.5 34 a1 1 0 0 1 2 0 a2 2 0 0 1 -4 0 a3 3 0 0 1 6 0 a4 4 0 0 1 -8 0" fill="none" stroke="#292929" stroke-width="1.6" stroke-linecap="round" />
            <path class="star" d="M50 3 L52 7.5 L56.5 9 L52 10.5 L50 15 L48 10.5 L43.5 9 L48 7.5 Z" fill="#F2C94C" />
            <path class="star two" d="M50 3 L52 7.5 L56.5 9 L52 10.5 L50 15 L48 10.5 L43.5 9 L48 7.5 Z" fill="#F2C94C" />
            <path class="star three" d="M50 3 L52 7.5 L56.5 9 L52 10.5 L50 15 L48 10.5 L43.5 9 L48 7.5 Z" fill="#F2C94C" />
          </g>
          </g>

          <!-- 대기: 책 -->
          <g class="macaw-book">
            <path d="M16 57 Q33 52 50 60 Q67 52 84 57 L84 82 Q67 77 50 85 Q33 77 16 82 Z" fill="#3F6FB5" />
            <path d="M20 57 Q35 54 50 61 L50 80 Q35 73 20 77 Z" fill="#FFFDF6" />
            <path d="M80 57 Q65 54 50 61 L50 80 Q65 73 80 77 Z" fill="#FFFDF6" />
            <path d="M25 62 Q35 61 45 65 M25 67 Q35 66 45 70 M25 72 Q33 71 40 73.5 M55 65 Q65 61 75 62 M55 70 Q65 66 75 67" fill="none" stroke="#C9CED8" stroke-width="1.6" stroke-linecap="round" />
            <path class="macaw-page" d="M50 61 Q65 54 80 57 L80 77 Q65 73 50 80 Z" fill="#F3EEE0" />
            <ellipse cx="17" cy="70" rx="5" ry="7" fill="#D94343" />
            <ellipse cx="83" cy="70" rx="5" ry="7" fill="#D94343" />
          </g>

          <!-- 대기: 핸드폰 (뒷면이 보인다) -->
          <g class="macaw-phone">
            <ellipse class="phone-light" cx="50" cy="55" rx="27" ry="18" />
            <g class="phone-shake">
              <rect x="37" y="55" width="26" height="35" rx="6" fill="#3A404D" />
              <circle cx="44" cy="62" r="2.800" fill="#1F232C" />
              <circle cx="44" cy="62" r="1.100" fill="#8FB8FF" />
              <ellipse class="thumb left" cx="36" cy="77" rx="5.500" ry="7" fill="#D94343" />
              <ellipse class="thumb right" cx="64" cy="77" rx="5.500" ry="7" fill="#D94343" />
            </g>
            <g class="tap-marks" opacity="0">
              <path d="M31 56 L26 51 M34 51 L32 45 M69 56 L74 51 M66 51 L68 45" fill="none" stroke="#FF9F1A" stroke-width="2.600" stroke-linecap="round" />
            </g>
          </g>

          <!-- 대기: 신문 -->
          <g class="macaw-paper">
            <path d="M12 56 L50 59 L88 56 L88 85 L50 88 L12 85 Z" fill="#F3F1EA" />
            <path d="M50 59 V88" stroke="#D5D1C5" stroke-width="1.600" />
            <path d="M18 63 L44 65 M56 65 L82 63" stroke="#4A4E57" stroke-width="3.200" stroke-linecap="round" />
            <path d="M18 70 L44 72 M18 75 L44 77 M18 80 L36 81.500 M56 72 L68 71 M56 77 L68 76 M56 81.500 L82 79.500" stroke="#B9BDC6" stroke-width="1.600" stroke-linecap="round" />
            <rect x="72" y="68" width="11" height="9" rx="1" fill="#B9BDC6" />
            <ellipse cx="13" cy="72" rx="5" ry="7" fill="#D94343" />
            <ellipse cx="87" cy="72" rx="5" ry="7" fill="#D94343" />
          </g>

          <!-- 대기: 사과 (세 입) -->
          <g class="macaw-apple">
            <g class="bite0">
              <path d="M50 58 C55 53 67 55 66 69 C65 80 58 86 50 82 C42 86 35 80 34 69 C33 55 45 53 50 58 Z" fill="#E5322D" stroke="#FFF8E7" stroke-width="2.6" stroke-linejoin="round" />
            </g>
            <g class="bite1">
              <path d="M50 58 C53 55.5 56 55 59 55.5 Q55 60 60 62.500 Q55 67 61 69.500 Q58 73 64.500 74 C61 82 56 85 50 82 C42 86 35 80 34 69 C33 55 45 53 50 58 Z" fill="#E5322D" stroke="#FFF8E7" stroke-width="2.6" stroke-linejoin="round" />
              <path d="M59 55.5 Q55 60 60 62.500 Q55 67 61 69.500 Q58 73 64.500 74" fill="none" stroke="#FFD98A" stroke-width="2" stroke-linejoin="round" />
            </g>
            <g class="bite2">
              <path d="M50 58 C53 55.5 56 55 59 55.5 Q55 60 60 62.500 Q55 67 61 69.500 Q58 73 64.500 74 C61 82 56 85 50 82 C44 85 38 82 36 75 Q43 74 39 69.500 Q45 66 40 62.500 Q45 60 41 56 C45 55 48 56 50 58 Z" fill="#E5322D" stroke="#FFF8E7" stroke-width="2.6" stroke-linejoin="round" />
              <path d="M59 55.5 Q55 60 60 62.500 Q55 67 61 69.500 Q58 73 64.500 74 M36 75 Q43 74 39 69.500 Q45 66 40 62.500 Q45 60 41 56" fill="none" stroke="#FFD98A" stroke-width="2" stroke-linejoin="round" />
            </g>
            <g class="core">
              <path d="M50 58 Q50 52 53 49" fill="none" stroke="#7A4A22" stroke-width="2.6" stroke-linecap="round" />
              <path d="M52 53 Q58 47 63 51 Q58 57 52 53 Z" fill="#3FA34D" />
              <ellipse cx="44" cy="65" rx="2.400" ry="4" transform="rotate(28 44 65)" fill="#FF8A80" />
            </g>
          </g>
          <g class="macaw-munch">
            <path d="M70 44 L76 39 M72 52 L80 51 M70 60 L76 64" fill="none" stroke="#FF9F1A" stroke-width="3" stroke-linecap="round" />
            <path d="M28 46 L22 41 M27 56 L19 57" fill="none" stroke="#FF9F1A" stroke-width="3" stroke-linecap="round" />
            <circle class="crumb" cx="40" cy="56" r="1.800" fill="#FFF1C2" /><circle class="crumb late" cx="60" cy="55" r="1.500" fill="#E5322D" />
          </g>

          <!-- 암기 꿀팁 종이뭉치 -->
          <g class="macaw-scroll">
            <g class="stack-sway">
              <g><rect x="29" y="80" width="43" height="11" rx="1.5" fill="#FFF6DA" stroke="#B98A3E" stroke-width="1.4" /><path d="M31 83.6667 H70 M31 87.3333 H70" stroke="#E4CC96" stroke-width="1" /><rect x="55.66" y="80" width="6" height="11" fill="#4D8FD8" /></g>
              <g transform="rotate(-1.5 46.5 75)"><rect x="26" y="70" width="41" height="10" rx="1.5" fill="#FFF6DA" stroke="#B98A3E" stroke-width="1.4" /><path d="M28 73.3333 H65 M28 76.6667 H65" stroke="#E4CC96" stroke-width="1" /><rect x="51.42" y="70" width="6" height="10" fill="#3FA34D" /></g>
              <g transform="rotate(2 53 65.5)"><rect x="33" y="61" width="40" height="9" rx="1.5" fill="#FFF6DA" stroke="#B98A3E" stroke-width="1.4" /><path d="M35 64 H71 M35 67 H71" stroke="#E4CC96" stroke-width="1" /><rect x="57.8" y="61" width="6" height="9" fill="#FF9F1A" /></g>
              <g transform="rotate(-3 47.5 56.5)"><rect x="28" y="52" width="39" height="9" rx="1.5" fill="#FFF6DA" stroke="#B98A3E" stroke-width="1.4" /><path d="M30 55 H65 M30 58 H65" stroke="#E4CC96" stroke-width="1" /><rect x="52.18" y="52" width="6" height="9" fill="#E5484D" /></g>
              <path d="M36 51 L58 47 L60 52 L38 56 Z" fill="#FFFDF6" stroke="#B98A3E" stroke-width="1.2" stroke-linejoin="round" />
              <path d="M75 42 L77 47 L82 49 L77 51 L75 56 L73 51 L68 49 L73 47 Z" fill="#FFC62E" />
            </g>
            <path class="haul-sweat" d="M84 16 C87 21, 89 23, 89 26 A5 5 0 0 1 79 26 C79 23, 81 21, 84 16 Z" fill="#8FD0FF" stroke="#2F7FC1" stroke-width="1.4" />
          </g>

          <!-- 소품을 잡는 손: 날개와 같은 모양이라 바뀌어도 티가 안 난다 -->
          <g class="macaw-hands">
            <g class="hand left">
              <path d="M24 38 C11 42, 10 60, 21 66 C26 62, 28 49, 24 38 Z" fill="#D94343" />
              <path d="M17 42 C12 46, 12 52, 15 56 C18 51, 20 46, 21 43 Z" fill="#F2C94C" />
              <path d="M13 54 C12 60, 16 64, 21 66 C18 61, 17 58, 16 54 Z" fill="#4D8FD8" />
            </g>
            <g class="hand right">
              <path d="M76 38 C89 42, 90 60, 79 66 C74 62, 72 49, 76 38 Z" fill="#D94343" />
              <path d="M83 42 C88 46, 88 52, 85 56 C82 51, 80 46, 79 43 Z" fill="#F2C94C" />
              <path d="M87 54 C88 60, 84 64, 79 66 C82 61, 83 58, 84 54 Z" fill="#4D8FD8" />
            </g>
          </g>

          <!-- 폭죽 -->
          <g class="macaw-popper">
            <path d="M96 25 L116 42 L90 58 Q85 59 86 54 Z" fill="#4D8FD8" />
            <path d="M92.5 36.5 L106.5 48 L101 51.4 L90.800 43 Z" fill="#F2C94C" />
            <ellipse cx="106" cy="33.500" rx="13.400" ry="4.800" transform="rotate(40.400 106 33.500)" fill="#F2C94C" />
            <!-- 쥐고 있는 날개 끝 -->
            <ellipse cx="88" cy="56" rx="9" ry="6.500" transform="rotate(-24 88 56)" fill="#D94343" />
          </g>

        </svg>
      </div>
      <div class="mascot-bubble" data-mascot-bubble role="status" aria-live="polite"></div>
    `;
  }

  // 떠다니는 앵무새 하나 + 결과 화면의 큰 앵무새
  function mountSlots() {
    if (!pet) {
      pet = document.createElement('div');
      pet.id = 'macawPet';
      pet.className = 'macaw-pet';
      pet.innerHTML = buildMacawMarkup('size-pet');
      document.body.appendChild(pet);
      bindDrag();
      const footer = document.getElementById('lessonFooter');
      if (footer && window.ResizeObserver) new ResizeObserver(placePet).observe(footer);
      const modal = document.getElementById('lessonModal');
      if (modal) new MutationObserver(placePet).observe(modal, { attributes: true, attributeFilter: ['class'] });
    }
    const result = document.getElementById('mascotSlotResult');
    if (result && !result.dataset.mounted) {
      result.innerHTML = buildMacawMarkup('size-lg').replace(/<div class="mascot-bubble"[^>]*><\/div>/, '');
      result.dataset.mounted = 'true';
    }
    pet.classList.toggle('away', Boolean(result && document.getElementById('lessonModal')?.classList.contains('open')));
    placePet();
  }

  function applyVisuals(nextState, nextExpr) {
    currentState = nextState;
    if (nextExpr) currentExpr = nextExpr;

    document.querySelectorAll('[data-mascot-box]').forEach(box => {
      box.classList.remove(
        'state-idle',
        'state-greeting',
        'state-happy',
        'state-wrong',
        'state-learning',
        'state-celebration',
        'state-poked',
        'state-angry'
      );
      box.classList.add(`state-${currentState}`);
      box.setAttribute('data-mascot-expr', currentExpr);
    });
  }

  function hideBubbles() {
    document.querySelectorAll('[data-mascot-bubble]').forEach(b => b.classList.remove('visible'));
  }

  function showBubble(text, durationMs = 2400) {
    const bubble = pet?.querySelector('[data-mascot-bubble]');
    if (!text || !bubble || pet.classList.contains('away')) return;
    clearTimeout(bubbleTimer);
    pet.classList.remove('reading');
    bubble.textContent = text;
    placeBubble();
    bubble.classList.add('visible');
    bubbleTimer = setTimeout(() => bubble.classList.remove('visible'), durationMs);
  }

  function trigger(nextState, nextExpr, options = {}) {
    const { durationMs = 0, fallbackState = 'idle', fallbackExpr = 'default' } = options;
    clearTimeout(stateTimer);
    applyVisuals(nextState, nextExpr);
    if (durationMs > 0) stateTimer = setTimeout(() => applyVisuals(fallbackState, fallbackExpr), durationMs);
  }

  // ---------- 레슨 끝: 불꽃이 켜지고 앵무새가 놀란다 ----------
  let finaleTimers = [];

  function closeFinale() {
    finaleTimers.forEach(clearTimeout);
    finaleTimers = [];
    document.getElementById('finale')?.remove();
  }

  function showFinale({ title, streak, increased, xp, score }) {
    closeFinale();
    const box = document.createElement('div');
    box.id = 'finale';
    box.className = 'finale';
    const before = increased ? Math.max(0, streak - 1) : streak;
    const big = increased && streak > 0 && streak % 10 === 0; // 10일, 20일, 30일 …
    if (big) box.classList.add('milestone');
    box.innerHTML = `
      ${big ? `<div class="mile-rain" aria-hidden="true">${Array.from({ length: 48 }, (_, i) =>
        `<i style="left:${(i * 37) % 100}%;background:${['#FFD23F', '#FF6B6B', '#5AD1FF', '#7EE081', '#C79BFF'][i % 5]};animation-delay:${(i % 12) * 0.22}s;animation-duration:${2.4 + (i % 7) * 0.25}s"></i>`).join('')}</div>
      <div class="mile-badge">👑 ${streak}일 돌파!</div>` : ''}
      <div class="finale-stage">
        <div class="finale-flame">
          <i class="flame-glow"></i>
          <svg class="flame-off" viewBox="0 0 120 150" aria-hidden="true">
            <path fill="#DADDE3" d="M60 6 C66 34 108 52 108 96 C108 124 87 144 60 144 C33 144 12 124 12 96 C12 76 22 62 32 52 C33 66 40 72 46 74 C40 46 52 22 60 6 Z" />
            <path fill="#ECEEF2" d="M62 62 C68 82 88 90 88 112 C88 128 76 138 60 138 C44 138 32 128 32 112 C32 99 40 90 46 84 C48 94 52 97 56 98 C52 84 56 72 62 62 Z" />
          </svg>
          <svg class="flame-on" viewBox="0 0 120 150" aria-hidden="true"><path fill="#FF8A1F" d="M60 6 C66 34 108 52 108 96 C108 124 87 144 60 144 C33 144 12 124 12 96 C12 76 22 62 32 52 C33 66 40 72 46 74 C40 46 52 22 60 6 Z" /></svg>
          <svg class="flame-on core" viewBox="0 0 120 150" aria-hidden="true"><path fill="#FFD23F" d="M62 62 C68 82 88 90 88 112 C88 128 76 138 60 138 C44 138 32 128 32 112 C32 99 40 90 46 84 C48 94 52 97 56 98 C52 84 56 72 62 62 Z" /></svg>
          <strong class="finale-count">${before}</strong>
        </div>
        <div class="finale-bird">${buildMacawMarkup('size-finale').replace(/<div class="mascot-bubble"[^>]*><\/div>/, '')}<span class="finale-shock">!</span></div>
      </div>
      <p class="finale-streak">연속 학습 <b>${streak}일</b>${increased ? ' 달성!' : ' 유지 중'}${big ? '<br>🎉 다음 목표 ' + (streak + 10) + '일' : ''}</p>
      <h2 class="finale-title">${title}</h2>
      <p class="finale-sub">정답률 ${score}%${xp ? ` · +${xp} XP` : ''}</p>
      <button type="button" class="btn btn-gold btn-block finale-next">계속하기</button>`;
    document.getElementById('lessonModal').appendChild(box);
    pet?.classList.add('away');
    box.querySelector('.finale-next').onclick = () => {
      closeFinale();
      window.MascotController.refreshSlots();
    };
    applyVisuals('idle', 'curious');

    const later = (ms, fn) => finaleTimers.push(setTimeout(fn, ms));
    later(220, () => {
      box.classList.add('lit');
      box.querySelector('.finale-count').textContent = streak;
      SFX.flame();
      applyVisuals('greeting', 'surprised');
    });
    later(820, () => {
      box.classList.add('party');
      SFX.complete();
      applyVisuals('idle', 'celebrate');
      popper(box.querySelector('.finale-bird [data-mascot-box]'), 2);
    });
    later(2000, () => applyVisuals('idle', 'happy'));
    if (big) {
      // 폭죽을 몇 번 더 터뜨린다
      const burst = (x, angle) => { SFX.pop(); confetti(innerWidth * x, innerHeight * 0.72, angle); };
      later(1500, () => burst(0.08, -1.2));
      later(2000, () => burst(0.92, -1.95));
      later(2700, () => { burst(0.2, -1.35); burst(0.8, -1.8); SFX.complete(); applyVisuals('idle', 'celebrate'); });
    }
  }

  // 데스크펫: 사용자가 타자를 치면 들고 있는 폰을 같이 두드린다
  let tapSide = 0;
  function typeTap() {
    const box = pet?.querySelector('[data-mascot-box]');
    if (!box || box.macawHolding !== 'phone' || drag || calm()) return;
    tapSide ^= 1;
    const tilt = tapSide ? 6 : -6;
    box.querySelector('.phone-shake').animate(
      [{ transform: 'none' }, { transform: `translateY(2.5px) rotate(${tilt}deg)` }, { transform: 'none' }], { duration: 150, easing: 'ease-out' });
    box.querySelector(`.thumb.${tapSide ? 'left' : 'right'}`).animate(
      [{ transform: 'none' }, { transform: `translate(${tapSide ? 4 : -4}px, -4px)` }, { transform: 'none' }], { duration: 150 });
    box.querySelector('.tap-marks').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 });
  }

  window.MascotController = {
    type: typeTap,
    // 폰을 너무 오래 볼 때: 눈이 처지고 화면 빛이 얼굴에 비친다
    tired(on) { petBox()?.classList.toggle('tired', !!on); },
    finale: showFinale,
    // 데스크펫 앱용: 끌어 옮기기는 앱이 하고, 모습만 여기서 바꾼다
    say(text, ms = 3500) { showBubble(text, ms); },
    scene(next) {
      if (next === scene || !SCENES[next]) return;
      scene = next;
      if (drag) return;
      stand();
      if (next === 'phone') {
        keepPhone();
        return;
      }
      const box = petBox();
      if (box.macawHolding === 'phone') putAway(box, begin(box));
      restartIdle(3000);
    },
    act,
    stand,
    dizzy,
    lift() {
      const box = petBox();
      const phone = scene === 'phone' || box.macawHolding === 'phone';
      stand();
      clearTimeout(readTimer);
      drag = { on: false };
      liftPet();
      if (phone) holdPhone(box);
    },
    react(right) {
      if (scene !== 'phone') {
        if (right) this.onAnswerCorrect(1);
        else this.onAnswerWrong();
        return;
      }
      // 폰을 든 채로 표정만
      (right ? SFX.correct : SFX.wrong)();
      trigger(right ? 'happy' : 'wrong', right ? 'happy' : 'disappointed', { durationMs: 1600 });
    },
    drop() {
      drag = null;
      pet.classList.remove('dragging');
      const box = pet.querySelector('[data-mascot-box]');
      if (box.macawHolding === 'phone') {
        if (scene === 'phone') {
          box.classList.remove('holding');
          box.classList.add('reading');
        } else {
          reset(box);
        }
      }
      box.classList.add('landing');
      setTimeout(() => box.classList.remove('landing'), 500);
      jelly(box, 'poke', 620);
      restartIdle();
    },
    init() {
      mountSlots();
      trigger('greeting', 'happy', { durationMs: 1050 });
      // 처음 열었을 때 할 일이 있으면 그것만 알려 준다
      const due = typeof dueCount === 'function' ? dueCount() : 0;
      if (due) showBubble(`복습 ${due}개 남았어`, 3000);
      restartIdle();
    },
    refreshSlots() {
      mountSlots();
      applyVisuals(currentState, currentExpr);
    },
    setExpression(exprName) {
      applyVisuals(currentState, exprName);
    },
    onLessonStart() {
      restartIdle();
      reset(pet?.querySelector('[data-mascot-box]'));
      hideBubbles();
      trigger('idle', 'curious', { durationMs: 950, fallbackState: 'learning', fallbackExpr: 'confident' });
    },
    onQuestionView() {
      trigger('learning', 'confident');
    },
    onAnswerCorrect(comboCount) {
      SFX.correct();
      // 3연속, 그리고 5연속마다 폭죽. 폭죽을 들 때는 뛰지 않고 표정만 바꾼다
      const party = comboCount === 3 || (comboCount > 0 && comboCount % 5 === 0);
      trigger(party ? 'learning' : 'happy', 'happy', { durationMs: party ? 2200 : 1100, fallbackState: 'learning', fallbackExpr: 'confident' });
      if (party) popper(pet?.querySelector('[data-mascot-box]'), comboCount >= 10 ? 2 : 1);
    },
    onWriteDone() {
      SFX.write();
      trigger('happy', 'happy', { durationMs: 1100, fallbackState: 'learning', fallbackExpr: 'confident' });
    },
    onAnswerWrong() {
      SFX.wrong();
      reset(pet?.querySelector('[data-mascot-box]'));
      trigger('wrong', 'disappointed', { durationMs: 2000, fallbackState: 'learning', fallbackExpr: 'default' });
    },
    onReturnIdle() {
      closeFinale();
      reset(pet?.querySelector('[data-mascot-box]'));
      restartIdle();
      trigger('idle', 'default');
    }
  };
})();
