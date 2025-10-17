let players = [];
let currentRotation = 0;
let isSpinning = false;

const setupPanel = document.getElementById('setupPanel');
const gamePanel = document.getElementById('gamePanel');
const playerCountInput = document.getElementById('playerCount');
const playersInput = document.getElementById('playersInput');
const startGameBtn = document.getElementById('startGameBtn');
const spinBtn = document.getElementById('spinBtn');
const newGameBtn = document.getElementById('newGameBtn');
const bottle = document.getElementById('bottle');
const playersCircle = document.getElementById('playersCircle');
const resultDisplay = document.getElementById('resultDisplay');

playerCountInput.addEventListener('input', updatePlayerInputs);

function updatePlayerInputs() {
    const count = parseInt(playerCountInput.value);
    playersInput.innerHTML = '';
    
    for (let i = 1; i <= count; i++) {
        const inputGroup = document.createElement('div');
        inputGroup.className = 'input-group';
        inputGroup.innerHTML = `
            <label for="player${i}">Player ${i}:</label>
            <input type="text" id="player${i}" placeholder="Enter name">
        `;
        playersInput.appendChild(inputGroup);
    }
}

startGameBtn.addEventListener('click', startGame);

function startGame() {
    const count = parseInt(playerCountInput.value);
    players = [];
    
    for (let i = 1; i <= count; i++) {
        const name = document.getElementById(`player${i}`).value.trim();
        if (name) {
            players.push(name);
        } else {
            players.push(`Player ${i}`);
        }
    }
    
    if (players.length < 2) {
        alert('Please enter at least 2 players!');
        return;
    }
    
    setupPanel.style.display = 'none';
    gamePanel.style.display = 'block';
    setupPlayersCircle();
}

function setupPlayersCircle() {
    playersCircle.innerHTML = '';
    const angleStep = 360 / players.length;
    
    players.forEach((player, index) => {
        const playerElement = document.createElement('div');
        playerElement.className = 'player-name';
        playerElement.textContent = player;
        
        const angle = index * angleStep;
        const radius = 140;
        const x = Math.cos((angle - 90) * Math.PI / 180) * radius;
        const y = Math.sin((angle - 90) * Math.PI / 180) * radius;
        
        playerElement.style.left = '50%';
        playerElement.style.top = '50%';
        playerElement.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
        playerElement.dataset.angle = angle;
        
        playersCircle.appendChild(playerElement);
    });
}

spinBtn.addEventListener('click', spinBottle);

function spinBottle() {
    if (isSpinning) return;
    
    isSpinning = true;
    spinBtn.disabled = true;
    resultDisplay.textContent = '';
    
    const spins = Math.random() * 3 + 5;
    const angleStep = 360 / players.length;
    const randomPlayerIndex = Math.floor(Math.random() * players.length);
    const targetAngle = randomPlayerIndex * angleStep + (Math.random() - 0.5) * angleStep * 0.8;
    const totalRotation = spins * 360 + targetAngle;
    
    currentRotation += totalRotation;
    
    bottle.style.transition = 'transform 5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    bottle.style.transform = `rotate(${currentRotation}deg)`;
    
    setTimeout(() => {
        const normalizedAngle = (currentRotation % 360 + 360) % 360;
        const selectedPlayer = getSelectedPlayer(normalizedAngle);
        
        resultDisplay.innerHTML = `
            <div class="winner-announcement">
                <i class="fas fa-trophy"></i>
                <span>Selected: <strong>${selectedPlayer}</strong></span>
            </div>
        `;
        
        isSpinning = false;
        spinBtn.disabled = false;
    }, 5000);
}

function getSelectedPlayer(angle) {
    const angleStep = 360 / players.length;
    const playerIndex = Math.floor(angle / angleStep);
    return players[playerIndex % players.length];
}

newGameBtn.addEventListener('click', () => {
    setupPanel.style.display = 'block';
    gamePanel.style.display = 'none';
    resultDisplay.textContent = '';
    currentRotation = 0;
    bottle.style.transform = 'rotate(0deg)';
    bottle.style.transition = 'none';
});

updatePlayerInputs();