let currentPlatform = 'instagram';

function switchPlatform(platform) {
    currentPlatform = platform;
    

    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-platform="${platform}"]`).classList.add('active');
    

    document.getElementById('instagramPreview').style.display = platform === 'instagram' ? 'block' : 'none';
    document.getElementById('twitterPreview').style.display = platform === 'twitter' ? 'block' : 'none';
    document.getElementById('linkedinPreview').style.display = platform === 'linkedin' ? 'block' : 'none';
    
   
    const mockup = document.getElementById('phoneMockup');
    if (platform === 'twitter') {
        mockup.style.background = '#fff';
        mockup.style.color = '#000';
    } else if (platform === 'linkedin') {
        mockup.style.background = '#f3f2ef';
        mockup.style.color = '#000';
    } else {
        mockup.style.background = 'white';
        mockup.style.color = '#000';
    }
    
    updateCharLimit();
    updatePreview();
}

function updatePreview() {
    const username = document.getElementById('username').value || 'johndoe';
    const location = document.getElementById('location').value || 'New York, NY';
    const caption = document.getElementById('caption').value || 'Living my best life! ✨ #lifestyle #motivation #blessed';
    const likes = document.getElementById('likes').value || '2847';
    const comments = document.getElementById('comments').value || '156';
    const time = document.getElementById('time').value || '2h';
    const verified = document.getElementById('verified').checked;
    
    if (currentPlatform === 'twitter') {
        document.getElementById('twitterDisplayName').textContent = username.charAt(0).toUpperCase() + username.slice(1);
        document.getElementById('twitterHandle').textContent = '@' + username;
        document.getElementById('twitterTime').textContent = time;
        document.getElementById('twitterContent').textContent = caption;
        document.getElementById('twitterReplies').textContent = comments + ' Replies';
        document.getElementById('twitterRetweets').textContent = Math.floor(likes * 0.2) + ' Reposts';
        document.getElementById('twitterLikes').textContent = formatNumber(likes) + ' Likes';
        document.getElementById('twitterViews').textContent = formatNumber(likes * 5) + ' Views';
        document.getElementById('twitterVerified').style.display = verified ? 'inline' : 'none';
        document.querySelector('#twitterPreview .avatar').textContent = username.charAt(0).toUpperCase();
    } else if (currentPlatform === 'linkedin') {
        document.getElementById('linkedinName').textContent = username.charAt(0).toUpperCase() + username.slice(1);
        document.getElementById('linkedinTitle').textContent = 'Marketing Manager at TechCorp';
        document.getElementById('linkedinTime').textContent = time;
        document.getElementById('linkedinContent').textContent = caption;
        document.getElementById('linkedinLikes').textContent = formatNumber(likes) + ' likes';
        document.getElementById('linkedinComments').textContent = comments + ' comments';
        document.getElementById('linkedinReposts').textContent = Math.floor(likes * 0.05) + ' reposts';
        document.getElementById('linkedinVerified').style.display = verified ? 'inline' : 'none';
        document.querySelector('#linkedinPreview .avatar').textContent = username.charAt(0).toUpperCase();
    } else {
        document.getElementById('previewUsername').textContent = username;
        document.getElementById('previewLocation').textContent = location;
        document.getElementById('previewCaption').textContent = caption;
        document.getElementById('previewLikes').textContent = formatNumber(likes);
        document.getElementById('captionUsername').textContent = username;
        document.getElementById('verifiedIcon').style.display = verified ? 'inline' : 'none';
        document.querySelector('#instagramPreview .avatar').textContent = username.charAt(0).toUpperCase();
    }
}

function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function updateCharLimit() {
    const caption = document.getElementById('caption').value;
    const limits = { twitter: 280, instagram: 2200, linkedin: 3000 };
    const limit = limits[currentPlatform];
    document.querySelector('.char-limit').textContent = `${caption.length}/${limit}`;
}

function handleImageUpload(inputId, previewId) {
    const input = document.getElementById(inputId);
    const file = input.files[0];
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            if (inputId === 'postImage') {
                const preview = document.getElementById('imagePreview');
                preview.innerHTML = `<img src="${e.target.result}" alt="Post image">`;
            } else if (inputId === 'profilePic') {
                const avatar = document.querySelector('.avatar');
                avatar.style.backgroundImage = `url(${e.target.result})`;
                avatar.textContent = '';
            }
        };
        reader.readAsDataURL(file);
        input.nextElementSibling.textContent = file.name;
    }
}


document.getElementById('username').addEventListener('input', updatePreview);
document.getElementById('location').addEventListener('input', updatePreview);
document.getElementById('caption').addEventListener('input', () => {
    updatePreview();
    updateCharLimit();
});
document.getElementById('likes').addEventListener('input', updatePreview);
document.getElementById('verified').addEventListener('change', updatePreview);
document.getElementById('darkMode').addEventListener('change', toggleTheme);

document.getElementById('profilePic').addEventListener('change', () => {
    const file = document.getElementById('profilePic').files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const avatar = document.querySelector('.avatar');
            avatar.style.backgroundImage = `url(${e.target.result})`;
            avatar.style.backgroundSize = 'cover';
            avatar.style.backgroundPosition = 'center';
            avatar.textContent = '';
        };
        reader.readAsDataURL(file);
        document.querySelector('#profilePic').nextElementSibling.textContent = file.name;
    }
});

document.getElementById('postImage').addEventListener('change', () => {
    const file = document.getElementById('postImage').files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const imgHtml = `<img src="${e.target.result}" alt="Post image">`;
            document.getElementById('imagePreview').innerHTML = imgHtml;
            document.getElementById('twitterImagePreview').innerHTML = imgHtml;
            document.getElementById('linkedinImagePreview').innerHTML = imgHtml;
            document.getElementById('twitterImagePreview').style.display = 'block';
            document.getElementById('linkedinImagePreview').style.display = 'block';
        };
        reader.readAsDataURL(file);
        document.querySelector('#postImage').nextElementSibling.textContent = file.name;
    }
});

function toggleTheme() {
    const darkMode = document.getElementById('darkMode').checked;
    const mockup = document.getElementById('phoneMockup');
    
    if (currentPlatform === 'instagram') {
        const preview = document.getElementById('instagramPreview');
        if (darkMode) {
            mockup.style.background = '#000';
            preview.style.background = '#000';
            preview.style.color = '#fff';
            preview.classList.add('dark');
        } else {
            mockup.style.background = 'white';
            preview.style.background = 'white';
            preview.style.color = '#000';
            preview.classList.remove('dark');
        }
    } else if (currentPlatform === 'linkedin') {
        const preview = document.getElementById('linkedinPreview');
        if (darkMode) {
            mockup.style.background = '#1b1f23';
            preview.style.background = '#1b1f23';
            preview.style.color = '#fff';
            preview.classList.add('dark');
        } else {
            mockup.style.background = '#f3f2ef';
            preview.style.background = '#f3f2ef';
            preview.style.color = '#000';
            preview.classList.remove('dark');
        }
    } else if (currentPlatform === 'twitter') {
        const preview = document.getElementById('twitterPreview');
        if (darkMode) {
            mockup.style.background = '#000';
            preview.style.background = '#000';
            preview.style.color = '#fff';
            preview.classList.add('dark');
        } else {
            mockup.style.background = '#fff';
            preview.style.background = '#fff';
            preview.style.color = '#000';
            preview.classList.remove('dark');
        }
    }
}


function openHashtagModal() {
    document.getElementById('hashtagModal').style.display = 'block';
}

function closeHashtagModal() {
    document.getElementById('hashtagModal').style.display = 'none';
    document.getElementById('customHashtags').value = '';
}

function addCustomHashtags() {
    const customHashtags = document.getElementById('customHashtags').value.trim();
    if (customHashtags) {
        const captionTextarea = document.getElementById('caption');
        const currentCaption = captionTextarea.value;
        captionTextarea.value = currentCaption + ' ' + customHashtags;
        updateCharLimit();
        updatePreview();
    }
    closeHashtagModal();
}


window.onclick = function(event) {
    const modal = document.getElementById('hashtagModal');
    if (event.target === modal) {
        closeHashtagModal();
    }
}


function downloadPost() {
    const element = document.querySelector('.phone-mockup');
    
   
    html2canvas(element, {
        backgroundColor: null,
        scale: 2,
        useCORS: true,
        allowTaint: true
    }).then(canvas => {
        const link = document.createElement('a');
        link.download = `${currentPlatform}-post-${Date.now()}.png`;
        link.href = canvas.toDataURL();
        link.click();
    }).catch(error => {
        console.error('Error generating image:', error);
        alert('Error downloading post. Please try again.');
    });
}


updatePreview();
updateCharLimit();