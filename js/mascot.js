// =========================================================================
// 단순 금강앵무 실루엣 + 얼굴 표정 + 날개·발 최소 리깅 컨트롤러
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

  function buildSimpleMacawMarkup(sizeClass) {
    return `
      <div class="mascot-container ${sizeClass} state-idle" data-mascot-box data-mascot-expr="default">
        <svg class="mascot-svg" viewBox="0 0 100 104" role="img" aria-label="니혼고 저니 금강앵무 캐릭터">
          <!-- 작은 발 두 개 -->
          <g id="foot-left" class="macaw-part">
            <path d="M31 86 L27 94 L39 94 L37 86 Z" fill="#F2994A" />
          </g>
          <g id="foot-right" class="macaw-part">
            <path d="M63 86 L61 94 L73 94 L69 86 Z" fill="#F2994A" />
          </g>

          <!-- 단순한 좌우 날개 -->
          <g id="wing-left" class="macaw-part">
            <path d="M22 44 C10 48, 10 66, 22 70 C27 64, 27 52, 22 44 Z" fill="#C83737" />
          </g>
          <g id="wing-right" class="macaw-part">
            <path d="M78 44 C90 48, 90 66, 78 70 C73 64, 73 52, 78 44 Z" fill="#C83737" />
          </g>

          <!-- 머리와 몸통을 하나로 묶은 단순 실루엣 -->
          <g id="macaw-body" class="macaw-part">
            <ellipse cx="50" cy="52" rx="30" ry="36" fill="#D94343" />

            <!-- 큰 흰 눈 & 눈동자 & 눈꺼풀 -->
            <circle id="eye-left" class="macaw-part" cx="38" cy="40" r="9.5" fill="#FFFFFF" />
            <circle id="pupil-left" class="macaw-part" cx="39" cy="40" r="4.5" fill="#292929" />
            <path id="eyelid-left" class="macaw-part" d="M28.5 40 A9.5 9.5 0 0 1 47.5 40 Z" fill="#B53232" />

            <circle id="eye-right" class="macaw-part" cx="62" cy="40" r="9.5" fill="#FFFFFF" />
            <circle id="pupil-right" class="macaw-part" cx="61" cy="40" r="4.5" fill="#292929" />
            <path id="eyelid-right" class="macaw-part" d="M52.5 40 A9.5 9.5 0 0 1 71.5 40 Z" fill="#B53232" />

            <!-- 금강앵무 특유의 단순 곡선 부리 -->
            <g id="beak-part" class="macaw-part">
              <path d="M44 46 Q50 43 56 46 L51 56 Q50 58 49 56 Z" fill="#FFFDF9" />
              <ellipse id="beak-open" cx="50" cy="57" rx="3.5" ry="2.5" fill="#7A2020" />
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
        el.innerHTML = buildSimpleMacawMarkup(size);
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
