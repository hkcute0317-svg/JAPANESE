// =========================================================================
// 몸통 일체형 꼬리 + 'ㅡ'자 눈 깜빡임 금강앵무 마스코트 컨트롤러
// =========================================================================
(function () {
  // ---------- 효과음: 파일 없이 브라우저에서 직접 만든다 ----------
  const SOUND_KEY = 'nj_sound';
  let audio = null;
  let soundOn = true;
  try { soundOn = localStorage.getItem(SOUND_KEY) !== 'off'; } catch { /* 저장소를 못 쓰면 켜 둔다 */ }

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
    osc.connect(gain).connect(ctx.destination);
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
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t);
  }

  const SFX = {
    lift() { tone(300, 0, 0.14, { to: 560, type: 'triangle', vol: 0.12 }); },
    tap() { tone(520, 0, 0.06, { to: 340, type: 'triangle', vol: 0.12 }); },
    stroke() { tone(700, 0, 0.07, { to: 1000, vol: 0.08 }); },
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

  function paintSoundToggle() {
    const btn = document.getElementById('soundToggle');
    if (btn) btn.textContent = soundOn ? '켜짐' : '꺼짐';
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('#soundToggle')) return;
    soundOn = !soundOn;
    try { localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off'); } catch { /* 무시 */ }
    paintSoundToggle();
    SFX.correct();
  });
  paintSoundToggle();

  const BUBBLES = {
    welcome: '오늘도 일본어 공부해 볼까?',
    startLesson: '좋아, 시작해 보자!',
    happy: '정답이야!',
    streakAnswer: '실력이 늘고 있어!',
    wrong: '괜찮아, 다시 해보자!',
    longStudy: '잠깐 쉬어 가도 좋아!',
    written: '글씨 잘 쓴다!'
  };

  const POKE_REACTIONS = [
    {
      state: 'happy',
      expr: 'happy',
      durationMs: 900,
      bubble: '간지러워..~'
    },
    {
      state: 'greeting',
      expr: 'surprised',
      durationMs: 950,
      bubble: '으악.. '
    },
    {
      state: 'wrong',
      expr: 'disappointed',
      durationMs: 750,
      bubble: '아야!..'
    }
  ];

  let currentState = 'idle';
  let currentExpr = 'default';
  let stateTimer = null;
  let bubbleTimer = null;
  const studyStartTime = Date.now();
  let longStudyShown = false;
  let lastBubble = BUBBLES.welcome;
  let pokeIndex = 0;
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
    const w = pet.offsetWidth || 78;
    const h = pet.offsetHeight || 75;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const inLesson = document.getElementById('lessonModal')?.classList.contains('open');
    const bar = document.querySelector(inLesson ? '#lessonFooter' : '.bottom-nav');
    const floor = (bar && bar.offsetHeight ? bar.getBoundingClientRect().top : vh) - h - 6;
    let x = petPos ? petPos.x * vw : vw - w - 8;
    let y = petPos ? petPos.y * vh : floor - 4;
    x = Math.min(Math.max(4, x), vw - w - 4);
    y = Math.min(Math.max(56, y), Math.max(56, floor));
    // 글씨 쓰는 칸을 가리면 작아져서 위로 비켜난다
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

  function liftPet() {
    drag.on = true;
    pet.classList.add('dragging');
    SFX.lift();
    showBubble('끄응.. 내려줘~', 60000);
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
        SFX.tap();
        showBubble('휴, 살았다!', 1400);
      }
      drag = null;
    };
    box.addEventListener('pointerup', end);
    box.addEventListener('pointercancel', end);
  }

  // 폭죽: 앵무새 위에서 색종이가 터진다
  function fireworks(bursts = 1, anchor = pet) {
    if (!anchor || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !document.body.animate) return;
    const colors = ['#D94343', '#F2C94C', '#4D8FD8', '#58B368', '#F2994A', '#B36AD9'];
    const vw = document.documentElement.clientWidth;
    const r = anchor.getBoundingClientRect();
    for (let b = 0; b < bursts; b++) {
      const cx = b === 0 ? Math.min(Math.max(r.left + r.width / 2, 90), vw - 90) : vw * (0.2 + Math.random() * 0.6);
      const cy = b === 0 ? Math.max(r.top - 40, 120) : window.innerHeight * (0.2 + Math.random() * 0.3);
      for (let i = 0; i < 26; i++) {
        const bit = document.createElement('i');
        bit.className = 'confetti';
        bit.style.left = `${cx}px`;
        bit.style.top = `${cy}px`;
        bit.style.background = colors[i % colors.length];
        document.body.appendChild(bit);
        const angle = (Math.PI * 2 * i) / 26 + Math.random() * 0.3;
        const dist = 45 + Math.random() * 65;
        const x = Math.cos(angle) * dist;
        const y = Math.sin(angle) * dist;
        bit.animate([
          { transform: 'translate(0,0) rotate(0)', opacity: 1 },
          { transform: `translate(${x}px,${y}px) rotate(200deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${x * 1.15}px,${y + 70}px) rotate(420deg)`, opacity: 0 }
        ], { duration: 900 + Math.random() * 400, delay: b * 180, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'backwards' })
          .onfinish = () => bit.remove();
      }
    }
  }

  function handleMascotPoke(boxEl) {
    const now = Date.now();

    // 1.2초 이내에 연속으로 탭하면 살짝 아파하는 반응으로 바로 전환
    let reaction;
    if (now - lastPokeAt < 1200) {
      reaction = POKE_REACTIONS[2];
    } else {
      reaction = POKE_REACTIONS[pokeIndex % POKE_REACTIONS.length];
      pokeIndex += 1;
    }
    lastPokeAt = now;

    if (stateTimer) {
      clearTimeout(stateTimer);
      stateTimer = null;
    }

    const returnState = document.getElementById('lessonModal')?.classList.contains('open')
      ? 'learning'
      : 'idle';
    const returnExpr = returnState === 'learning' ? 'confident' : 'default';

    applyVisuals(reaction.state, reaction.expr);
    lastBubble = reaction.bubble;
    showBubble(reaction.bubble, 2400);

    stateTimer = setTimeout(() => {
      applyVisuals(returnState, returnExpr);
    }, reaction.durationMs);
  }

  document.addEventListener('click', e => {
    const box = e.target.closest('[data-mascot-box]');
    if (!box) return;
    e.stopPropagation();
    if (ignoreClick) { ignoreClick = false; return; }
    handleMascotPoke(box);
  }, true);

  window.addEventListener('resize', placePet);

  function buildMacawMarkup(sizeClass) {
    return `
      <div class="mascot-container ${sizeClass} state-idle" data-mascot-box data-mascot-expr="default">
        <svg class="mascot-svg" viewBox="0 0 108 100" role="img" aria-label="니혼고 저니 금강앵무 캐릭터">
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

            <!-- 금강앵무 특유의 굽은 검은 부리 -->
            <g id="beak-part" class="macaw-part">
              <path d="M44 38 Q50 35 56 38 L52 50 Q50 53 47 50 Z" fill="#292929" />
              <ellipse id="beak-open" cx="50" cy="51" rx="3" ry="2" fill="#FFFDF9" />
            </g>
          </g>

          <!-- 틀렸을 때: 얼굴에 드리우는 그늘과 땀방울 -->
          <g class="macaw-gloom">
            <path d="M24 36 C23 14, 38 9, 50 9 C62 9, 77 14, 76 36 Q63 24 50 28 Q37 24 24 36 Z" fill="#232B55" opacity="0.55" />
            <path d="M33 13 V25 M39 11 V27 M45 10 V22 M55 10 V22 M61 11 V27 M67 13 V25" stroke="#141A3A" stroke-width="1.8" stroke-linecap="round" />
            <path class="macaw-sweat" d="M84 14 C88 21, 91 24, 91 28 A6 6 0 0 1 79 28 C79 24, 81 20, 84 14 Z" fill="#8FD0FF" stroke="#2F7FC1" stroke-width="1.5" />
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
        'state-celebration'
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
    if (bubbleTimer) {
      clearTimeout(bubbleTimer);
      bubbleTimer = null;
    }
    bubble.textContent = text;
    placeBubble();
    bubble.classList.add('visible');
    bubbleTimer = setTimeout(() => bubble.classList.remove('visible'), durationMs);
  }

  function trigger(nextState, nextExpr, options = {}) {
    const {
      durationMs = 0,
      fallbackState = 'idle',
      fallbackExpr = 'default',
      bubbleText = null,
      bubbleMs = 2400
    } = options;

    if (stateTimer) {
      clearTimeout(stateTimer);
      stateTimer = null;
    }

    applyVisuals(nextState, nextExpr);

    if (bubbleText) {
      lastBubble = bubbleText;
      hideBubbles();
      showBubble(bubbleText, bubbleMs);
    }

    if (durationMs > 0) {
      stateTimer = setTimeout(() => {
        applyVisuals(fallbackState, fallbackExpr);
      }, durationMs);
    }
  }

  function checkLongStudyReminder() {
    if (longStudyShown) return;
    const elapsedMin = (Date.now() - studyStartTime) / 60000;
    if (elapsedMin >= 25) {
      longStudyShown = true;
      trigger('idle', 'sleepy', {
        durationMs: 2800,
        fallbackState: currentState === 'learning' ? 'learning' : 'idle',
        fallbackExpr: 'default',
        bubbleText: BUBBLES.longStudy,
        bubbleMs: 3200
      });
    }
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
    box.innerHTML = `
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
      <p class="finale-streak">연속 학습 <b>${streak}일</b>${increased ? ' 달성!' : ' 유지 중'}</p>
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
      applyVisuals('celebration', 'celebrate');
      fireworks(2, box.querySelector('.finale-flame'));
    });
    later(2000, () => applyVisuals('idle', 'happy'));
  }

  window.MascotController = {
    finale: showFinale,
    init() {
      mountSlots();
      trigger('greeting', 'happy', {
        durationMs: 1050,
        fallbackState: 'idle',
        fallbackExpr: 'default',
        bubbleText: BUBBLES.welcome,
        bubbleMs: 2600
      });
      setInterval(checkLongStudyReminder, 60000);
    },
    refreshSlots() {
      mountSlots();
      applyVisuals(currentState, currentExpr);
    },
    setExpression(exprName) {
      applyVisuals(currentState, exprName);
    },
    onLessonStart() {
      trigger('idle', 'curious', {
        durationMs: 950,
        fallbackState: 'learning',
        fallbackExpr: 'confident',
        bubbleText: BUBBLES.startLesson,
        bubbleMs: 1800
      });
    },
    onQuestionView() {
      trigger('learning', 'confident');
    },
    onAnswerCorrect(comboCount) {
      SFX.correct();
      const msg = comboCount >= 2 ? BUBBLES.streakAnswer : BUBBLES.happy;
      trigger('happy', 'happy', {
        durationMs: 900,
        fallbackState: 'learning',
        fallbackExpr: 'confident',
        bubbleText: msg,
        bubbleMs: 1800
      });
      // 연속 정답이면 폭죽, 가끔은 그냥 기분 좋아서
      if (comboCount === 3 || (comboCount > 0 && comboCount % 5 === 0) || Math.random() < 0.08) fireworks(comboCount >= 10 ? 2 : 1);
    },
    onWriteDone() {
      SFX.write();
      trigger('happy', 'happy', {
        durationMs: 900,
        fallbackState: 'learning',
        fallbackExpr: 'confident',
        bubbleText: BUBBLES.written,
        bubbleMs: 1500
      });
    },
    onAnswerWrong() {
      SFX.wrong();
      trigger('wrong', 'disappointed', {
        durationMs: 2000,
        fallbackState: 'learning',
        fallbackExpr: 'default',
        bubbleText: BUBBLES.wrong,
        bubbleMs: 2000
      });
    },
    onReturnIdle() {
      closeFinale();
      trigger('idle', 'default');
    }
  };
})();
