const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');

let gameState = 'waiting';
let score = 0;
let highScore = localStorage.getItem('flappyHighScore') || 0;
let animationId;

const bird = {
    x: 50,
    y: canvas.height / 2,
    width: 30,
    height: 30,
    velocity: 0,
    gravity: 0.3,
    jumpPower: -7
};

let pipes = [];
const pipeWidth = 60;
const pipeGap = 150;
const pipeSpeed = 2;

highScoreElement.textContent = highScore;

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', restartGame);
canvas.addEventListener('click', flap);
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    flap();
});
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        flap();
    }
});

function startGame() {
    gameState = 'playing';
    startBtn.style.display = 'none';
    document.querySelector('.game-overlay').classList.remove('show');
    resetGame();
    gameLoop();
}

function restartGame() {
    gameState = 'playing';
    document.querySelector('.game-overlay').classList.remove('show');
    resetGame();
    gameLoop();
}

function resetGame() {
    bird.y = canvas.height / 2;
    bird.velocity = 0;
    pipes = [];
    score = 0;
    scoreElement.textContent = score;
    
    for (let i = 0; i < 3; i++) {
        pipes.push(createPipe(canvas.width + i * 200));
    }
}

function createPipe(x) {
    const minHeight = 50;
    const maxHeight = canvas.height - pipeGap - minHeight;
    const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;
    
    return {
        x: x,
        topHeight: topHeight,
        bottomY: topHeight + pipeGap,
        bottomHeight: canvas.height - (topHeight + pipeGap),
        passed: false
    };
}

function flap() {
    if (gameState === 'playing') {
        bird.velocity = bird.jumpPower;
    }
}

function updateBird() {
    bird.velocity += bird.gravity;
    bird.y += bird.velocity;
    
    if (bird.y < 0 || bird.y + bird.height > canvas.height) {
        gameOver();
    }
}

function updatePipes() {
    for (let i = pipes.length - 1; i >= 0; i--) {
        const pipe = pipes[i];
        pipe.x -= pipeSpeed;
        
        if (bird.x < pipe.x + pipeWidth &&
            bird.x + bird.width > pipe.x &&
            (bird.y < pipe.topHeight || bird.y + bird.height > pipe.bottomY)) {
            gameOver();
            return;
        }
        
        if (!pipe.passed && bird.x > pipe.x + pipeWidth) {
            pipe.passed = true;
            score++;
            scoreElement.textContent = score;
        }
        
        if (pipe.x + pipeWidth < 0) {
            pipes.splice(i, 1);
        }
    }
    
    if (pipes.length > 0 && pipes[pipes.length - 1].x < canvas.width - 200) {
        pipes.push(createPipe(canvas.width));
    }
}

function drawBird() {
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(bird.x, bird.y, bird.width, bird.height);
    
    ctx.fillStyle = '#000';
    ctx.fillRect(bird.x + 20, bird.y + 8, 4, 4);
    
    ctx.fillStyle = '#FF6B35';
    ctx.fillRect(bird.x + 25, bird.y + 15, 8, 4);
}

function drawPipes() {
    ctx.fillStyle = '#4CAF50';
    
    pipes.forEach(pipe => {
        ctx.fillRect(pipe.x, 0, pipeWidth, pipe.topHeight);
        ctx.fillRect(pipe.x, pipe.bottomY, pipeWidth, pipe.bottomHeight);
        
        ctx.fillStyle = '#45a049';
        ctx.fillRect(pipe.x - 5, pipe.topHeight - 20, pipeWidth + 10, 20);
        ctx.fillRect(pipe.x - 5, pipe.bottomY, pipeWidth + 10, 20);
        ctx.fillStyle = '#4CAF50';
    });
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#98FB98');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(100, 100, 30, 0, Math.PI * 2);
    ctx.arc(130, 100, 40, 0, Math.PI * 2);
    ctx.arc(160, 100, 30, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(300, 150, 25, 0, Math.PI * 2);
    ctx.arc(320, 150, 35, 0, Math.PI * 2);
    ctx.arc(345, 150, 25, 0, Math.PI * 2);
    ctx.fill();
}

function gameOver() {
    gameState = 'gameOver';
    
    if (score > highScore) {
        highScore = score;
        highScoreElement.textContent = highScore;
        localStorage.setItem('flappyHighScore', highScore);
    }
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#fff';
    ctx.font = '48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over!', canvas.width / 2, canvas.height / 2 - 50);
    
    ctx.font = '24px Arial';
    ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2);
    ctx.fillText(`Best: ${highScore}`, canvas.width / 2, canvas.height / 2 + 30);
    
    document.querySelector('.game-overlay').classList.add('show');
    
    cancelAnimationFrame(animationId);
}

function gameLoop() {
    if (gameState !== 'playing') return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawBackground();
    drawPipes();
    drawBird();
    
    updateBird();
    updatePipes();
    
    animationId = requestAnimationFrame(gameLoop);
}

drawBackground();
drawBird();