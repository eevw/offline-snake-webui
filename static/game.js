(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  const scoreEl = document.getElementById('score');
  const highScoreEl = document.getElementById('highScore');
  const speedSel = document.getElementById('speed');
  const gridSel = document.getElementById('grid');
  const btnRestart = document.getElementById('btnRestart');
  const btnPause = document.getElementById('btnPause');

  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayBody = document.getElementById('overlayBody');
  const btnOverlayRestart = document.getElementById('btnOverlayRestart');
  const btnOverlayClose = document.getElementById('btnOverlayClose');

  const STORAGE_KEY = 'offline-snake-webui:v1';

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function saveState(s) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  }

  let highScore = loadState().highScore || 0;
  highScoreEl.textContent = String(highScore);

  // Game state
  let gridN = parseInt(gridSel.value, 10);
  let speed = parseInt(speedSel.value, 10); // ticks per second
  let cell = canvas.width / gridN;

  let snake;
  let dir;
  let nextDir;
  let food;
  let score;
  let paused;
  let gameOver;

  let lastTs = 0;
  let acc = 0;

  function reset() {
    gridN = parseInt(gridSel.value, 10);
    speed = parseInt(speedSel.value, 10);
    cell = canvas.width / gridN;

    const start = { x: Math.floor(gridN / 2), y: Math.floor(gridN / 2) };
    snake = [start, { x: start.x - 1, y: start.y }, { x: start.x - 2, y: start.y }];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };

    score = 0;
    paused = false;
    gameOver = false;

    placeFood();
    hideOverlay();
    updateHUD();
  }

  function updateHUD() {
    scoreEl.textContent = String(score);
    highScoreEl.textContent = String(highScore);
    btnPause.textContent = paused ? 'Resume (Space)' : 'Pause (Space)';
  }

  function showOverlay(title, body) {
    overlayTitle.textContent = title;
    overlayBody.textContent = body;
    overlay.classList.remove('hidden');
  }

  function hideOverlay() {
    overlay.classList.add('hidden');
  }

  function same(a, b) { return a.x === b.x && a.y === b.y; }

  function isOpposite(a, b) { return a.x === -b.x && a.y === -b.y; }

  function placeFood() {
    // Avoid placing on snake.
    for (let tries = 0; tries < 5000; tries++) {
      const x = Math.floor(Math.random() * gridN);
      const y = Math.floor(Math.random() * gridN);
      const p = { x, y };
      if (!snake.some(s => same(s, p))) {
        food = p;
        return;
      }
    }
    // Fallback: if grid is full, end.
    food = null;
  }

  function tick() {
    if (paused || gameOver) return;

    // Commit buffered direction.
    if (!isOpposite(nextDir, dir)) dir = nextDir;

    const head = snake[0];
    const nh = { x: head.x + dir.x, y: head.y + dir.y };

    // Wall collision
    if (nh.x < 0 || nh.x >= gridN || nh.y < 0 || nh.y >= gridN) {
      endGame('Game Over', 'You hit the wall. Press R to restart.');
      return;
    }

    // Self collision
    if (snake.some((s, idx) => idx !== 0 && same(s, nh))) {
      endGame('Game Over', 'You ran into yourself. Press R to restart.');
      return;
    }

    snake.unshift(nh);

    if (food && same(nh, food)) {
      score += 10;
      if (score > highScore) {
        highScore = score;
        saveState({ highScore });
      }
      placeFood();
    } else {
      snake.pop();
    }

    updateHUD();
  }

  function endGame(title, body) {
    gameOver = true;
    paused = false;
    updateHUD();
    showOverlay(title, body);
  }

  function drawGrid() {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;

    for (let i = 1; i < gridN; i++) {
      const p = i * cell;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, canvas.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(canvas.width, p);
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw() {
    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawGrid();

    // Food
    if (food) {
      ctx.save();
      ctx.fillStyle = '#ff5c7a';
      roundRect(food.x * cell + 3, food.y * cell + 3, cell - 6, cell - 6, 8);
      ctx.fill();
      ctx.restore();
    }

    // Snake
    for (let i = 0; i < snake.length; i++) {
      const s = snake[i];
      const isHead = i === 0;
      ctx.save();
      ctx.fillStyle = isHead ? 'rgba(122,162,255,0.95)' : 'rgba(232,236,255,0.85)';
      roundRect(s.x * cell + 2, s.y * cell + 2, cell - 4, cell - 4, 8);
      ctx.fill();
      ctx.restore();
    }

    // Status text
    if (paused && !gameOver) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = 'bold 30px system-ui, -apple-system';
      ctx.textAlign = 'center';
      ctx.fillText('Paused', canvas.width / 2, canvas.height / 2);
      ctx.restore();
    }
  }

  function roundRect(x, y, w, h, r) {
    r = clamp(r, 0, Math.min(w, h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = (ts - lastTs) / 1000;
    lastTs = ts;

    const step = 1 / speed;
    acc += dt;

    // Catch up ticks (cap to avoid spiral)
    let n = 0;
    while (acc >= step && n < 5) {
      tick();
      acc -= step;
      n += 1;
    }

    draw();
    requestAnimationFrame(loop);
  }

  function setDir(dx, dy) {
    const nd = { x: dx, y: dy };
    if (isOpposite(nd, dir)) return;
    nextDir = nd;
  }

  function togglePause() {
    if (gameOver) return;
    paused = !paused;
    updateHUD();
  }

  // UI events
  document.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'arrowup' || k === 'w') setDir(0, -1);
    else if (k === 'arrowdown' || k === 's') setDir(0, 1);
    else if (k === 'arrowleft' || k === 'a') setDir(-1, 0);
    else if (k === 'arrowright' || k === 'd') setDir(1, 0);
    else if (k === ' ') {
      e.preventDefault();
      togglePause();
    }
    else if (k === 'r') reset();
  });

  btnRestart.addEventListener('click', reset);
  btnPause.addEventListener('click', togglePause);
  btnOverlayRestart.addEventListener('click', reset);
  btnOverlayClose.addEventListener('click', () => {
    hideOverlay();
  });

  speedSel.addEventListener('change', () => {
    speed = parseInt(speedSel.value, 10);
    acc = 0;
    updateHUD();
  });

  gridSel.addEventListener('change', () => {
    reset();
  });

  // Start
  reset();
  requestAnimationFrame(loop);
})();
