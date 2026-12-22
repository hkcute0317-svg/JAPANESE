// =========================================================================
// 부드러운 곡선 무늬 + 옆쪽 꼬리 + 둥근 발 금강앵무 마스코트 컨트롤러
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
        <svg class="mascot-svg" viewBox="0 0 108 100" role="img" aria-label="니혼고 저니 금강앵무 캐릭터">
          <!-- 옆쪽(오른쪽 뒤편)으로 부드럽게 뻗은 꼬리 -->
          <g id="macaw-tail" class="macaw-part">
            <path d="M72 64 C86 64, 98 70, 104 78 C95 82, 82 80, 70 74 Z" fill="#D94343" />
            <path d="M86 68 C94 71, 100 74, 104 78 C98 80, 91 79, 85 76 Z" fill="#4D8FD8" />
            <path d="M78 66 C83 68, 87 70, 90 73 C85 74, 80 73, 76 70 Z" fill="#F2C94C" />
          </g>

          <!-- 모서리가 둥근 네모(타원형에 가까운 라운드 형태) 두 발 -->
          <g id="foot-left" class="macaw-part">
            <rect x="27" y="78" width="16" height="9" rx="4.5" ry="4.5" fill="#F2994A" />
          </g>
          <g id="foot-right" class="macaw-part">
            <rect x="57" y="78" width="16" height="9" rx="4.5" ry="4.5" fill="#F2994A" />
          </g>

          <!-- 왼쪽 날개: 부드러운 곡선 실루엣 + 노랑/파랑 포인트 -->
          <g id="wing-left" class="macaw-part">
            <path d="M24 38 C11 42, 10 60, 21 66 C26 62, 28 49, 24 38 Z" fill="#D94343" />
            <path d="M17 42 C12 46, 12 52, 15 56 C18 51, 20 46, 21 43 Z" fill="#F2C94C" />
            <path d="M13 54 C12 60, 16 64, 21 66 C18 61, 17 58, 16 54 Z" fill="#4D8FD8" />
          </g>

          <!-- 오른쪽 날개: 부드러운 곡선 실루엣 + 노랑/파랑 포인트 -->
          <g id="wing-right" class="macaw-part">
            <path d="M76 38 C89 42, 90 60, 79 66 C74 62, 72 49, 76 38 Z" fill="#D94343" />
            <path d="M83 42 C88 46, 88 52, 85 56 C82 51, 80 46, 79 43 Z" fill="#F2C94C" />
            <path d="M87 54 C88 60, 84 64, 79 66 C82 61, 83 58, 84 54 Z" fill="#4D8FD8" />
          </g>

          <!-- 머리와 몸통을 하나로 연결한 둥근 실루엣 + 부드러운 얼굴 패치 + 부리 -->
          <g id="macaw-body" class="macaw-part">
            <path d="M24 34 C24 14, 38 9, 50 9 C62 9, 76 14, 76 34 C78 55, 72 80, 50 80 C28 80, 22 55, 24 34 Z" fill="#D94343" />

            <!-- 눈 주변 부드러운 흰색 얼굴 패치(작대기 선 제거) -->
            <g id="face-patch" class="macaw-part">
              <ellipse cx="38.5" cy="34" rx="10.5" ry="12.5" fill="#FFFDF9" />
              <ellipse cx="61.5" cy="34" rx="10.5" ry="12.5" fill="#FFFDF9" />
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
