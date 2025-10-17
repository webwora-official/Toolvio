let selectedImages = [];
let compressedImages = [];

const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const compressionOptions = document.getElementById('compressionOptions');
const imagesPreview = document.getElementById('imagesPreview');
const imagesGrid = document.getElementById('imagesGrid');
const compressionLevel = document.getElementById('compressionLevel');
const outputFormat = document.getElementById('outputFormat');
const maxWidth = document.getElementById('maxWidth');
const maxHeight = document.getElementById('maxHeight');
const compressBtn = document.getElementById('compressBtn');
const resultSection = document.getElementById('resultSection');
const resultsGrid = document.getElementById('resultsGrid');

uploadArea.addEventListener('click', () => fileInput.click());

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    handleFiles(e.dataTransfer.files);
});

fileInput.addEventListener('change', (e) => {
    handleFiles(e.target.files);
});

function handleFiles(files) {
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
        alert('Please select image files only.');
        return;
    }

    selectedImages = [...selectedImages, ...imageFiles];
    displayImages();
    
    if (selectedImages.length > 0) {
        compressionOptions.style.display = 'block';
        imagesPreview.style.display = 'block';
    }
}

function displayImages() {
    imagesGrid.innerHTML = '';
    
    selectedImages.forEach((file, index) => {
        const imageItem = document.createElement('div');
        imageItem.className = 'compress-image-item';
        
        const img = document.createElement('img');
        img.src = URL.createObjectURL(file);
        img.onload = () => URL.revokeObjectURL(img.src);
        
        imageItem.innerHTML = `
            <div class="compress-image-preview"></div>
            <div class="compress-image-info">
                <span class="compress-image-name">${file.name}</span>
                <span class="compress-image-size">${formatFileSize(file.size)}</span>
                <span class="compress-image-dimensions" id="dims-${index}">Loading...</span>
            </div>
            <button class="remove-compress-image" onclick="removeImage(${index})">
                <i class="fas fa-trash"></i>
            </button>
        `;
        
        imageItem.querySelector('.compress-image-preview').appendChild(img);
        imagesGrid.appendChild(imageItem);
        
      
        img.onload = () => {
            document.getElementById(`dims-${index}`).textContent = `${img.naturalWidth} × ${img.naturalHeight}`;
        };
    });
}

function removeImage(index) {
    selectedImages.splice(index, 1);
    displayImages();
    
    if (selectedImages.length === 0) {
        compressionOptions.style.display = 'none';
        imagesPreview.style.display = 'none';
        resultSection.style.display = 'none';
    }
}

compressBtn.addEventListener('click', async () => {
    if (selectedImages.length === 0) {
        alert('Please select at least one image.');
        return;
    }

    compressBtn.disabled = true;
    compressBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Compressing...';

    try {
        compressedImages = [];
        resultsGrid.innerHTML = '';
        
        for (const file of selectedImages) {
            const compressedImage = await compressImage(file);
            compressedImages.push(compressedImage);
            createCompressedResult(compressedImage, file);
        }
        
        resultSection.style.display = 'block';
        compressBtn.innerHTML = '<i class="fas fa-compress"></i> Compress Images';
        compressBtn.disabled = false;
        
    } catch (error) {
        console.error('Error compressing images:', error);
        alert('Error compressing images. Please try again.');
        compressBtn.innerHTML = '<i class="fas fa-compress"></i> Compress Images';
        compressBtn.disabled = false;
    }
});

async function compressImage(file) {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        img.onload = () => {
            let { width, height } = img;
            
            const maxW = parseInt(maxWidth.value) || width;
            const maxH = parseInt(maxHeight.value) || height;
            
            if (width > maxW || height > maxH) {
                const ratio = Math.min(maxW / width, maxH / height);
                width *= ratio;
                height *= ratio;
            }
            
            canvas.width = width;
            canvas.height = height;
            
            ctx.drawImage(img, 0, 0, width, height);
            
           
            let format = outputFormat.value;
            if (format === 'original') {
                format = file.type.includes('png') ? 'png' : 'jpeg';
            }
            
            const quality = parseFloat(compressionLevel.value);
            const mimeType = `image/${format}`;
            
            canvas.toBlob((blob) => {
                const filename = file.name.replace(/\.[^/.]+$/, `.${format === 'jpeg' ? 'jpg' : format}`);
                resolve({
                    blob: blob,
                    filename: filename,
                    originalSize: file.size,
                    compressedSize: blob.size,
                    width: width,
                    height: height,
                    format: format
                });
            }, mimeType, quality);
        };
        
        img.src = URL.createObjectURL(file);
    });
}

function createCompressedResult(compressedImage, originalFile) {
    const resultItem = document.createElement('div');
    resultItem.className = 'compress-result-item';
    
    const compressionRatio = ((originalFile.size - compressedImage.compressedSize) / originalFile.size * 100).toFixed(1);
    
    resultItem.innerHTML = `
        <div class="compress-result-preview">
            <img src="${URL.createObjectURL(compressedImage.blob)}" alt="Compressed">
        </div>
        <div class="compress-result-info">
            <span class="compress-result-name">${compressedImage.filename}</span>
            <div class="compress-stats">
                <span class="compress-stat">Original: ${formatFileSize(compressedImage.originalSize)}</span>
                <span class="compress-stat">Compressed: ${formatFileSize(compressedImage.compressedSize)}</span>
                <span class="compress-stat savings">Saved: ${compressionRatio}%</span>
                <span class="compress-stat">${Math.round(compressedImage.width)} × ${Math.round(compressedImage.height)}</span>
            </div>
        </div>
        <button class="download-compressed-btn" onclick="downloadCompressed(this, '${compressedImage.filename}')">
            <i class="fas fa-download"></i>
            Download
        </button>
    `;
    
    
    resultItem.compressedBlob = compressedImage.blob;
    resultsGrid.appendChild(resultItem);
}

function downloadCompressed(button, filename) {
    const resultItem = button.closest('.compress-result-item');
    const blob = resultItem.compressedBlob;
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}