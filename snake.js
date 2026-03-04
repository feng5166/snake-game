const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const levelEl = document.getElementById('level');
const lengthEl = document.getElementById('length');
const speedFillEl = document.getElementById('speedFill');

const GRID = 30;
const SIZE = canvas.width / GRID;

let snake = [{x: 15, y: 15}, {x: 14, y: 15}, {x: 13, y: 15}];
let direction = {x: 1, y: 0};
let nextDirection = {x: 1, y: 0};
let food = null;
let specialFood = null;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let level = 1;
let speed = 150;
let gameRunning = false;
let paused = false;
let lastTime = 0;

highScoreEl.textContent = highScore;

function randomPos() {
  return {
    x: Math.floor(Math.random() * GRID),
    y: Math.floor(Math.random() * GRID)
  };
}

function spawnFood() {
  do {
    food = randomPos();
  } while (snake.some(s => s.x === food.x && s.y === food.y));
  
  if (Math.random() < 0.15 && !specialFood) {
    do {
      specialFood = {
        ...randomPos(),
        type: Math.random() < 0.5 ? 'gold' : 'purple',
        timer: 100
      };
    } while (snake.some(s => s.x === specialFood.x && s.y === specialFood.y) || 
             (food.x === specialFood.x && food.y === specialFood.y));
  }
}

function drawSnake() {
  snake.forEach((seg, i) => {
    const gradient = ctx.createLinearGradient(
      seg.x * SIZE, seg.y * SIZE,
      (seg.x + 1) * SIZE, (seg.y + 1) * SIZE
    );
    if (i === 0) {
      gradient.addColorStop(0, '#00e676');
      gradient.addColorStop(1, '#00c853');
    } else {
      gradient.addColorStop(0, '#1de9b6');
      gradient.addColorStop(1, '#00bfa5');
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(seg.x * SIZE + 1, seg.y * SIZE + 1, SIZE - 2, SIZE - 2);
    
    if (i === 0) {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(seg.x * SIZE + SIZE * 0.35, seg.y * SIZE + SIZE * 0.35, 2, 0, Math.PI * 2);
      ctx.arc(seg.x * SIZE + SIZE * 0.65, seg.y * SIZE + SIZE * 0.35, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function drawFood() {
  if (food) {
    ctx.fillStyle = '#ff5252';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ff5252';
    ctx.beginPath();
    ctx.arc(food.x * SIZE + SIZE / 2, food.y * SIZE + SIZE / 2, SIZE / 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  
  if (specialFood) {
    const color = specialFood.type === 'gold' ? '#ffd740' : '#e040fb';
    ctx.fillStyle = color;
    ctx.shadowBlur = 15;
    ctx.shadowColor = color;
    ctx.beginPath();
    ctx.arc(specialFood.x * SIZE + SIZE / 2, specialFood.y * SIZE + SIZE / 2, SIZE / 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

function update() {
  if (!gameRunning || paused) return;
  
  direction = nextDirection;
  const head = {x: snake[0].x + direction.x, y: snake[0].y + direction.y};
  
  if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID || 
      snake.some(s => s.x === head.x && s.y === head.y)) {
    gameOver();
    return;
  }
  
  snake.unshift(head);
  
  let ate = false;
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    ate = true;
    spawnFood();
  } else if (specialFood && head.x === specialFood.x && head.y === specialFood.y) {
    score += specialFood.type === 'gold' ? 30 : 50;
    ate = true;
    specialFood = null;
    spawnFood();
  }
  
  if (!ate) snake.pop();
  
  if (specialFood) {
    specialFood.timer--;
    if (specialFood.timer <= 0) specialFood = null;
  }
  
  level = Math.floor(score / 100) + 1;
  speed = Math.max(50, 150 - (level - 1) * 10);
  
  updateUI();
}

function updateUI() {
  scoreEl.textContent = score;
  levelEl.textContent = level;
  lengthEl.textContent = snake.length;
  speedFillEl.style.width = Math.min(100, 10 + (level - 1) * 10) + '%';
  
  if (score > highScore) {
    highScore = score;
    highScoreEl.textContent = highScore;
    localStorage.setItem('snakeHighScore', highScore);
  }
}

function draw() {
  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  ctx.strokeStyle = 'rgba(0, 230, 118, 0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= GRID; i++) {
    ctx.beginPath();
    ctx.moveTo(i * SIZE, 0);
    ctx.lineTo(i * SIZE, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * SIZE);
    ctx.lineTo(canvas.width, i * SIZE);
    ctx.stroke();
  }
  
  drawFood();
  drawSnake();
}

function gameLoop(timestamp) {
  if (timestamp - lastTime >= speed) {
    update();
    lastTime = timestamp;
  }
  draw();
  requestAnimationFrame(gameLoop);
}

function startGame() {
  snake = [{x: 15, y: 15}, {x: 14, y: 15}, {x: 13, y: 15}];
  direction = {x: 1, y: 0};
  nextDirection = {x: 1, y: 0};
  score = 0;
  level = 1;
  speed = 150;
  specialFood = null;
  spawnFood();
  gameRunning = true;
  paused = false;
  overlay.classList.add('hidden');
  updateUI();
}

function gameOver() {
  gameRunning = false;
  document.getElementById('overlayTitle').textContent = '游戏结束';
  document.getElementById('overlaySub').textContent = `得分: ${score} | 按 空格键 或 点击 重新开始`;
  overlay.classList.remove('hidden');
}

document.addEventListener('keydown', e => {
  if (e.code === 'Space') {
    e.preventDefault();
    if (!gameRunning) startGame();
    else paused = !paused;
  }
  
  if (!gameRunning || paused) return;
  
  const key = e.key.toLowerCase();
  if ((key === 'arrowup' || key === 'w') && direction.y === 0) nextDirection = {x: 0, y: -1};
  if ((key === 'arrowdown' || key === 's') && direction.y === 0) nextDirection = {x: 0, y: 1};
  if ((key === 'arrowleft' || key === 'a') && direction.x === 0) nextDirection = {x: -1, y: 0};
  if ((key === 'arrowright' || key === 'd') && direction.x === 0) nextDirection = {x: 1, y: 0};
});

overlay.addEventListener('click', () => {
  if (!gameRunning) startGame();
});

requestAnimationFrame(gameLoop);
