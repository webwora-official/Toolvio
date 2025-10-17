
function isValidYouTubeURL(url) {
    const patterns = [
        /^https?:\/\/(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com)/
    ];
    return patterns.some(pattern => pattern.test(url));
}

function extractVideoId(url) {
    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([^&\n?#]+)/
    ];
    
    for (let pattern of patterns) {
        const match = url.match(pattern);
        if (match) return match[1];
    }
    return null;
}


async function fetchVideoInfo(videoId) {
    try {
   
        const response = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`);
        if (response.ok) {
            const data = await response.json();
            return {
                title: data.title || "YouTube Video",
                author: data.author_name || "Unknown Channel",
                thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
                duration: "--:--",
                views: "--"
            };
        }
    } catch (error) {
        console.log('oEmbed failed');
    }
    
    return {
        title: "YouTube Video",
        author: "Unknown Channel",
        thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        duration: "--:--",
        views: "--"
    };
}


function formatDuration(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

function formatViews(views) {
    if (views >= 1000000) {
        return `${(views / 1000000).toFixed(1)}M`;
    } else if (views >= 1000) {
        return `${(views / 1000).toFixed(1)}K`;
    }
    return views.toString();
}

async function extractDownloadUrls(videoId) {

    return generateWorkingFormats(videoId);
}



function parseFormats(formats) {
    const videoFormats = [];
    const audioFormats = [];
    
    formats.forEach(format => {
        if (format.mimeType && format.url) {
            const isVideo = format.mimeType.includes('video');
            const isAudio = format.mimeType.includes('audio');
            
            if (isVideo && format.height) {
                videoFormats.push({
                    quality: `${format.height}p`,
                    format: 'MP4',
                    size: estimateSize(format.contentLength),
                    type: 'video',
                    downloadUrl: format.url,
                    itag: format.itag
                });
            } else if (isAudio && format.audioBitrate) {
                audioFormats.push({
                    quality: `${format.audioBitrate}kbps`,
                    format: 'MP3',
                    size: estimateSize(format.contentLength),
                    type: 'audio',
                    downloadUrl: format.url,
                    itag: format.itag
                });
            }
        }
    });
    

    videoFormats.sort((a, b) => parseInt(b.quality) - parseInt(a.quality));
    audioFormats.sort((a, b) => parseInt(b.quality) - parseInt(a.quality));
    
    return { videoFormats, audioFormats };
}


function generateWorkingFormats(videoId) {
    const videoFormats = [
        {
            quality: '1080p',
            format: 'MP4',
            size: '~50-100MB',
            type: 'video'
        },
        {
            quality: '720p',
            format: 'MP4',
            size: '~30-60MB',
            type: 'video'
        },
        {
            quality: '480p',
            format: 'MP4',
            size: '~15-30MB',
            type: 'video'
        }
    ];
    
    const audioFormats = [
        {
            quality: 'High',
            format: 'MP3',
            size: '~8-12MB',
            type: 'audio'
        },
        {
            quality: 'Medium',
            format: 'MP3',
            size: '~3-6MB',
            type: 'audio'
        }
    ];
    
    return { videoFormats, audioFormats };
}


function estimateSize(contentLength) {
    if (!contentLength) return '~Unknown';
    
    const bytes = parseInt(contentLength);
    const mb = bytes / (1024 * 1024);
    
    if (mb >= 1000) {
        return `~${(mb / 1024).toFixed(1)}GB`;
    } else if (mb >= 1) {
        return `~${mb.toFixed(0)}MB`;
    } else {
        return `~${(mb * 1024).toFixed(0)}KB`;
    }
}


function renderFormats(formats, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    if (formats.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #98A1BC; padding: 2rem;">No formats available</p>';
        return;
    }
    
    formats.forEach((format, index) => {
        const formatItem = document.createElement('div');
        formatItem.className = 'format-item';
        
        formatItem.innerHTML = `
            <div class="format-info">
                <div class="format-details">
                    <span class="format-quality">${format.quality}</span>
                    <span class="format-type">${format.format}</span>
                </div>
                <span class="format-size">${format.size}</span>
            </div>
            <button class="download-btn" onclick="handleDownload(${index}, '${containerId}')">
                <i class="fas fa-download"></i> Download
            </button>
        `;
        container.appendChild(formatItem);
    });
}


function handleDownload(formatIndex, containerId) {
    if (!window.currentVideo) {
        showMessage('Please process a video first', 'error');
        return;
    }
    
    const isVideo = containerId === 'video-formats';
    const formats = isVideo ? window.currentVideo.formats.videoFormats : window.currentVideo.formats.audioFormats;
    const format = formats[formatIndex];
    
    if (!format) {
        showMessage('Format not found', 'error');
        return;
    }
    
    downloadWithAPI(window.currentVideo.id, format);
}


function downloadWithAPI(videoId, format) {
    const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
    
  
    const saveFromUrl = `https://savefrom.net/#url=${encodeURIComponent(videoUrl)}&utm_source=userjs`;
    
    
    const y2mateUrl = `https://www.y2mate.com/youtube/${videoId}`;
  
    const buddyUrl = `https://9xbuddy.org/process?url=${encodeURIComponent(videoUrl)}`;
   
    let downloadUrl;
    
    if (format.type === 'audio') {
        downloadUrl = `https://ytmp3.cc/en13/?url=${encodeURIComponent(videoUrl)}`;
    } else {
        downloadUrl = saveFromUrl;
    }
    
    
    window.open(downloadUrl, '_blank');
    showMessage('Download page opened! Click download on the new page.', 'success');
}


async function downloadFormat(downloadUrl, format, quality, title) {
    try {
        showMessage('Starting download...', 'info');
        
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = `${title}_${quality}.${format.toLowerCase()}`;
        link.target = '_blank';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showMessage('Download started!', 'success');
        
    } catch (error) {
        console.error('Download error:', error);
        window.open(downloadUrl, '_blank');
        showMessage('Download page opened in new tab', 'info');
    }
}


function showMessage(message, type = 'info') {

    const existingMsg = document.querySelector('.message');
    if (existingMsg) existingMsg.remove();
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;
    messageDiv.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.querySelector('.tool-content').insertBefore(messageDiv, document.querySelector('.input-section').nextSibling);
    
    
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 5000);
}


function switchTab(tabName) {
   
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });
    

    document.querySelectorAll('.format-list').forEach(list => {
        list.classList.remove('active');
    });
    
    const targetList = tabName === 'video' ? 'video-formats' : 'audio-formats';
    document.getElementById(targetList).classList.add('active');
}


