let pdfDoc = null;
let convertedImages = [];
let selectedPages = new Set();

const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const pdfPreview = document.getElementById('pdfPreview');
const pagesGrid = document.getElementById('pagesGrid');
const formatSelect = document.getElementById('formatSelect');
const convertBtn = document.getElementById('convertBtn');
const resultSection = document.getElementById('resultSection');
const resultsGrid = document.getElementById('resultsGrid');


pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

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
    handleFile(e.dataTransfer.files[0]);
});

fileInput.addEventListener('change', (e) => {
    handleFile(e.target.files[0]);
});

async function handleFile(file) {
    if (!file || file.type !== 'application/pdf') {
        alert('Please select a PDF file.');
        return;
    }

    try {
        const arrayBuffer = await file.arrayBuffer();
        pdfDoc = await pdfjsLib.getDocument(arrayBuffer).promise;
        
        await displayPages();
        pdfPreview.style.display = 'block';
        
    } catch (error) {
        console.error('Error loading PDF:', error);
        alert('Error loading PDF file. Please try again.');
    }
}

async function displayPages() {
    pagesGrid.innerHTML = '';
    const pageCount = pdfDoc.numPages;
    
    for (let i = 1; i <= pageCount; i++) {
        const pageItem = document.createElement('div');
        pageItem.className = 'page-item';
        
        pageItem.innerHTML = `
            <div class="page-preview">
                <div class="page-number">Page ${i}</div>
                <div class="page-canvas">
                    <canvas id="preview-${i}"></canvas>
                </div>
            </div>
            <div class="page-controls">
                <label class="page-checkbox">
                    <input type="checkbox" id="page-${i}" onchange="togglePageSelection(${i})">
                    <span class="checkmark"></span>
                    Select
                </label>
            </div>
        `;
        
        pagesGrid.appendChild(pageItem);
        await renderPagePreview(i, `preview-${i}`);
    }
}

async function renderPagePreview(pageNum, canvasId) {
    try {
        const page = await pdfDoc.getPage(pageNum);
        const canvas = document.getElementById(canvasId);
        const ctx = canvas.getContext('2d');
        
        const viewport = page.getViewport({ scale: 0.3 });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        
        await page.render({
            canvasContext: ctx,
            viewport: viewport
        }).promise;
        
    } catch (error) {
        console.error(`Error rendering page ${pageNum}:`, error);
    }
}

convertBtn.addEventListener('click', async () => {
    if (!pdfDoc) {
        alert('Please select a PDF file first.');
        return;
    }
    
    if (selectedPages.size === 0) {
        alert('Please select at least one page to convert.');
        return;
    }

    convertBtn.disabled = true;
    convertBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Converting...';

    try {
        convertedImages = [];
        resultsGrid.innerHTML = '';
        
        const format = formatSelect.value;
        const sortedPages = Array.from(selectedPages).sort((a, b) => a - b);
        
        for (const pageNum of sortedPages) {
            const page = await pdfDoc.getPage(pageNum);
            const viewport = page.getViewport({ scale: 2 });
            
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            
            await page.render({
                canvasContext: ctx,
                viewport: viewport
            }).promise;
            
            const imageData = canvas.toDataURL(`image/${format}`);
            const filename = `page-${pageNum}.${format}`;
            
            convertedImages.push({
                data: imageData,
                filename: filename,
                pageNumber: pageNum
            });
            
            createImageResult(imageData, filename, pageNum);
        }
        
        resultSection.style.display = 'block';
        convertBtn.innerHTML = '<i class="fas fa-image"></i> Convert Selected Pages';
        convertBtn.disabled = false;
        
    } catch (error) {
        console.error('Error converting PDF:', error);
        alert('Error converting PDF. Please try again.');
        convertBtn.innerHTML = '<i class="fas fa-image"></i> Convert Selected Pages';
        convertBtn.disabled = false;
    }
});

function createImageResult(imageData, filename, pageNumber) {
    const resultItem = document.createElement('div');
    resultItem.className = 'image-result-item';
    
    resultItem.innerHTML = `
        <div class="result-preview">
            <img src="${imageData}" alt="Page ${pageNumber}">
        </div>
        <div class="result-info">
            <span class="result-name">${filename}</span>
            <span class="result-page">Page ${pageNumber}</span>
        </div>
        <button class="download-image-btn" onclick="downloadImage('${imageData}', '${filename}')">
            <i class="fas fa-download"></i>
            Download
        </button>
    `;
    
    resultsGrid.appendChild(resultItem);
}

function togglePageSelection(pageNum) {
    if (selectedPages.has(pageNum)) {
        selectedPages.delete(pageNum);
    } else {
        selectedPages.add(pageNum);
    }
    updateConvertButton();
}

function updateConvertButton() {
    if (selectedPages.size > 0) {
        convertBtn.disabled = false;
        convertBtn.innerHTML = `<i class="fas fa-image"></i> Convert ${selectedPages.size} Page${selectedPages.size > 1 ? 's' : ''}`;
    } else {
        convertBtn.disabled = true;
        convertBtn.innerHTML = '<i class="fas fa-image"></i> Convert Selected Pages';
    }
}

function selectAllPages() {
    const pageCount = pdfDoc.numPages;
    selectedPages.clear();
    for (let i = 1; i <= pageCount; i++) {
        selectedPages.add(i);
        document.getElementById(`page-${i}`).checked = true;
    }
    updateConvertButton();
}

function selectNonePages() {
    selectedPages.clear();
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = false);
    updateConvertButton();
}

function selectOddPages() {
    const pageCount = pdfDoc.numPages;
    selectedPages.clear();
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = false);
    
    for (let i = 1; i <= pageCount; i += 2) {
        selectedPages.add(i);
        document.getElementById(`page-${i}`).checked = true;
    }
    updateConvertButton();
}

function selectEvenPages() {
    const pageCount = pdfDoc.numPages;
    selectedPages.clear();
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = false);
    
    for (let i = 2; i <= pageCount; i += 2) {
        selectedPages.add(i);
        document.getElementById(`page-${i}`).checked = true;
    }
    updateConvertButton();
}

function downloadImage(imageData, filename) {
    const a = document.createElement('a');
    a.href = imageData;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}