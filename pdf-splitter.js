let selectedFile = null;
let pdfDoc = null;
let pdfJsDoc = null;
let selectedPages = new Set();


pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const pdfPreview = document.getElementById('pdfPreview');
const pagesGrid = document.getElementById('pagesGrid');
const splitBtn = document.getElementById('splitBtn');
const resultSection = document.getElementById('resultSection');
const resultsGrid = document.getElementById('resultsGrid');


uploadArea.addEventListener('click', () => {
    fileInput.click();
});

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

    selectedFile = file;
    
    try {
        const arrayBuffer = await file.arrayBuffer();
        pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer);
        pdfJsDoc = await pdfjsLib.getDocument(arrayBuffer).promise;
        
        await displayPages();
        pdfPreview.style.display = 'block';
        
    } catch (error) {
        console.error('Error loading PDF:', error);
        alert('Error loading PDF file. Please try again.');
    }
}


async function displayPages() {
    pagesGrid.innerHTML = '';
    const pageCount = pdfDoc.getPageCount();
    
    for (let i = 0; i < pageCount; i++) {
        const pageItem = document.createElement('div');
        pageItem.className = 'page-item';
        
        pageItem.innerHTML = `
            <div class="page-preview">
                <div class="page-number">Page ${i + 1}</div>
                <div class="page-canvas">
                    <canvas id="canvas-${i}"></canvas>
                </div>
            </div>
            <div class="page-controls">
                <label class="page-checkbox">
                    <input type="checkbox" id="page-${i}" onchange="togglePage(${i})">
                    <span class="checkmark"></span>
                    Select
                </label>
            </div>
        `;
        
        pagesGrid.appendChild(pageItem);
        
       
        await renderPagePreview(i + 1, `canvas-${i}`);
    }
}


async function renderPagePreview(pageNum, canvasId) {
    try {
        const page = await pdfJsDoc.getPage(pageNum);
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


function togglePage(pageIndex) {
    if (selectedPages.has(pageIndex)) {
        selectedPages.delete(pageIndex);
    } else {
        selectedPages.add(pageIndex);
    }
    
    updateSplitButton();
}


function updateSplitButton() {
    if (selectedPages.size > 0) {
        splitBtn.disabled = false;
        splitBtn.innerHTML = `<i class="fas fa-cut"></i> Split ${selectedPages.size} Page${selectedPages.size > 1 ? 's' : ''}`;
    } else {
        splitBtn.disabled = true;
        splitBtn.innerHTML = '<i class="fas fa-cut"></i> Split Selected Pages';
    }
}


splitBtn.addEventListener('click', async () => {
    if (selectedPages.size === 0) {
        alert('Please select at least one page to split.');
        return;
    }

    splitBtn.disabled = true;
    splitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Splitting...';

    try {
        resultsGrid.innerHTML = '';
        const sortedPages = Array.from(selectedPages).sort((a, b) => a - b);
        
        for (const pageIndex of sortedPages) {
            const newPdf = await PDFLib.PDFDocument.create();
            const [copiedPage] = await newPdf.copyPages(pdfDoc, [pageIndex]);
            newPdf.addPage(copiedPage);
            
            const pdfBytes = await newPdf.save();
            createDownloadItem(pdfBytes, `page-${pageIndex + 1}.pdf`, pageIndex + 1);
        }
        
        resultSection.style.display = 'block';
        splitBtn.innerHTML = '<i class="fas fa-cut"></i> Split Selected Pages';
        splitBtn.disabled = false;
        
    } catch (error) {
        console.error('Error splitting PDF:', error);
        alert('Error splitting PDF. Please try again.');
        splitBtn.innerHTML = '<i class="fas fa-cut"></i> Split Selected Pages';
        splitBtn.disabled = false;
    }
});


function createDownloadItem(pdfBytes, filename, pageNumber) {
    const resultItem = document.createElement('div');
    resultItem.className = 'result-item';
    resultItem.innerHTML = `
        <div class="result-info">
            <i class="fas fa-file-pdf"></i>
            <div class="result-details">
                <span class="result-name">Page ${pageNumber}</span>
                <span class="result-size">${formatFileSize(pdfBytes.length)}</span>
            </div>
        </div>
        <button class="download-page-btn" onclick="downloadPage(this, '${filename}')">
            <i class="fas fa-download"></i>
            Download
        </button>
    `;
    
  
    resultItem.pdfBytes = pdfBytes;
    resultsGrid.appendChild(resultItem);
}


function downloadPage(button, filename) {
    const resultItem = button.closest('.result-item');
    const pdfBytes = resultItem.pdfBytes;
    
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}


function selectAll() {
    const pageCount = pdfDoc.getPageCount();
    selectedPages.clear();
    for (let i = 0; i < pageCount; i++) {
        selectedPages.add(i);
        document.getElementById(`page-${i}`).checked = true;
    }
    updateSplitButton();
}

function selectNone() {
    selectedPages.clear();
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = false);
    updateSplitButton();
}

function selectOdd() {
    const pageCount = pdfDoc.getPageCount();
    selectedPages.clear();
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = false);
    
    for (let i = 0; i < pageCount; i += 2) {
        selectedPages.add(i);
        document.getElementById(`page-${i}`).checked = true;
    }
    updateSplitButton();
}

function selectEven() {
    const pageCount = pdfDoc.getPageCount();
    selectedPages.clear();
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = false);
    
    for (let i = 1; i < pageCount; i += 2) {
        selectedPages.add(i);
        document.getElementById(`page-${i}`).checked = true;
    }
    updateSplitButton();
}


function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}