async function processVideo(url) {
    const videoId = extractVideoId(url);
    if (!videoId) {
        throw new Error('Invalid YouTube URL');
    }
    
   
    document.getElementById('loading').classList.remove('hidden');
    document.getElementById('video-result').classList.add('hidden');
    
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    try {
       
        const videoInfo = await fetchVideoInfo(videoId);
        const formats = generateWorkingFormats(videoId);
        
     
        window.currentVideo = {
            id: videoId,
            title: videoInfo.title,
            formats: formats
        };
        
        
        document.getElementById('video-thumb').src = videoInfo.thumbnail;
        document.getElementById('video-title').textContent = videoInfo.title;
        document.getElementById('video-duration').textContent = `Duration: ${videoInfo.duration}`;
        document.getElementById('video-views').textContent = `Views: ${videoInfo.views}`;
        
     
        renderFormats(formats.videoFormats, 'video-formats');
        renderFormats(formats.audioFormats, 'audio-formats');
        
  
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('video-result').classList.remove('hidden');
        
  
        document.getElementById('video-result').scrollIntoView({ behavior: 'smooth' });
        
    } catch (error) {
        document.getElementById('loading').classList.add('hidden');
        throw error;
    }
}


document.addEventListener('DOMContentLoaded', () => {
   
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            switchTab(btn.dataset.tab);
        });
    });
    
    
    const thumbnail = document.getElementById('video-thumb');
    if (thumbnail) {
        thumbnail.addEventListener('error', function() {
            this.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjExMiIgdmlld0JveD0iMCAwIDIwMCAxMTIiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMTEyIiBmaWxsPSIjRjRFQkQzIi8+CjxwYXRoIGQ9Ik04MCA0NEw4MCA2OEwxMDQgNTZMODAgNDRaIiBmaWxsPSIjNTU1ODc5Ii8+Cjx0ZXh0IHg9IjEwMCIgeT0iODAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iIzU1NTg3OSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+Tm8gVGh1bWJuYWlsPC90ZXh0Pgo8L3N2Zz4K';
        });
    }
});


const urlInput = document.getElementById('youtube-url');
const convertBtn = document.getElementById('convert-btn');


convertBtn.addEventListener('click', async () => {
    const url = urlInput.value.trim();
    
    if (!url) {
        showMessage('Please enter a YouTube URL', 'error');
        return;
    }
    
    if (!isValidYouTubeURL(url)) {
        showMessage('Please enter a valid YouTube URL', 'error');
        return;
    }
    
    
    convertBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    convertBtn.disabled = true;
    
    try {
        await processVideo(url);
        
       
        convertBtn.innerHTML = '<i class="fas fa-check"></i> Processed';
        setTimeout(() => {
            convertBtn.innerHTML = '<i class="fas fa-play"></i> Start';
        }, 2000);
        showMessage('Video processed successfully!', 'success');
    } catch (error) {
        showMessage('Error processing video: ' + error.message, 'error');
        console.error('Process error:', error);
    } finally {
        convertBtn.innerHTML = '<i class="fas fa-play"></i> Start';
        convertBtn.disabled = false;
    }
});


urlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        convertBtn.click();
    }
});


urlInput.addEventListener('input', () => {
    if (urlInput.value.trim() === '') {
        document.getElementById('video-result').classList.add('hidden');
        document.getElementById('loading').classList.add('hidden');
    }
});