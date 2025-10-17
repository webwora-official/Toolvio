const texts = [
    "The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet and is commonly used for typing practice.",
    "Technology has revolutionized the way we communicate and work. From smartphones to artificial intelligence, innovation continues to shape our future.",
    "Learning to type efficiently is an essential skill in today's digital world. Practice makes perfect, and consistency is key to improvement.",
    "The art of programming requires patience, logic, and creativity. Developers solve complex problems by breaking them down into smaller, manageable pieces.",
    "Climate change is one of the most pressing issues of our time. Sustainable practices and renewable energy sources are crucial for our planet's future."
];

let currentText = '';
let startTime = null;
let testActive = false;
let timeLeft = 60;
let timerInterval = null;
let correctChars = 0;
let totalChars = 0;

const textDisplay = document.getElementById('textDisplay');
const typingInput = document.getElementById('typingInput');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const wpmElement = document.getElementById('wpm');
const accuracyElement = document.getElementById('accuracy');
const timerElement = document.getElementById('timer');
const results = document.getElementById('results');
const finalWpm = document.getElementById('finalWpm');
const finalAccuracy = document.getElementById('finalAccuracy');
const finalChars = document.getElementById('finalChars');

startBtn.addEventListener('click', startTest);
resetBtn.addEventListener('click', resetTest);
typingInput.addEventListener('input', handleTyping);

function startTest() {
    testActive = true;
    startTime = Date.now();
    currentText = texts[Math.floor(Math.random() * texts.length)];
    
    textDisplay.innerHTML = highlightText('', currentText);
    typingInput.disabled = false;
    typingInput.focus();
    typingInput.value = '';
    
    startBtn.disabled = true;
    results.style.display = 'none';
    
    timerInterval = setInterval(updateTimer, 1000);
}

function handleTyping() {
    if (!testActive) return;
    
    const typed = typingInput.value;
    totalChars = typed.length;
    correctChars = 0;
    
    for (let i = 0; i < typed.length; i++) {
        if (typed[i] === currentText[i]) {
            correctChars++;
        }
    }
    
    textDisplay.innerHTML = highlightText(typed, currentText);
    updateStats();
    
    if (typed === currentText) {
        endTest();
    }
}

function highlightText(typed, target) {
    let html = '';
    
    for (let i = 0; i < target.length; i++) {
        if (i < typed.length) {
            if (typed[i] === target[i]) {
                html += `<span class="correct">${target[i]}</span>`;
            } else {
                html += `<span class="incorrect">${target[i]}</span>`;
            }
        } else if (i === typed.length) {
            html += `<span class="current">${target[i]}</span>`;
        } else {
            html += target[i];
        }
    }
    
    return html;
}

function updateStats() {
    const timeElapsed = (Date.now() - startTime) / 1000 / 60;
    const wordsTyped = correctChars / 5;
    const wpm = Math.round(wordsTyped / timeElapsed) || 0;
    const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100;
    
    wpmElement.textContent = wpm;
    accuracyElement.textContent = accuracy;
}

function updateTimer() {
    timeLeft--;
    timerElement.textContent = timeLeft;
    
    if (timeLeft <= 0) {
        endTest();
    }
}

function endTest() {
    testActive = false;
    clearInterval(timerInterval);
    typingInput.disabled = true;
    startBtn.disabled = false;
    
    const timeElapsed = (Date.now() - startTime) / 1000 / 60;
    const wordsTyped = correctChars / 5;
    const wpm = Math.round(wordsTyped / timeElapsed) || 0;
    const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100;
    
    finalWpm.textContent = wpm;
    finalAccuracy.textContent = accuracy + '%';
    finalChars.textContent = totalChars;
    
    results.style.display = 'block';
}

function resetTest() {
    testActive = false;
    clearInterval(timerInterval);
    timeLeft = 60;
    correctChars = 0;
    totalChars = 0;
    
    textDisplay.textContent = 'Click "Start Test" to begin typing the text that appears here.';
    typingInput.value = '';
    typingInput.disabled = true;
    startBtn.disabled = false;
    
    wpmElement.textContent = '0';
    accuracyElement.textContent = '100';
    timerElement.textContent = '60';
    results.style.display = 'none';
}