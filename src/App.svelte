<script>
  import { onMount } from 'svelte';
  import { COLS, ROWS, BLOCK_SIZE, getRandomTetromino } from './lib/constants';
  import { createGameBoard, checkCollision, rotate, clearLines, mergePiece } from './lib/gameLogic';

  let canvas;
  let ctx;
  let nextCanvas;
  let nextCtx;
  let board = createGameBoard();
  let currentPiece = getRandomTetromino();
  let nextPiece = getRandomTetromino();
  let piecePos = { x: Math.floor(COLS / 2) - 2, y: 0 };
  let score = 0;
  let lines = 0;
  let level = 1;
  let gameOver = false;
  let gameStarted = false;
  let paused = false;
  let gameInterval;
  let flashRows = [];
  let scoreAnim = false;

  $: dropSpeed = Math.max(100, 1000 - (level - 1) * 80);

  function move(dx, dy) {
    if (!checkCollision(board, currentPiece, currentPiece.shape, piecePos.y + dy, piecePos.x + dx)) {
      piecePos.x += dx;
      piecePos.y += dy;
      draw();
      return true;
    }
    return false;
  }

  function hardDrop() {
    while (move(0, 1)) {}
    lockPiece();
  }

  function handleRotate() {
    const rotatedShape = rotate(currentPiece.shape);
    if (!checkCollision(board, currentPiece, rotatedShape, piecePos.y, piecePos.x)) {
      currentPiece.shape = rotatedShape;
      draw();
    }
  }

  function lockPiece() {
    board = mergePiece(board, currentPiece.shape, piecePos.y, piecePos.x, currentPiece.color);
    const { board: newBoard, linesCleared } = clearLines(board);
    board = newBoard;
    if (linesCleared > 0) {
      lines += linesCleared;
      const points = [0, 100, 300, 500, 800];
      score += points[linesCleared] * level;
      level = Math.floor(lines / 10) + 1;
      scoreAnim = true;
      setTimeout(() => scoreAnim = false, 300);
    }
    
    currentPiece = nextPiece;
    nextPiece = getRandomTetromino();
    piecePos = { x: Math.floor(COLS / 2) - 2, y: 0 };
    
    if (checkCollision(board, currentPiece, currentPiece.shape, piecePos.y, piecePos.x)) {
      gameOver = true;
      clearInterval(gameInterval);
      gameStarted = false;
    }
    draw();
    drawNext();
  }

  function startGame() {
    if (!gameStarted) return;
    clearInterval(gameInterval);
    gameInterval = setInterval(tick, dropSpeed);
  }

  function tick() {
    if (!move(0, 1)) {
      lockPiece();
    }
  }

  function resetGame() {
    board = createGameBoard();
    currentPiece = getRandomTetromino();
    nextPiece = getRandomTetromino();
    piecePos = { x: Math.floor(COLS / 2) - 2, y: 0 };
    score = 0;
    lines = 0;
    level = 1;
    gameOver = false;
    gameStarted = false;
    paused = false;
    clearInterval(gameInterval);
    gameInterval = null;
  }

  function handleKeyDown(e) {
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
      if (gameStarted && !gameOver) {
        paused = !paused;
        if (paused) {
          clearInterval(gameInterval);
          gameInterval = null;
        } else {
          startGame();
        }
      }
      return;
    }

    if (gameOver) {
      if (e.key === 'Enter' || e.key === ' ') {
        resetGame();
        gameStarted = true;
      }
      return;
    }
    
    if (!gameStarted) {
      gameStarted = true;
      return;
    }
    
    if (paused) return;
    
    if (e.key === 'ArrowLeft') move(-1, 0);
    if (e.key === 'ArrowRight') move(1, 0);
    if (e.key === 'ArrowDown') move(0, 1);
    if (e.key === 'ArrowUp') handleRotate();
    if (e.key === ' ') hardDrop();
  }

  function drawBlock(context, x, y, color, size = BLOCK_SIZE) {
    const padding = 1;
    context.fillStyle = color;
    context.fillRect(x * size + padding, y * size + padding, size - padding * 2, size - padding * 2);
    
    context.fillStyle = 'rgba(255,255,255,0.15)';
    context.fillRect(x * size + padding, y * size + padding, size - padding * 2, 3);
    context.fillRect(x * size + padding, y * size + padding, 3, size - padding * 2);
    
    context.fillStyle = 'rgba(0,0,0,0.2)';
    context.fillRect(x * size + padding, (y + 1) * size - padding - 3, size - padding * 2, 3);
    context.fillRect((x + 1) * size - padding - 3, y * size + padding, 3, size - padding * 2);
  }

  function draw() {
    if (!ctx) return;
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * BLOCK_SIZE, 0);
      ctx.lineTo(x * BLOCK_SIZE, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * BLOCK_SIZE);
      ctx.lineTo(canvas.width, y * BLOCK_SIZE);
      ctx.stroke();
    }

    board.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell) {
          drawBlock(ctx, x, y, cell);
        }
      });
    });

    currentPiece.shape.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell) {
          drawBlock(ctx, piecePos.x + x, piecePos.y + y, currentPiece.color);
        }
      });
    });
  }

  function drawNext() {
    if (!nextCtx) return;
    nextCtx.fillStyle = '#0a0a1a';
    nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);

    const shape = nextPiece.shape;
    const offsetX = (4 - shape[0].length) / 2;
    const offsetY = (4 - shape.length) / 2;

    shape.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell) {
          drawBlock(nextCtx, x + offsetX, y + offsetY, nextPiece.color, 22);
        }
      });
    });
  }

  onMount(() => {
    ctx = canvas.getContext('2d');
    nextCtx = nextCanvas.getContext('2d');
    window.addEventListener('keydown', handleKeyDown);
    draw();
    drawNext();
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearInterval(gameInterval);
    };
  });

  $: if (gameStarted && !gameOver && !paused) {
    startGame();
  }

  $: if (gameStarted && !gameOver && !paused && dropSpeed) {
    startGame();
  }
