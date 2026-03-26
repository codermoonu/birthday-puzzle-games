// ============================================
// MEMORY CARD GAME — 3 levels of difficulty
// ============================================

const MemoryGame = (() => {
  let cards = [], flipped = [], matched = 0, moves = 0;
  let locked = false, currentLevel = 1, gameActive = false;

  // Themed emojis by level
  const THEMES = [
    {
      name: 'Nature',
      pairs: 6, // 4×3
      emojis: ['🌸','🌿','🍀','🌻','🦋','🌺'],
      cols: 4,
      label: 'Level 1 — Match the flowers!'
    },
    {
      name: 'Birthday',
      pairs: 8, // 4×4
      emojis: ['🎂','🎁','🎉','🎈','🎀','🍰','🥂','🎊'],
      cols: 4,
      label: 'Level 2 — Birthday vibes, find the pairs!'
    },
    {
      name: 'Games',
      pairs: 10, // 5×4
      emojis: ['🎮','🎲','🎯','🎳','🏆','🃏','🎪','🎭','🎨','🎸'],
      cols: 5,
      label: 'Level 3 — Gamer mode! Match them all!'
    }
  ];

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildGrid(lvl) {
    const theme = THEMES[lvl - 1];
    const pairs = shuffle([...theme.emojis, ...theme.emojis]);
    const grid = document.getElementById('memory-grid');
    grid.style.gridTemplateColumns = `repeat(${theme.cols}, 1fr)`;
    grid.innerHTML = '';
    cards = [];
    flipped = [];
    matched = 0;
    moves = 0;
    locked = false;
    document.getElementById('mem-moves').textContent = '0';
    document.getElementById('mem-progress').style.width = '0%';
    document.getElementById('mem-level-label').textContent = theme.label;

    pairs.forEach((emoji, i) => {
      const card = document.createElement('div');
      card.className = 'mem-card';
      card.dataset.emoji = emoji;
      card.dataset.index = i;
      card.innerHTML = `
        <div class="mem-card-face mem-card-back"></div>
        <div class="mem-card-face mem-card-front">${emoji}</div>
      `;
      card.addEventListener('click', () => flipCard(card, i));
      grid.appendChild(card);
      cards.push({ el: card, emoji, matched: false });
    });
  }

  function flipCard(el, index) {
    if (!gameActive) return;
    if (locked) return;
    if (el.classList.contains('flipped') || el.classList.contains('matched')) return;

    Audio.flip();
    el.classList.add('flipped');
    flipped.push(index);

    if (flipped.length === 2) {
      locked = true;
      moves++;
      document.getElementById('mem-moves').textContent = moves;

      const [a, b] = flipped;
      if (cards[a].emoji === cards[b].emoji) {
        // Match!
        setTimeout(() => {
          cards[a].el.classList.add('matched');
          cards[b].el.classList.add('matched');
          Audio.match();
          matched++;
          flipped = [];
          locked = false;

          const theme = THEMES[currentLevel - 1];
          const progress = matched / theme.pairs;
          document.getElementById('mem-progress').style.width = (progress * 100) + '%';

          // Heart on every 2 matches
          if (matched % 2 === 0) {
            Main.addHeart();
            Audio.heartEarned();
          }
          Main.addScore(15);

          if (matched === theme.pairs) {
            setTimeout(() => {
              if (currentLevel < 3) {
                showToast(`🎉 Level ${currentLevel} Complete!`);
                Main.addHeart();
              } else {
                Main.checkWinCondition();
              }
            }, 400);
          }
        }, 400);
      } else {
        // No match
        setTimeout(() => {
          cards[a].el.classList.remove('flipped');
          cards[b].el.classList.remove('flipped');
          flipped = [];
          locked = false;
        }, 900);
      }
    }
  }

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.add('hidden'), 2800);
  }

  function init() {
    currentLevel = 1;
    buildGrid(1);
    gameActive = true;
  }

  return {
    init,
    newGame() {
      buildGrid(currentLevel);
      gameActive = true;
      Audio.restart();
    },
    setLevel(lvl) {
      currentLevel = lvl;
      buildGrid(lvl);
      gameActive = true;
    }
  };
})();

function memNewGame() { MemoryGame.newGame(); }
