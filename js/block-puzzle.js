// ============================================
// BLOCK PUZZLE GAME — 9×9 grid, 3 levels
// ============================================

const BlockPuzzle = (() => {
  const COLS = 9, ROWS = 9;
  let canvas, ctx, pCanvas, pCtx;
  let grid = [], pieces = [], currentLevel = 1, linesCleared = 0;
  let dragPiece = null, dragX = 0, dragY = 0, dragOffX = 0, dragOffY = 0;
  let cellSize = 40, pieceSize = 36;
  let gridX = 0, gridY = 0;
  let gameActive = false;
  let levelTarget = 0;

  // ---- Color palette per level ----
  const LEVELS = [
    {
      name: 'Forest Path',
      target: 3,
      colors: ['#8b5e3c','#c49a6c','#5a7a3a','#8aaa5a','#c9913d','#a06840'],
      label: 'Level 1 — Clear rows to earn hearts!'
    },
    {
      name: 'Golden Meadow',
      target: 6,
      colors: ['#c9913d','#e8c06a','#5a7a3a','#3d6b3a','#c49a6c','#a06840'],
      label: 'Level 2 — Harder pieces, more hearts!'
    },
    {
      name: 'Twilight Garden',
      target: 9,
      colors: ['#7b3f8c','#c9913d','#3d7a5a','#c0392b','#3d6b9c','#8aaa5a'],
      label: 'Level 3 — Master the puzzle! Clear 9 rows!'
    }
  ];

  // ---- All tetromino-style piece shapes ----
  const ALL_SHAPES = [
    // Level 1 — simpler
    [[1,1,1]],
    [[1],[1],[1]],
    [[1,1],[1,1]],
    [[1,1,0],[0,1,1]],
    [[0,1,1],[1,1,0]],
    [[1,0],[1,0],[1,1]],
    [[0,1],[0,1],[1,1]],
    [[1,1,1],[0,1,0]],
    // Level 2 — intermediate
    [[1,1,1,1]],
    [[1],[1],[1],[1]],
    [[1,1,1],[1,0,0]],
    [[1,1,1],[0,0,1]],
    [[1,0,0],[1,1,1]],
    [[0,0,1],[1,1,1]],
    [[1,1],[0,1],[0,1]],
    [[1,1],[1,0],[1,0]],
    // Level 3 — harder
    [[1,1,1,1,1]],
    [[1,1,1],[1,1,0]],
    [[1,1,1],[0,1,1]],
    [[1,1,0],[1,1,0],[1,0,0]],
    [[1,0,0],[1,1,0],[0,1,1]],
    [[1,1,1,1],[0,0,0,1]],
  ];

  function getShapesForLevel(lvl) {
    if (lvl === 1) return ALL_SHAPES.slice(0, 8);
    if (lvl === 2) return ALL_SHAPES.slice(0, 16);
    return ALL_SHAPES;
  }

  function makeGrid() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  }

  function randomPiece(lvl) {
    const shapes = getShapesForLevel(lvl);
    const shape = shapes[Math.floor(Math.random() * shapes.length)];
    const colorPalette = LEVELS[lvl - 1].colors;
    const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
    return { shape, color };
  }

  function drawGrid() {
    const bg     = '#3d2b1f';
    const empty  = '#4a3422';
    const border = '#5a3c25';

    ctx.fillStyle = bg;
    ctx.roundRect(0, 0, canvas.width, canvas.height, 12);
    ctx.fill();

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = gridX + c * cellSize;
        const y = gridY + r * cellSize;
        const val = grid[r][c];

        if (val) {
          // Filled cell with wood-block effect
          ctx.fillStyle = val;
          ctx.beginPath();
          ctx.roundRect(x+1, y+1, cellSize-2, cellSize-2, 3);
          ctx.fill();
          // Highlight top-left
          ctx.fillStyle = 'rgba(255,255,255,0.18)';
          ctx.fillRect(x+3, y+3, cellSize-8, 4);
          ctx.fillRect(x+3, y+3, 4, cellSize-8);
          // Shadow bottom-right
          ctx.fillStyle = 'rgba(0,0,0,0.25)';
          ctx.fillRect(x+cellSize-7, y+3, 4, cellSize-6);
          ctx.fillRect(x+3, y+cellSize-7, cellSize-6, 4);
        } else {
          ctx.fillStyle = empty;
          ctx.beginPath();
          ctx.roundRect(x+1, y+1, cellSize-2, cellSize-2, 3);
          ctx.fill();
          ctx.strokeStyle = border;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function drawDragPiece() {
    if (!dragPiece) return;
    const { shape, color } = dragPiece;
    const px = dragX - dragOffX;
    const py = dragY - dragOffY;
    const col = Math.floor((px - gridX) / cellSize);
    const row = Math.floor((py - gridY) / cellSize);

    // Draw ghost
    const canPlace = canPlaceAt(shape, row, col);
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const gr = row + r, gc = col + c;
        if (gr >= 0 && gr < ROWS && gc >= 0 && gc < COLS) {
          const x = gridX + gc * cellSize;
          const y = gridY + gr * cellSize;
          ctx.fillStyle = canPlace ? color + 'aa' : 'rgba(192,57,43,0.35)';
          ctx.beginPath();
          ctx.roundRect(x+1, y+1, cellSize-2, cellSize-2, 3);
          ctx.fill();
        }
      }
    }

    // Draw floating piece
    shape.forEach((row2, r) => {
      row2.forEach((cell, c) => {
        if (!cell) return;
        const x = px + c * cellSize;
        const y = py + r * cellSize;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(x+1, y+1, cellSize-2, cellSize-2, 3);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(x+3, y+3, cellSize-8, 4);
        ctx.fillRect(x+3, y+3, 4, cellSize-8);
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(x+cellSize-7, y+3, 4, cellSize-6);
        ctx.fillRect(x+3, y+cellSize-7, cellSize-6, 4);
      });
    });
  }

  function isHorizontalPanel() {
    return pCanvas.width > pCanvas.height;
  }

  function drawPiecesPanel() {
    pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
    pCtx.fillStyle = 'rgba(61,43,31,0.5)';
    pCtx.roundRect(0, 0, pCanvas.width, pCanvas.height, 8);
    pCtx.fill();

    const horiz = isHorizontalPanel();
    const slot  = horiz ? pCanvas.width / 3 : pCanvas.height / 3;

    pieces.forEach((piece, i) => {
      if (!piece) return;
      const { shape, color } = piece;
      const pw = shape[0].length * pieceSize;
      const ph = shape.length   * pieceSize;

      let startX, startY;
      if (horiz) {
        const offsetX = i * slot + slot / 2;
        startX = offsetX - pw / 2;
        startY = (pCanvas.height - ph) / 2;
      } else {
        const offsetY = i * slot + slot / 2;
        startX = (pCanvas.width - pw) / 2;
        startY = offsetY - ph / 2;
      }

      shape.forEach((row, r) => {
        row.forEach((cell, c) => {
          if (!cell) return;
          const x = startX + c * pieceSize;
          const y = startY + r * pieceSize;
          pCtx.fillStyle = color;
          pCtx.beginPath();
          pCtx.roundRect(x+1, y+1, pieceSize-2, pieceSize-2, 3);
          pCtx.fill();
          pCtx.fillStyle = 'rgba(255,255,255,0.18)';
          pCtx.fillRect(x+3, y+3, pieceSize-8, 3);
          pCtx.fillRect(x+3, y+3, 3, pieceSize-8);
        });
      });
    });
  }

  function render() {
    drawGrid();
    drawDragPiece();
  }

  function canPlaceAt(shape, row, col) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const gr = row + r, gc = col + c;
        if (gr < 0 || gr >= ROWS || gc < 0 || gc >= COLS) return false;
        if (grid[gr][gc]) return false;
      }
    }
    return true;
  }

  function placePiece(shape, color, row, col) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) grid[row + r][col + c] = color;
      }
    }
  }

  function clearLines() {
    const rowsToClear = [];
    const colsToClear = [];

    for (let r = 0; r < ROWS; r++) {
      if (grid[r].every(v => v)) rowsToClear.push(r);
    }
    for (let c = 0; c < COLS; c++) {
      if (grid.every(row => row[c])) colsToClear.push(c);
    }

    const total = rowsToClear.length + colsToClear.length;
    if (total === 0) return 0;

    rowsToClear.forEach(r => { grid[r] = Array(COLS).fill(0); });
    colsToClear.forEach(c => { for (let r = 0; r < ROWS; r++) grid[r][c] = 0; });

    return total;
  }

  function checkGameOver() {
    return pieces.filter(Boolean).some(p => {
      if (!p) return false;
      for (let r = 0; r <= ROWS - p.shape.length; r++) {
        for (let c = 0; c <= COLS - p.shape[0].length; c++) {
          if (canPlaceAt(p.shape, r, c)) return false;
        }
      }
      return true;
    }) && pieces.filter(Boolean).length > 0 &&
      !pieces.filter(Boolean).some(p => {
        for (let r = 0; r <= ROWS - p.shape.length; r++) {
          for (let c = 0; c <= COLS - p.shape[0].length; c++) {
            if (canPlaceAt(p.shape, r, c)) return true;
          }
        }
        return false;
      });
  }

  // ---- Interaction helpers ----
  function getEventPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const src = e.touches ? e.touches[0] : e;
    return {
      x: (src.clientX - rect.left) * scaleX,
      y: (src.clientY - rect.top) * scaleY
    };
  }

  function pieceAt(x, y) {
    const horiz = isHorizontalPanel();
    const slot  = horiz ? pCanvas.width / 3 : pCanvas.height / 3;
    for (let i = 0; i < 3; i++) {
      if (!pieces[i]) continue;
      const { shape } = pieces[i];
      const pw = shape[0].length * pieceSize;
      const ph = shape.length   * pieceSize;
      let startX, startY;
      if (horiz) {
        const offsetX = i * slot + slot / 2;
        startX = offsetX - pw / 2;
        startY = (pCanvas.height - ph) / 2;
      } else {
        const offsetY = i * slot + slot / 2;
        startX = (pCanvas.width - pw) / 2;
        startY = offsetY - ph / 2;
      }
      // Expand hitbox a bit
      if (x >= startX - 8 && x <= startX + pw + 8 && y >= startY - 8 && y <= startY + ph + 8) {
        return i;
      }
    }
    return -1;
  }

  function getPieceCanvasPos(e) {
    const rect = pCanvas.getBoundingClientRect();
    const scaleX = pCanvas.width / rect.width;
    const scaleY = pCanvas.height / rect.height;
    const src = e.touches ? e.touches[0] : e;
    return {
      x: (src.clientX - rect.left) * scaleX,
      y: (src.clientY - rect.top) * scaleY
    };
  }

  function startDrag(e) {
    if (!gameActive) return;
    const pos = getPieceCanvasPos(e);
    const idx = pieceAt(pos.x, pos.y);
    if (idx < 0) return;

    dragPiece = { ...pieces[idx], index: idx };

    // Convert piece panel pos to main canvas pos
    const pRect = pCanvas.getBoundingClientRect();
    const cRect = canvas.getBoundingClientRect();
    const src = e.touches ? e.touches[0] : e;

    // Offset so piece center follows cursor
    const sh = dragPiece.shape;
    dragOffX = (sh[0].length * cellSize) / 2;
    dragOffY = (sh.length * cellSize) / 2;

    const cScaleX = canvas.width / cRect.width;
    const cScaleY = canvas.height / cRect.height;
    dragX = (src.clientX - cRect.left) * cScaleX;
    dragY = (src.clientY - cRect.top) * cScaleY;

    e.preventDefault();
  }

  function moveDrag(e) {
    if (!dragPiece) return;
    const pos = getEventPos(e);
    dragX = pos.x;
    dragY = pos.y;
    render();
    e.preventDefault();
  }

  function endDrag(e) {
    if (!dragPiece) return;
    const { shape, color, index } = dragPiece;
    const px = dragX - dragOffX;
    const py = dragY - dragOffY;
    const col = Math.round((px - gridX) / cellSize);
    const row = Math.round((py - gridY) / cellSize);

    if (canPlaceAt(shape, row, col)) {
      placePiece(shape, color, row, col);
      pieces[index] = null;
      Audio.place();

      const cleared = clearLines();
      if (cleared > 0) {
        linesCleared += cleared;
        Audio.clearRow();
        const pts = cleared * 10;
        Main.addScore(pts);
        document.getElementById('bp-lines').textContent = linesCleared;

        const levelDef = LEVELS[currentLevel - 1];
        const progress = Math.min(1, linesCleared / levelDef.target);
        document.getElementById('bp-progress').style.width = (progress * 100) + '%';

        // Heart milestone
        const heartsEarned = Math.floor(linesCleared / Math.ceil(levelDef.target / 3));
        Main.setHeartsTo(heartsEarned);
      }

      // Refill when all 3 used
      if (pieces.every(p => !p)) {
        pieces = [randomPiece(currentLevel), randomPiece(currentLevel), randomPiece(currentLevel)];
      }

      // Level complete
      if (linesCleared >= LEVELS[currentLevel - 1].target) {
        setTimeout(() => {
          if (currentLevel < 3) {
            showToast(`🌟 Level ${currentLevel} Complete! +1 Heart!`);
            Audio.heartEarned();
            Main.addHeart();
          } else {
            Main.checkWinCondition();
          }
        }, 400);
      }

      if (checkGameOver()) {
        setTimeout(() => {
          showToast('No more moves! Restarting...');
          Audio.restart();
          resetBoard();
        }, 800);
      }
    }

    dragPiece = null;
    render();
    drawPiecesPanel();
    e.preventDefault && e.preventDefault();
  }

  function resetBoard() {
    grid = makeGrid();
    linesCleared = 0;
    pieces = [randomPiece(currentLevel), randomPiece(currentLevel), randomPiece(currentLevel)];
    document.getElementById('bp-lines').textContent = '0';
    document.getElementById('bp-progress').style.width = '0%';
    render();
    drawPiecesPanel();
  }

  function init() {
    canvas  = document.getElementById('bp-canvas');
    ctx     = canvas.getContext('2d');
    pCanvas = document.getElementById('bp-pieces');
    pCtx    = pCanvas.getContext('2d');

    // ---- Sync canvas pixel resolution to its CSS display size ----
    // This ensures touch/mouse coordinate maths and sharpness are correct on all screens.
    const cRect = canvas.getBoundingClientRect();
    const pRect = pCanvas.getBoundingClientRect();

    const cw = Math.round(cRect.width)  || 360;
    const ch = Math.round(cRect.height) || 360;
    const pw = Math.round(pRect.width)  || 120;
    const ph = Math.round(pRect.height) || 360;

    canvas.width  = cw;
    canvas.height = ch;
    pCanvas.width  = pw;
    pCanvas.height = ph;

    // Layout — computed after canvas dimensions are correct
    const pad = 4;
    cellSize  = Math.floor((canvas.width - pad * 2) / COLS);
    gridX     = pad;
    gridY     = pad;
    pieceSize = Math.max(10, Math.floor(pCanvas.width * 0.55 / 3));

    currentLevel = 1;
    resetBoard();
    gameActive = true;
    updateLevelUI();

    // Events — piece panel
    pCanvas.addEventListener('mousedown',  startDrag);
    pCanvas.addEventListener('touchstart', startDrag, { passive: false });
    // Events — main canvas (drag move & drop)
    canvas.addEventListener('mousemove',  moveDrag);
    canvas.addEventListener('touchmove',  moveDrag, { passive: false });
    canvas.addEventListener('mouseup',    endDrag);
    canvas.addEventListener('touchend',   endDrag, { passive: false });
    document.addEventListener('mousemove', moveDrag);
    document.addEventListener('mouseup', endDrag);
  }

  function updateLevelUI() {
    const lvl = LEVELS[currentLevel - 1];
    document.getElementById('bp-level-label').textContent = lvl.label;
    document.getElementById('level-badge').textContent = `Level ${currentLevel}`;
  }

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.add('hidden'), 2800);
  }

  return {
    init,
    newGame() {
      currentLevel = 1;
      resetBoard();
      gameActive = true;
      updateLevelUI();
      Audio.restart();
    },
    nextLevel() {
      if (currentLevel < 3) {
        currentLevel++;
        resetBoard();
        updateLevelUI();
        showToast(`🌿 Welcome to Level ${currentLevel}: ${LEVELS[currentLevel-1].name}`);
      } else {
        showToast('You\'re on the final level!');
      }
    },
    setLevel(lvl) {
      currentLevel = lvl;
      resetBoard();
      updateLevelUI();
    }
  };
})();

// Global wrappers for HTML onclick
function bpNewGame()   { BlockPuzzle.newGame(); }
function bpNextLevel() { BlockPuzzle.nextLevel(); }
