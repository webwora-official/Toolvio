let isListening = false;
let recognition;
let finalTranscript = '';

const recordBtn = document.getElementById('recordBtn');
const recordingStatus = document.getElementById('recordingStatus');
const transcriptionText = document.getElementById('transcriptionText');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const clearBtn = document.getElementById('clearBtn');


if ('webkitSpeechRecognition' in window) {
    recognition = new webkitSpeechRecognition();
} else if ('SpeechRecognition' in window) {
    recognition = new SpeechRecognition();
} else {
    updateStatus('Speech recognition not supported', 'error');
    recordBtn.disabled = true;
}

if (recognition) {
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;
    
    recognition.onstart = () => {
        isListening = true;
        recordBtn.innerHTML = '<i class="fas fa-stop"></i><span>Stop Listening</span>';
        recordBtn.classList.add('recording');
        updateStatus('Listening...', 'recording');
    };
    
    recognition.onresult = (event) => {
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript + ' ';
            } else {
                interimTranscript = transcript;
            }
        }
        
        transcriptionText.value = finalTranscript + interimTranscript;
        enableActionButtons();
    };
    
    recognition.onend = () => {
        if (isListening) {
     
            try {
                recognition.start();
            } catch (e) {
              
                setTimeout(() => {
                    if (isListening) {
                        try {
                            recognition.start();
                        } catch (err) {
                            console.error('Failed to restart recognition:', err);
                        }
                    }
                }, 10);
            }
        } else {
            recordBtn.innerHTML = '<i class="fas fa-microphone"></i><span>Start Listening</span>';
            recordBtn.classList.remove('recording');
            updateStatus('Stopped listening', 'completed');
        }
    };
    
    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
       
        if (event.error === 'no-speech' || event.error === 'audio-capture' || event.error === 'network') {
          
            return;
        }
        
        if (event.error === 'aborted' && isListening) {
         
            setTimeout(() => {
                if (isListening) {
                    try {
                        recognition.start();
                    } catch (err) {
                        console.error('Failed to restart after abort:', err);
                    }
                }
            }, 10);
        } else if (event.error !== 'aborted') {
            updateStatus('Error: ' + event.error, 'error');
            isListening = false;
            recordBtn.innerHTML = '<i class="fas fa-microphone"></i><span>Start Listening</span>';
            recordBtn.classList.remove('recording');
        }
    };
}


recordBtn.addEventListener('click', toggleListening);

function toggleListening() {
    if (!recognition) {
        updateStatus('Speech recognition not supported', 'error');
        return;
    }
    
    if (!isListening) {
        recognition.start();
    } else {
        recognition.stop();
    }
}

copyBtn.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(transcriptionText.value);
        showNotification('Text copied to clipboard!');
    } catch (error) {
        console.error('Copy failed:', error);
        showNotification('Copy failed', 'error');
    }
});


downloadBtn.addEventListener('click', () => {
    const text = transcriptionText.value;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcription-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('Transcription downloaded!');
});


clearBtn.addEventListener('click', () => {
    transcriptionText.value = '';
    finalTranscript = '';
    disableActionButtons();
    updateStatus('Ready to listen', 'ready');
});

function updateStatus(message, type) {
    const statusSpan = recordingStatus.querySelector('span');
    const indicator = recordingStatus.querySelector('.status-indicator');
    
    statusSpan.textContent = message;
    indicator.className = `status-indicator ${type}`;
}

function enableActionButtons() {
    copyBtn.disabled = false;
    downloadBtn.disabled = false;
}

function disableActionButtons() {
    copyBtn.disabled = true;
    downloadBtn.disabled = true;
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}