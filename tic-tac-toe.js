let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = true;
let scores = { X: 0, O: 0, draw: 0 };

const cells = document.querySelectorAll('.cell');
const currentPlayerElement = document.getElementById('currentPlayer');
const gameStatus = document.getElementById('gameStatus');
const resetBtn = document.getElementById('resetBtn');
const clearScoreBtn = document.getElementById('clearScoreBtn');
const scoreX = document.getElementById('scoreX');
const scoreO = document.getElementById('scoreO');
const scoreDraw = document.getElementById('scoreDraw');

const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', resetGame);
clearScoreBtn.addEventListener('click', clearScore);

function handleCellClick(e) {
    const index = e.target.dataset.index;
    
    if (board[index] !== '' || !gameActive) return;
    
    board[index] = currentPlayer;
    e.target.textContent = currentPlayer;
    e.target.classList.add(`player-${currentPlayer.toLowerCase()}`);
    
    if (checkWinner()) {
        gameStatus.innerHTML = `<i class="fas fa-trophy"></i> Player ${currentPlayer} Wins!`;
        gameStatus.className = 'game-status winner';
        scores[currentPlayer]++;
        updateScoreDisplay();
        gameActive = false;
        return;
    }
    
    if (board.every(cell => cell !== '')) {
        gameStatus.innerHTML = `<i class="fas fa-handshake"></i> It's a Draw!`;
        gameStatus.className = 'game-status draw';
        scores.draw++;
        updateScoreDisplay();
        gameActive = false;
        return;
    }
    
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    currentPlayerElement.textContent = currentPlayer;
    currentPlayerElement.className = `player-${currentPlayer.toLowerCase()}`;
}

function checkWinner() {
    return winningConditions.some(condition => {
        const [a, b, c] = condition;
        return board[a] && board[a] === board[b] && board[a] === board[c];
    });
}

function resetGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    gameStatus.textContent = '';
    gameStatus.className = 'game-status';
    currentPlayerElement.textContent = 'X';
    currentPlayerElement.className = 'player-x';
    
    cells.forEach(cell => {
        cell.textContent = '';
        cell.className = 'cell';
    });
}

function clearScore() {
    scores = { X: 0, O: 0, draw: 0 };
    updateScoreDisplay();
}

function updateScoreDisplay() {
    scoreX.textContent = scores.X;
    scoreO.textContent = scores.O;
    scoreDraw.textContent = scores.draw;
}