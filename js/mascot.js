// =========================================================================
// 금강앵무 마스코트 상태 및 말풍선 컨트롤러 (학습 로직과 독립 분리)
// =========================================================================
(function () {
  const MASCOT_IMG_SRC = './macaw.png';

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
  let studyStartTime = Date.now();
  let longStudyShown = false;

  function buildMascotMarkup(sizeClass) {
    return `
      <div class="mascot-container ${sizeClass} state-idle" data-mascot-box>
        <img class="mascot-image" src="${MASCOT_IMG_SRC}" alt="니혼고 저니 금강앵무 마스코트" />
        <div class="mascot-effects" aria-hidden="true">
          <span class="mascot-sparkle s1">✦</span>
          <span class="mascot-sparkle s2">★</span>
          <span class="mascot-sparkle s3">✦</span>
        </div>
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
        el.innerHTML = buildMascotMarkup(size);
        el.dataset.mounted = 'true';
      }
    });
  }

  function applyStateClass(nextState) {
    currentState = nextState;
    document.querySelectorAll('[data-mascot-box]').forEach(box => {
      box.classList.remove(
        'state-idle',
        'state-happy',
        'state-wrong',
        'state-learning',
        'state-celebration',
        'state-level-up',
        'state-streak'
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
      setState('idle', { bubbleText: BUBBLES.welcome, bubbleMs: 2600 });
      setInterval(checkLongStudyReminder, 60000);
    },
    refreshSlots() {
      mountSlots();
      applyStateClass(currentState);
    },
    onLessonStart() {
      setState('learning', { bubbleText: BUBBLES.startLesson, bubbleMs: 1800 });
    },
    onQuestionView() {
      setState('learning');
    },
    onAnswerCorrect(comboCount) {
      const msg = comboCount >= 2 ? BUBBLES.streakAnswer : BUBBLES.happy;
      setState('happy', {
        durationMs: 900,
        fallbackState: 'learning',
        bubbleText: msg,
        bubbleMs: 1800
      });
    },
    onAnswerWrong() {
      setState('wrong', {
        durationMs: 650,
        fallbackState: 'learning',
        bubbleText: BUBBLES.wrong,
        bubbleMs: 2000
      });
    },
    onLessonComplete(leveledUp, streakIncreased) {
      if (leveledUp) {
        setState('level-up', {
          durationMs: 1200,
          fallbackState: 'idle',
          bubbleText: BUBBLES.levelUp,
          bubbleMs: 2800
        });
      } else if (streakIncreased) {
        setState('streak', {
          durationMs: 900,
          fallbackState: 'idle',
          bubbleText: BUBBLES.streakDay,
          bubbleMs: 2600
        });
      } else {
        setState('celebration', {
          durationMs: 1400,
          fallbackState: 'idle',
          bubbleText: BUBBLES.celebration,
          bubbleMs: 2600
        });
      }
    },
    onReturnIdle() {
      setState('idle');
    }
  };
})();
