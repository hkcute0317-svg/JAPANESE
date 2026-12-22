// =========================================================================
// 금강앵무 2D 계층 리깅(SVG 파츠 + 관절 회전 + 말풍선) 컨트롤러
// =========================================================================
(function () {
  const BUBBLES = {
    welcome: '오늘도 일본어 공부해 볼까?',
    startLesson: '좋아, 시작해 보자!',
    happy: '정답이야!',
    streakAnswer: '실력이 늘고 있어!',
    wrong: '괜찮아, 다시 해보자!',
    celebration: '오늘도 해냈어!',
    levelUp: '새로운 레벨에 도달했어!',
    streakDay: '꾸준히 공부하고 있네!',
    longStudy: '잠깐 쉬어 가도 좋아!'
  };

  let currentState = 'idle';
  let stateTimer = null;
  let bubbleTimer = null;
  const studyStartTime = Date.now();
  let longStudyShown = false;

  function buildRigMarkup(sizeClass) {
    return `
      <div class="mascot-container ${sizeClass} state-idle" data-mascot-box>
        <svg class="mascot-rig-svg" viewBox="0 0 120 130" role="img" aria-label="니혼고 저니 금강앵무 캐릭터">
          <g id="body-group" class="rig-part">
            <!-- 꼬리 -->
            <g id="tail-group" class="rig-part">
              <path d="M52 94 L45 124 L60 118 L75 124 L68 94 Z" fill="#D94343" stroke="#B53232" stroke-width="2" stroke-linejoin="round" />
              <path d="M55 112 L60 124 L65 112 Z" fill="#4D8FD8" />
            </g>

            <!-- 왼쪽 다리 & 발 -->
            <g id="leg-left-group" class="rig-part">
              <rect x="41" y="92" width="7" height="14" rx="3" fill="#3B3B3B" />
              <g id="foot-left" class="rig-part">
                <path d="M35 106 Q44 103 52 106 L54 111 L34 111 Z" fill="#292929" />
              </g>
            </g>

            <!-- 오른쪽 다리 & 발 -->
            <g id="leg-right-group" class="rig-part">
              <rect x="72" y="92" width="7" height="14" rx="3" fill="#3B3B3B" />
              <g id="foot-right" class="rig-part">
                <path d="M68 106 Q76 103 85 106 L86 111 L66 111 Z" fill="#292929" />
              </g>
            </g>

            <!-- 왼쪽 날개 -->
            <g id="wing-left-group" class="rig-part">
              <path d="M34 52 C14 54, 8 74, 20 88 C26 94, 34 90, 37 82 Z" fill="#C83737" stroke="#A62A2A" stroke-width="2" stroke-linejoin="round" />
              <path d="M16 74 C12 81, 16 88, 23 89 C20 84, 20 79, 22 74 Z" fill="#4D8FD8" />
              <path d="M22 62 C17 67, 16 73, 19 77 C21 72, 23 67, 26 63 Z" fill="#F2C94C" />
            </g>

            <!-- 오른쪽 날개 -->
            <g id="wing-right-group" class="rig-part">
              <path d="M86 52 C106 54, 112 74, 100 88 C94 94, 86 90, 83 82 Z" fill="#C83737" stroke="#A62A2A" stroke-width="2" stroke-linejoin="round" />
              <path d="M104 74 C108 81, 104 88, 97 89 C100 84, 100 79, 98 74 Z" fill="#4D8FD8" />
              <path d="M98 62 C103 67, 104 73, 101 77 C99 72, 97 67, 94 63 Z" fill="#F2C94C" />
            </g>

            <!-- 몸통 & 배 -->
            <path d="M32 54 C30 78, 38 96, 60 96 C82 96, 90 78, 88 54 C84 46, 36 46, 32 54 Z" fill="#D94343" stroke="#B53232" stroke-width="2" />
            <ellipse cx="60" cy="76" rx="16" ry="15" fill="#F26B5B" opacity="0.55" />

            <!-- 머리 (목 연결부 기준 회전) -->
            <g id="head-group" class="rig-part">
              <!-- 머리 깃털 -->
              <path d="M28 24 C22 18, 22 10, 29 12 C32 13, 33 18, 34 21 Z" fill="#F2C94C" />
              <path d="M92 24 C98 18, 98 10, 91 12 C88 13, 87 18, 86 21 Z" fill="#F2C94C" />
              <path d="M26 30 C19 26, 18 19, 25 20 C29 21, 31 25, 32 28 Z" fill="#F2994A" />
              <path d="M94 30 C101 26, 102 19, 95 20 C91 21, 89 25, 88 28 Z" fill="#F2994A" />

              <!-- 머리 본체 -->
              <path d="M27 36 C27 16, 42 8, 60 8 C78 8, 93 16, 93 36 C93 50, 82 58, 60 58 C38 58, 27 50, 27 36 Z" fill="#E04646" stroke="#B53232" stroke-width="2" />

              <!-- 얼굴 패치(금강앵무 흰 얼굴 영역) -->
              <ellipse cx="44" cy="34" rx="13" ry="15" fill="#FFFDF9" opacity="0.92" />
              <ellipse cx="76" cy="34" rx="13" ry="15" fill="#FFFDF9" opacity="0.92" />

              <!-- 왼쪽 눈 & 눈동자 & 눈꺼풀 -->
              <g id="eye-left" class="rig-part">
                <circle cx="44" cy="34" r="10.5" fill="#FFFFFF" stroke="#292929" stroke-width="1.6" />
                <circle cx="45" cy="34" r="5.5" fill="#292929" />
                <circle cx="42.8" cy="31.5" r="2.2" fill="#FFFFFF" />
                <path id="eyelid-left" class="rig-part" d="M33 34 C33 25, 55 25, 55 34 Z" fill="#D94343" />
              </g>

              <!-- 오른쪽 눈 & 눈동자 & 눈꺼풀 -->
              <g id="eye-right" class="rig-part">
                <circle cx="76" cy="34" r="10.5" fill="#FFFFFF" stroke="#292929" stroke-width="1.6" />
                <circle cx="75" cy="34" r="5.5" fill="#292929" />
                <circle cx="72.8" cy="31.5" r="2.2" fill="#FFFFFF" />
                <path id="eyelid-right" class="rig-part" d="M65 34 C65 25, 87 25, 87 34 Z" fill="#D94343" />
              </g>

              <!-- 부리 -->
              <g id="beak-group" class="rig-part">
                <path d="M51 37 Q60 33 69 37 L63 48 Q60 51 57 48 Z" fill="#F7F1E3" stroke="#292929" stroke-width="1.6" stroke-linejoin="round" />
                <path d="M54 45 Q60 54 66 45 L60 52 Z" fill="#2E2E2E" />
              </g>
            </g>
          </g>
        </svg>
      </div>
      <div class="mascot-bubble" data-mascot-bubble role="status" aria-live="polite"></div>
    `;
  }

  function mountSlots() {
    const slots = [
      { id: 'mascotSlotDashboard', size: 'size-lg' },
      { id: 'mascotSlotVocab', size: 'size-sm' },
      { id: 'mascotSlotGrammar', size: 'size-sm' },
      { id: 'mascotSlotQuiz', size: 'size-sm' },
      { id: 'mascotSlotResult', size: 'size-lg' }
    ];

    slots.forEach(({ id, size }) => {
      const el = document.getElementById(id);
      if (el && !el.dataset.mounted) {
        el.innerHTML = buildRigMarkup(size);
        el.dataset.mounted = 'true';
      }
    });
  }

  function applyStateClass(nextState) {
    currentState = nextState;
    document.querySelectorAll('[data-mascot-box]').forEach(box => {
      box.classList.remove(
        'state-idle',
        'state-greeting',
        'state-happy',
        'state-wrong',
        'state-learning',
        'state-celebration',
        'state-curious'
      );
      box.classList.add(`state-${nextState}`);
    });
  }

  function showBubble(text, durationMs = 2400) {
    if (!text) return;
    if (bubbleTimer) {
      clearTimeout(bubbleTimer);
      bubbleTimer = null;
    }
    document.querySelectorAll('[data-mascot-bubble]').forEach(b => {
      b.textContent = text;
      b.classList.add('visible');
    });
    bubbleTimer = setTimeout(() => {
      document.querySelectorAll('[data-mascot-bubble]').forEach(b => {
        b.classList.remove('visible');
      });
    }, durationMs);
  }

  function setState(nextState, options = {}) {
    const {
      durationMs = 0,
      fallbackState = 'idle',
      bubbleText = null,
      bubbleMs = 2400
    } = options;

    if (stateTimer) {
      clearTimeout(stateTimer);
      stateTimer = null;
    }

    applyStateClass(nextState);

    if (bubbleText) {
      showBubble(bubbleText, bubbleMs);
    }

    if (durationMs > 0) {
      stateTimer = setTimeout(() => {
        applyStateClass(fallbackState);
      }, durationMs);
    }
  }

  function checkLongStudyReminder() {
    if (longStudyShown) return;
    const elapsedMin = (Date.now() - studyStartTime) / 60000;
    if (elapsedMin >= 25) {
      longStudyShown = true;
      showBubble(BUBBLES.longStudy, 3200);
    }
  }

  window.MascotController = {
    init() {
      mountSlots();
      setState('greeting', {
        durationMs: 1100,
        fallbackState: 'idle',
        bubbleText: BUBBLES.welcome,
        bubbleMs: 2600
      });
      setInterval(checkLongStudyReminder, 60000);
    },
    refreshSlots() {
      mountSlots();
      applyStateClass(currentState);
    },
    onLessonStart() {
      setState('curious', {
        durationMs: 950,
        fallbackState: 'learning',
        bubbleText: BUBBLES.startLesson,
        bubbleMs: 1800
      });
    },
    onQuestionView() {
      setState('learning');
    },
    onAnswerCorrect(comboCount) {
      const msg = comboCount >= 2 ? BUBBLES.streakAnswer : BUBBLES.happy;
      setState('happy', {
        durationMs: 950,
        fallbackState: 'learning',
        bubbleText: msg,
        bubbleMs: 1800
      });
    },
    onAnswerWrong() {
      setState('wrong', {
        durationMs: 700,
        fallbackState: 'learning',
        bubbleText: BUBBLES.wrong,
        bubbleMs: 2000
      });
    },
    onLessonComplete(leveledUp, streakIncreased) {
      const msg = leveledUp
        ? BUBBLES.levelUp
        : (streakIncreased ? BUBBLES.streakDay : BUBBLES.celebration);
      setState('celebration', {
        durationMs: 1400,
        fallbackState: 'idle',
        bubbleText: msg,
        bubbleMs: 2800
      });
    },
    onReturnIdle() {
      setState('idle');
    }
  };
})();