</script>

<svelte:head>
  <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Inter:wght@300;400;600&display=swap" rel="stylesheet">
</svelte:head>

<main>
  {#if !gameStarted && !gameOver}
    <div class="start-screen">
      <div class="start-content">
        <div class="logo-glow">
          <h1 class="logo">TETRIS</h1>
        </div>
        <div class="subtitle">NEON EDITION</div>
        <div class="start-prompt">
          <span class="key-hint"> PRESS ANY KEY </span>
        </div>
        <div class="start-controls">
          <div class="control-item"><kbd>&larr;</kbd><kbd>&rarr;</kbd> Move</div>
          <div class="control-item"><kbd>&uarr;</kbd> Rotate</div>
          <div class="control-item"><kbd>&darr;</kbd> Soft Drop</div>
          <div class="control-item"><kbd>Space</kbd> Hard Drop</div>
          <div class="control-item"><kbd>P</kbd> Pause</div>
        </div>
      </div>
    </div>
  {/if}
  
  <div class="game-container" class:active={gameStarted || gameOver}>
    <div class="left-panel">
      <div class="stat-card">
        <div class="stat-label">SCORE</div>
        <div class="stat-value" class:score-anim={scoreAnim}>{score.toLocaleString()}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">LEVEL</div>
        <div class="stat-value level">{level}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">LINES</div>
        <div class="stat-value">{lines}</div>
      </div>
    </div>

    <div class="board-wrapper">
      <div class="board-glow"></div>
      <canvas 
        bind:this={canvas} 
        width={COLS * BLOCK_SIZE} 
        height={ROWS * BLOCK_SIZE}
      ></canvas>
      {#if gameOver}
        <div class="game-over-overlay">
          <div class="game-over-content">
            <h2 class="game-over-title">GAME OVER</h2>
            <div class="final-score">
              <span class="final-label">Final Score</span>
              <span class="final-value">{score.toLocaleString()}</span>
            </div>
            <div class="restart-hint">
              <span class="key-hint small">PRESS ENTER TO RESTART</span>
            </div>
          </div>
        </div>
      {:else if paused}
        <div class="game-over-overlay">
          <div class="game-over-content">
            <h2 class="pause-title">PAUSED</h2>
            <div class="restart-hint">
              <span class="key-hint small">PRESS P OR ESC TO RESUME</span>
            </div>
          </div>
        </div>
      {/if}
    </div>

    <div class="right-panel">
      <div class="stat-card next-card">
        <div class="stat-label">NEXT</div>
        <canvas 
          bind:this={nextCanvas}
          width={4 * 22}
          height={4 * 22}
        ></canvas>
      </div>
      <div class="stat-card controls-card">
        <div class="stat-label">CONTROLS</div>
        <div class="control-row"><span class="key-sm">&larr; &rarr;</span><span>Move</span></div>
        <div class="control-row"><span class="key-sm">&uarr;</span><span>Rotate</span></div>
        <div class="control-row"><span class="key-sm">&darr;</span><span>Soft Drop</span></div>
        <div class="control-row"><span class="key-sm">Space</span><span>Hard Drop</span></div>
        <div class="control-row"><span class="key-sm">P / Esc</span><span>Pause</span></div>
      </div>
    </div>
  </div>
</main>

<style>
  :global(*) {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  :global(body) {
    background: #050510;
    color: #e0e0ff;
    font-family: 'Inter', system-ui, sans-serif;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    overflow: hidden;
  }

  :global(body)::before {
    content: '';
    position: fixed;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: 
      radial-gradient(ellipse at 20% 50%, rgba(88, 28, 255, 0.08) 0%, transparent 50%),
      radial-gradient(ellipse at 80% 20%, rgba(0, 210, 255, 0.06) 0%, transparent 50%),
      radial-gradient(ellipse at 50% 80%, rgba(255, 0, 128, 0.05) 0%, transparent 50%);
    z-index: -1;
    animation: bgPulse 8s ease-in-out infinite alternate;
  }

  @keyframes bgPulse {
    0% { transform: scale(1) rotate(0deg); }
    100% { transform: scale(1.05) rotate(2deg); }
  }

  main {
    position: relative;
    z-index: 1;
  }

  .start-screen {
    position: fixed;
    inset: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 100;
    background: rgba(5, 5, 16, 0.95);
    backdrop-filter: blur(20px);
  }

  .start-content {
    text-align: center;
  }

  .logo-glow {
    position: relative;
    display: inline-block;
  }

  .logo {
    font-family: 'Orbitron', monospace;
    font-size: 5rem;
    font-weight: 900;
    letter-spacing: 0.2em;
    background: linear-gradient(135deg, #00d4ff, #7b2fff, #ff0080, #00d4ff);
    background-size: 300% 300%;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    animation: gradientShift 4s ease infinite;
    text-shadow: none;
    filter: drop-shadow(0 0 30px rgba(123, 47, 255, 0.5));
  }

  @keyframes gradientShift {
    0%, 100% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
  }

  .subtitle {
    font-family: 'Orbitron', monospace;
    font-size: 1rem;
    letter-spacing: 0.8em;
    color: rgba(0, 212, 255, 0.6);
    margin-top: 0.5rem;
    margin-bottom: 3rem;
  }

  .start-prompt {
    margin-bottom: 3rem;
    animation: pulse 2s ease-in-out infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 0.5; transform: scale(1); }
    50% { opacity: 1; transform: scale(1.02); }
  }

  .key-hint {
    font-family: 'Orbitron', monospace;
    font-size: 0.85rem;
    letter-spacing: 0.3em;
    padding: 12px 32px;
    border: 1px solid rgba(0, 212, 255, 0.3);
    border-radius: 8px;
    color: #00d4ff;
    background: rgba(0, 212, 255, 0.05);
  }

  .key-hint.small {
    font-size: 0.7rem;
    padding: 8px 20px;
    letter-spacing: 0.2em;
  }

  .start-controls {
    display: flex;
    gap: 24px;
    justify-content: center;
    flex-wrap: wrap;
  }

  .control-item {
    font-size: 0.8rem;
    color: rgba(255, 255, 255, 0.4);
    display: flex;
    align-items: center;
    gap: 6px;
  }

  kbd {
    font-family: 'Orbitron', monospace;
    font-size: 0.65rem;
    padding: 3px 8px;
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.6);
  }

  .game-container {
    display: flex;
    gap: 24px;
    align-items: flex-start;
    opacity: 0;
    transform: translateY(20px);
    transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .game-container.active {
    opacity: 1;
    transform: translateY(0);
  }

  .left-panel, .right-panel {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 160px;
  }

  .stat-card {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.06);
    border-radius: 12px;
    padding: 16px;
    backdrop-filter: blur(10px);
  }

  .stat-label {
    font-family: 'Orbitron', monospace;
    font-size: 0.6rem;
    letter-spacing: 0.25em;
    color: rgba(0, 212, 255, 0.6);
    margin-bottom: 8px;
  }

  .stat-value {
    font-family: 'Orbitron', monospace;
    font-size: 1.5rem;
    font-weight: 700;
    color: #fff;
    transition: all 0.3s;
  }

  .stat-value.level {
    color: #7b2fff;
  }

  .stat-value.score-anim {
    transform: scale(1.1);
    color: #00ff88;
  }

  .board-wrapper {
    position: relative;
    border-radius: 8px;
    overflow: hidden;
  }

  .board-glow {
    position: absolute;
    inset: -2px;
    border-radius: 10px;
    background: linear-gradient(135deg, #00d4ff, #7b2fff, #ff0080);
    opacity: 0.4;
    z-index: -1;
    filter: blur(8px);
    animation: glowPulse 3s ease-in-out infinite alternate;
  }

  @keyframes glowPulse {
    0% { opacity: 0.3; }
    100% { opacity: 0.6; }
  }

  canvas {
    display: block;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  .next-card {
    text-align: center;
  }

  .next-card canvas {
    margin: 8px auto 0;
    display: block;
    border-radius: 6px;
  }

  .controls-card {
    padding: 14px;
  }

  .control-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 5px 0;
    font-size: 0.75rem;
    color: rgba(255, 255, 255, 0.35);
    border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  }

  .control-row:last-child {
    border-bottom: none;
  }

  .key-sm {
    font-family: 'Orbitron', monospace;
    font-size: 0.6rem;
    color: rgba(0, 212, 255, 0.5);
  }

  .game-over-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    background: rgba(5, 5, 16, 0.92);
    backdrop-filter: blur(8px);
    border-radius: 8px;
    z-index: 10;
    animation: fadeIn 0.4s ease;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .game-over-content {
    text-align: center;
  }

  .game-over-title {
    font-family: 'Orbitron', monospace;
    font-size: 2rem;
    font-weight: 900;
    letter-spacing: 0.15em;
    background: linear-gradient(135deg, #ff0080, #ff4d4d);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 1.5rem;
    filter: drop-shadow(0 0 20px rgba(255, 0, 128, 0.4));
  }

  .pause-title {
    font-family: 'Orbitron', monospace;
    font-size: 2rem;
    font-weight: 900;
    letter-spacing: 0.15em;
    background: linear-gradient(135deg, #00d4ff, #7b2fff);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 1.5rem;
    filter: drop-shadow(0 0 20px rgba(0, 212, 255, 0.4));
  }

  .final-score {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-bottom: 2rem;
  }

  .final-label {
    font-family: 'Orbitron', monospace;
    font-size: 0.6rem;
    letter-spacing: 0.3em;
    color: rgba(255, 255, 255, 0.4);
  }

  .final-value {
    font-family: 'Orbitron', monospace;
    font-size: 2.5rem;
    font-weight: 700;
    color: #fff;
  }

  .restart-hint {
    animation: pulse 2s ease-in-out infinite;
  }
</style>
