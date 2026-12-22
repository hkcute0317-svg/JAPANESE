// =========================================================================
// 금강앵무 고유 무늬(흰 얼굴 패치·붉은 선·노랑/파랑 날개·3색 꼬리) 보존 컨트롤러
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
  let currentExpr = 'default';
  let stateTimer = null;
  let bubbleTimer = null;
  const studyStartTime = Date.now();
  let longStudyShown = false;

  function buildMacawMarkup(sizeClass) {
    return `
      <div class="mascot-container ${sizeClass} state-idle" data-mascot-box data-mascot-expr="default">
        <svg class="mascot-svg" viewBox="0 0 100 112" role="img" aria-label="니혼고 저니 금강앵무 캐릭터">
          <!-- 빨강 · 노랑 · 파랑이 어우러진 간결한 꼬리 -->
          <g id="macaw-tail" class="macaw-part">
            <path d="M43 78 L37 104 L50 99 L63 104 L57 78 Z" fill="#D94343" />
            <path d="M45 92 L50 104 L55 92 Z" fill="#4D8FD8" />
            <path d="M42 84 L44 93 L47 84 Z" fill="#F2C94C" />
            <path d="M53 84 L56 93 L58 84 Z" fill="#F2C94C" />
          </g>

          <!-- 짧고 작은 두 발 -->
          <g id="foot-left" class="macaw-part">
            <path d="M32 80 L28 88 L40 88 L38 80 Z" fill="#F2994A" />
          </g>
          <g id="foot-right" class="macaw-part">
            <path d="M62 80 L60 88 L72 88 L68 80 Z" fill="#F2994A" />
          </g>

          <!-- 왼쪽 날개: 붉은 바탕 + 노란색 영역 + 바깥쪽 파란색 영역 -->
          <g id="wing-left" class="macaw-part">
            <path d="M24 38 C10 42, 8 62, 20 68 C26 64, 28 50, 24 38 Z" fill="#D94343" />
            <path d="M16 42 C11 47, 10 53, 13 57 C16 52, 19 47, 21 43 Z" fill="#F2C94C" />
            <path d="M11 55 C10 62, 14 67, 20 68 C17 63, 16 59, 15 55 Z" fill="#4D8FD8" />
          </g>

          <!-- 오른쪽 날개: 붉은 바탕 + 노란색 영역 + 바깥쪽 파란색 영역 -->
          <g id="wing-right" class="macaw-part">
            <path d="M76 38 C90 42, 92 62, 80 68 C74 64, 72 50, 76 38 Z" fill="#D94343" />
            <path d="M84 42 C89 47, 90 53, 87 57 C84 52, 81 47, 79 43 Z" fill="#F2C94C" />
            <path d="M89 55 C90 62, 86 67, 80 68 C83 63, 84 59, 85 55 Z" fill="#4D8FD8" />
          </g>

          <!-- 머리와 몸통을 하나로 연결한 둥근 실루엣 + 얼굴 패치 + 부리 -->
          <g id="macaw-body" class="macaw-part">
            <path d="M24 34 C24 14, 38 8, 50 8 C62 8, 76 14, 76 34 C78 56, 72 82, 50 82 C28 82, 22 56, 24 34 Z" fill="#D94343" />

            <!-- 눈 주변 흰색 얼굴 패치 & 짧은 붉은 깃털 선 -->
            <g id="face-patch" class="macaw-part">
              <ellipse cx="38" cy="34" rx="10" ry="12" fill="#FFFDF9" />
              <ellipse cx="62" cy="34" rx="10" ry="12" fill="#FFFDF9" />
              <line x1="32" y1="30" x2="35" y2="31" stroke="#D94343" stroke-width="1.3" stroke-linecap="round" />
              <line x1="31" y1="35" x2="34" y2="35" stroke="#D94343" stroke-width="1.3" stroke-linecap="round" />
              <line x1="68" y1="30" x2="65" y2="31" stroke="#D94343" stroke-width="1.3" stroke-linecap="round" />
              <line x1="69" y1="35" x2="66" y2="35" stroke="#D94343" stroke-width="1.3" stroke-linecap="round" />
            </g>

            <!-- 눈 · 눈동자 · 눈꺼풀 -->
            <circle id="eye-left" class="macaw-part" cx="39" cy="34" r="6.5" fill="#FFFFFF" />
            <circle id="pupil-left" class="macaw-part" cx="40" cy="34" r="3.4" fill="#292929" />
            <path id="eyelid-left" class="macaw-part" d="M32.5 34 A6.5 6.5 0 0 1 45.5 34 Z" fill="#B53232" />

            <circle id="eye-right" class="macaw-part" cx="61" cy="34" r="6.5" fill="#FFFFFF" />
            <circle id="pupil-right" class="macaw-part" cx="60" cy="34" r="3.4" fill="#292929" />
            <path id="eyelid-right" class="macaw-part" d="M54.5 34 A6.5 6.5 0 0 1 67.5 34 Z" fill="#B53232" />

            <!-- 금강앵무 특유의 굽은 검은 부리 -->
            <g id="beak-part" class="macaw-part">
              <path d="M44 38 Q50 35 56 38 L52 50 Q50 53 47 50 Z" fill="#292929" />
              <ellipse id="beak-open" cx="50" cy="51" rx="3" ry="2" fill="#FFFDF9" />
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
        el.innerHTML = buildMacawMarkup(size);
        el.dataset.mounted = 'true';
      }
    });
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

  window.MascotController = {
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
      const msg = comboCount >= 2 ? BUBBLES.streakAnswer : BUBBLES.happy;
      trigger('happy', 'happy', {
        durationMs: 900,
        fallbackState: 'learning',
        fallbackExpr: 'confident',
        bubbleText: msg,
        bubbleMs: 1800
      });
    },
    onAnswerWrong() {
      trigger('wrong', 'disappointed', {
        durationMs: 700,
        fallbackState: 'learning',
        fallbackExpr: 'default',
        bubbleText: BUBBLES.wrong,
        bubbleMs: 2000
      });
    },
    onLessonComplete(leveledUp, streakIncreased) {
      const msg = leveledUp
        ? BUBBLES.levelUp
        : (streakIncreased ? BUBBLES.streakDay : BUBBLES.celebration);
      const expr = leveledUp ? 'surprised' : 'celebrate';
      trigger('celebration', expr, {
        durationMs: 1350,
        fallbackState: 'idle',
        fallbackExpr: 'default',
        bubbleText: msg,
        bubbleMs: 2800
      });
    },
    onReturnIdle() {
      trigger('idle', 'default');
    }
  };
})();
