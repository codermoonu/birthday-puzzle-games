// ============================================
// MAIN GAME CONTROLLER
// ============================================

const Main = (() => {
  let totalScore = 0;
  let hearts = 0;
  let winTriggered = false;
  let activeGame = 'block';

  const WIN_SCORE = 100;
  const WIN_HEARTS = 5;

  function updateScoreUI() {
    const el = document.getElementById('total-score');
    el.textContent = totalScore;
    el.classList.remove('bump');
    void el.offsetWidth; // reflow
    el.classList.add('bump');
  }

  function updateHeartsUI() {
    const spans = document.querySelectorAll('#hearts-display .heart');
    spans.forEach((s, i) => {
      if (i < hearts) {
        s.classList.add('filled');
        s.classList.remove('empty');
      } else {
        s.classList.remove('filled');
        s.classList.add('empty');
      }
    });
  }

  function checkWin() {
    if (winTriggered) return;
    if (totalScore >= WIN_SCORE && hearts >= WIN_HEARTS) {
      winTriggered = true;
      setTimeout(triggerCelebration, 600);
    }
  }

  function triggerCelebration() {
    document.getElementById('celebration-overlay').classList.remove('hidden');
    Confetti.start();
    Audio.celebrate();
  }

  function initModal() {
    document.getElementById('start-btn').addEventListener('click', () => {
      document.getElementById('birthday-modal').classList.remove('active');
      document.getElementById('birthday-modal').classList.add('hidden');
      BlockPuzzle.init();
      MemoryGame.init();
    });
  }

  function initSoundBtn() {
    const btn = document.getElementById('sound-btn');
    btn.addEventListener('click', () => {
      const on = Audio.toggle();
      btn.textContent = on ? '🔊' : '🔇';
    });
  }

  return {
    init() {
      initModal();
      initSoundBtn();
    },

    addScore(pts) {
      totalScore += pts;
      updateScoreUI();
      Audio.score();
      checkWin();
    },

    addHeart() {
      if (hearts < WIN_HEARTS) {
        hearts++;
        updateHeartsUI();
        if (hearts === WIN_HEARTS) checkWin();
      }
    },

    setHeartsTo(n) {
      const clamped = Math.min(n, WIN_HEARTS);
      if (clamped > hearts) {
        hearts = clamped;
        updateHeartsUI();
      }
    },

    checkWinCondition() {
      checkWin();
    },

    getScore()  { return totalScore; },
    getHearts() { return hearts; },
    reset() {
      totalScore = 0;
      hearts = 0;
      winTriggered = false;
      updateScoreUI();
      updateHeartsUI();
    }
  };
})();

// ---- Game Switching (smooth crossfade) ----
function switchGame(game) {
  const blockEl  = document.getElementById('game-block');
  const memoryEl = document.getElementById('game-memory');
  const btnBlock  = document.getElementById('btn-block');
  const btnMemory = document.getElementById('btn-memory');

  const outgoing = game === 'block' ? memoryEl : blockEl;
  const incoming = game === 'block' ? blockEl  : memoryEl;

  // Update switcher button states
  btnBlock.classList.toggle('active', game === 'block');
  btnMemory.classList.toggle('active', game === 'memory');

  // If already showing the right panel, do nothing
  if (!outgoing.classList.contains('hidden')) {
    // Fade out the outgoing panel
    outgoing.classList.add('panel-leaving');
    outgoing.addEventListener('animationend', function handler() {
      outgoing.removeEventListener('animationend', handler);
      outgoing.classList.add('hidden');
      outgoing.classList.remove('panel-leaving');

      // Fade in the incoming panel
      incoming.classList.remove('hidden');
      incoming.classList.add('panel-entering');
      incoming.addEventListener('animationend', function h2() {
        incoming.removeEventListener('animationend', h2);
        incoming.classList.remove('panel-entering');
      });
    });
  } else {
    // Outgoing is already hidden — just show incoming
    incoming.classList.remove('hidden');
    incoming.classList.add('panel-entering');
    incoming.addEventListener('animationend', function h2() {
      incoming.removeEventListener('animationend', h2);
      incoming.classList.remove('panel-entering');
    });
  }
}

// ---- Restart after celebration ----
function restartGame() {
  document.getElementById('celebration-overlay').classList.add('hidden');
  Confetti.stop();
  Main.reset();
  BlockPuzzle.newGame();
  MemoryGame.newGame();
  switchGame('block');
}

// ---- Boot ----
document.addEventListener('DOMContentLoaded', () => {
  Main.init();
});
