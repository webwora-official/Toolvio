const uploadArea = document.getElementById('uploadArea');
const imageInput = document.getElementById('imageInput');
const previewSection = document.getElementById('previewSection');
const originalImage = document.getElementById('originalImage');
const resultCanvas = document.getElementById('resultCanvas');
const processBtn = document.getElementById('processBtn');
const resetBtn = document.getElementById('resetBtn');
const downloadBtn = document.getElementById('downloadBtn');
const loading = document.getElementById('loading');
const bgType = document.getElementById('bgType');
const sensitivity = document.getElementById('sensitivity');
const sensitivityValue = document.getElementById('sensitivityValue');
const smoothing = document.getElementById('smoothing');

let originalImageData = null;

uploadArea.addEventListener('click', () => imageInput.click());
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});
uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragover'));
uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const files = e.dataTransfer.files;
    if (files.length > 0) handleFile(files[0]);
});

imageInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) handleFile(e.target.files[0]);
});

sensitivity.addEventListener('input', (e) => {
    sensitivityValue.textContent = e.target.value;
});

function handleFile(file) {
    if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        originalImage.src = e.target.result;
        originalImage.onload = () => {
            previewSection.style.display = 'block';
            downloadBtn.style.display = 'none';
            setupCanvas();
        };
    };
    reader.readAsDataURL(file);
}

function setupCanvas() {
    const canvas = resultCanvas;
    const ctx = canvas.getContext('2d');
    
    canvas.width = originalImage.naturalWidth;
    canvas.height = originalImage.naturalHeight;
    
   
    ctx.drawImage(originalImage, 0, 0);
    originalImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
}

processBtn.addEventListener('click', () => {
    if (!originalImageData) return;
    
    loading.style.display = 'block';
    processBtn.disabled = true;
    
    setTimeout(() => {
        removeBackground();
        loading.style.display = 'none';
        processBtn.disabled = false;
        downloadBtn.style.display = 'inline-block';
    }, 1500);
});

function removeBackground() {
    const canvas = resultCanvas;
    const ctx = canvas.getContext('2d');
    
    
    const imageData = new ImageData(
        new Uint8ClampedArray(originalImageData.data),
        originalImageData.width,
        originalImageData.height
    );
    
    const data = imageData.data;
    const bgTypeValue = bgType.value;
    const sensitivityValue = parseInt(sensitivity.value);
    const applySmoothing = smoothing.checked;
    
  
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        let shouldRemove = false;
        
        switch (bgTypeValue) {
            case 'white':
                shouldRemove = isWhiteBackground(r, g, b, sensitivityValue);
                break;
            case 'light':
                shouldRemove = isLightBackground(r, g, b, sensitivityValue);
                break;
            case 'green':
                shouldRemove = isGreenScreen(r, g, b, sensitivityValue);
                break;
            default: 
                shouldRemove = isAutoBackground(r, g, b, sensitivityValue);
        }
        
        if (shouldRemove) {
            data[i + 3] = 0; 
        }
    }
    
    
    if (applySmoothing) {
        applyEdgeSmoothing(imageData);
    }
    
    ctx.putImageData(imageData, 0, 0);
}

function isWhiteBackground(r, g, b, sensitivity) {
    const threshold = 255 - (sensitivity * 2);
    return r > threshold && g > threshold && b > threshold;
}

function isLightBackground(r, g, b, sensitivity) {
    const threshold = 255 - (sensitivity * 1.5);
    const avg = (r + g + b) / 3;
    return avg > threshold;
}

function isGreenScreen(r, g, b, sensitivity) {
    const threshold = sensitivity * 2;
    return g > (r + threshold) && g > (b + threshold) && g > 100;
}

function isAutoBackground(r, g, b, sensitivity) {
   
    return isWhiteBackground(r, g, b, sensitivity) || 
           isLightBackground(r, g, b, sensitivity * 0.8);
}

function applyEdgeSmoothing(imageData) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    
  
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const idx = (y * width + x) * 4;
            const alpha = data[idx + 3];
            
            if (alpha > 0 && alpha < 255) {
                
                const neighbors = [
                    data[((y-1) * width + x) * 4 + 3],
                    data[((y+1) * width + x) * 4 + 3],
                    data[(y * width + (x-1)) * 4 + 3],
                    data[(y * width + (x+1)) * 4 + 3]
                ];
                
                const avgAlpha = neighbors.reduce((sum, a) => sum + a, alpha) / 5;
                data[idx + 3] = Math.round(avgAlpha);
            }
        }
    }
}

resetBtn.addEventListener('click', () => {
    if (originalImageData) {
        const ctx = resultCanvas.getContext('2d');
        ctx.putImageData(originalImageData, 0, 0);
        downloadBtn.style.display = 'none';
    }
});

downloadBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'background-removed.png';
    link.href = resultCanvas.toDataURL('image/png');
    link.click();
});