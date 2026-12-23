// =========================================================================
// 몸통 일체형 꼬리 + 'ㅡ'자 눈 깜빡임 금강앵무 마스코트 컨트롤러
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
  let lastBubble = BUBBLES.welcome;

  document.addEventListener('click', e => {
    if (e.target.closest('[data-mascot-box]')) showBubble(lastBubble, 2400);
  });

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
        </svg>
      </div>
      <div class="mascot-bubble" data-mascot-bubble role="status" aria-live="polite"></div>
    `;
  }

  function mountSlots() {
    const slots = [
      { id: 'mascotSlotDashboard', size: 'size-md' },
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

  function hideBubbles() {
    document.querySelectorAll('[data-mascot-bubble]').forEach(b => b.classList.remove('visible'));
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

    // 학습 화면의 피드백만 자동 표시, 그 외에는 마스코트를 탭하면 표시
    if (bubbleText) {
      lastBubble = bubbleText;
      hideBubbles();
      if (document.getElementById('lessonModal').classList.contains('open') && (nextState === 'wrong' || nextState === 'happy')) {
        showBubble(bubbleText, bubbleMs);
      }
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
