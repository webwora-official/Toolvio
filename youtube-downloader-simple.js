document.getElementById('convert-btn').onclick = function() {
    const url = document.getElementById('youtube-url').value;
    if (!url) return alert('Enter URL');
    
    document.querySelector('.simple-info').style.display = 'none';
    const frame = document.getElementById('download-frame');
    frame.style.display = 'block';
    frame.src = 'https://y2meta.tube/en2/';
};

document.getElementById('youtube-url').onkeypress = function(e) {
    if (e.key === 'Enter') document.getElementById('convert-btn').click();
};