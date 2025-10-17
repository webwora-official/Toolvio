let selectedImages = [];
let pdfBytes = null;

const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const imagesPreview = document.getElementById('imagesPreview');
const imagesGrid = document.getElementById('imagesGrid');
const convertBtn = document.getElementById('convertBtn');
const resultSection = document.getElementById('resultSection');
const downloadBtn = document.getElementById('downloadBtn');
const addNumbering = document.getElementById('addNumbering');
const numberingSettings = document.getElementById('numberingSettings');
const numberPosition = document.getElementById('numberPosition');

addNumbering.addEventListener('change', () => {
    numberingSettings.style.display = addNumbering.checked ? 'block' : 'none';
});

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
        imagesPreview.style.display = 'block';
    }
}

function displayImages() {
    imagesGrid.innerHTML = '';
    
    selectedImages.forEach((file, index) => {
        const imageItem = document.createElement('div');
        imageItem.className = 'image-item';
        
        const img = document.createElement('img');
        img.src = URL.createObjectURL(file);
        img.onload = () => URL.revokeObjectURL(img.src);
        
        imageItem.innerHTML = `
            <div class="image-preview"></div>
            <div class="image-info">
                <span class="image-name">${file.name}</span>
                <span class="image-size">${formatFileSize(file.size)}</span>
            </div>
            <div class="image-controls">
                <button class="move-up" onclick="moveImage(${index}, -1)" ${index === 0 ? 'disabled' : ''}>
                    <i class="fas fa-arrow-up"></i>
                </button>
                <button class="move-down" onclick="moveImage(${index}, 1)" ${index === selectedImages.length - 1 ? 'disabled' : ''}>
                    <i class="fas fa-arrow-down"></i>
                </button>
                <button class="remove-image" onclick="removeImage(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        imageItem.querySelector('.image-preview').appendChild(img);
        imagesGrid.appendChild(imageItem);
    });
}

function moveImage(index, direction) {
    const newIndex = index + direction;
    if (newIndex >= 0 && newIndex < selectedImages.length) {
        [selectedImages[index], selectedImages[newIndex]] = [selectedImages[newIndex], selectedImages[index]];
        displayImages();
    }
}

function removeImage(index) {
    selectedImages.splice(index, 1);
    displayImages();
    
    if (selectedImages.length === 0) {
        imagesPreview.style.display = 'none';
        resultSection.style.display = 'none';
    }
}

convertBtn.addEventListener('click', async () => {
    if (selectedImages.length === 0) {
        alert('Please select at least one image.');
        return;
    }

    convertBtn.disabled = true;
    convertBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Converting...';

    try {
        const pdfDoc = await PDFLib.PDFDocument.create();

        for (let i = 0; i < selectedImages.length; i++) {
            const file = selectedImages[i];
            const arrayBuffer = await file.arrayBuffer();
            let image;
            
            if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
                image = await pdfDoc.embedJpg(arrayBuffer);
            } else if (file.type === 'image/png') {
                image = await pdfDoc.embedPng(arrayBuffer);
            } else {
              
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const img = new Image();
                
                await new Promise((resolve) => {
                    img.onload = resolve;
                    img.src = URL.createObjectURL(file);
                });
                
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);
                
                const pngData = canvas.toDataURL('image/png');
                const pngBytes = Uint8Array.from(atob(pngData.split(',')[1]), c => c.charCodeAt(0));
                image = await pdfDoc.embedPng(pngBytes);
                
                URL.revokeObjectURL(img.src);
            }
            
            const page = pdfDoc.addPage();
            const { width, height } = page.getSize();
            const imageAspectRatio = image.width / image.height;
            const pageAspectRatio = width / height;
            
            let imageWidth, imageHeight;
            if (imageAspectRatio > pageAspectRatio) {
                imageWidth = width;
                imageHeight = width / imageAspectRatio;
            } else {
                imageHeight = height;
                imageWidth = height * imageAspectRatio;
            }
            
            page.drawImage(image, {
                x: (width - imageWidth) / 2,
                y: (height - imageHeight) / 2,
                width: imageWidth,
                height: imageHeight,
            });
            
            
            if (addNumbering.checked) {
                const font = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
                const pageNumber = (i + 1).toString();
                const fontSize = 12;
                const textWidth = font.widthOfTextAtSize(pageNumber, fontSize);
                
                let x, y;
                const margin = 20;
                
                switch (numberPosition.value) {
                    case 'bottom-right':
                        x = width - textWidth - margin;
                        y = margin;
                        break;
                    case 'bottom-center':
                        x = (width - textWidth) / 2;
                        y = margin;
                        break;
                    case 'bottom-left':
                        x = margin;
                        y = margin;
                        break;
                    case 'top-right':
                        x = width - textWidth - margin;
                        y = height - margin - fontSize;
                        break;
                    case 'top-center':
                        x = (width - textWidth) / 2;
                        y = height - margin - fontSize;
                        break;
                    case 'top-left':
                        x = margin;
                        y = height - margin - fontSize;
                        break;
                }
                
                page.drawText(pageNumber, {
                    x: x,
                    y: y,
                    size: fontSize,
                    font: font,
                    color: PDFLib.rgb(0.2, 0.2, 0.2)
                });
            }
        }

        pdfBytes = await pdfDoc.save();
        
        resultSection.style.display = 'block';
        convertBtn.innerHTML = '<i class="fas fa-file-pdf"></i> Convert to PDF';
        convertBtn.disabled = false;
        
    } catch (error) {
        console.error('Error converting images:', error);
        alert('Error converting images. Please try again.');
        convertBtn.innerHTML = '<i class="fas fa-file-pdf"></i> Convert to PDF';
        convertBtn.disabled = false;
    }
});

downloadBtn.addEventListener('click', () => {
    if (pdfBytes) {
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'images-converted.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
});

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}