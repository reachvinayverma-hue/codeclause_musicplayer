// Initialize Lucide icons
lucide.createIcons();

// Sample tracks data
const sampleTracks = [
    { id: "1", title: "Midnight Dreams", artist: "Synth Wave", duration: 243 },
    { id: "2", title: "Electric Nights", artist: "Neon Pulse", duration: 198 },
    { id: "3", title: "Cosmic Journey", artist: "Space Echo", duration: 312 },
    { id: "4", title: "Digital Horizon", artist: "Cyber Dreams", duration: 267 },
    { id: "5", title: "Future Bass", artist: "Tech Vibes", duration: 189 },
    { id: "6", title: "Retro Wave", artist: "Vintage Sound", duration: 234 },
    { id: "7", title: "Neon City", artist: "Urban Pulse", duration: 276 },
    { id: "8", title: "Starlight", artist: "Ambient Flow", duration: 298 }
];

// Application State
let state = {
    playlist: [...sampleTracks],
    currentTrackIndex: null,
    isPlaying: false,
    currentTime: 0,
    volume: 75,
    isLiked: false,
    isShuffled: false,
    repeatMode: 0, // 0: off, 1: all, 2: one
    audioContext: null,
    oscillator: null,
    gainNode: null,
    searchTerm: ""
};

// DOM Elements
const elements = {
    // Player elements
    noTrackMessage: document.querySelector('.no-track-message'),
    trackInfo: document.querySelector('.track-info'),
    progressSection: document.querySelector('.progress-section'),
    controls: document.querySelector('.controls'),
    volumeSection: document.querySelector('.volume-section'),
    
    // Track info elements
    trackTitle: document.querySelector('.track-title'),
    trackArtist: document.querySelector('.track-artist'),
    likeButton: document.querySelector('.like-button'),
    
    // Control elements
    playPauseBtn: document.querySelector('.play-pause-btn'),
    prevBtn: document.querySelector('.prev-btn'),
    nextBtn: document.querySelector('.next-btn'),
    shuffleBtn: document.querySelector('.shuffle-btn'),
    repeatBtn: document.querySelector('.repeat-btn'),
    
    // Progress elements
    progressBar: document.querySelector('.progress-bar'),
    currentTimeSpan: document.querySelector('.current-time'),
    totalTimeSpan: document.querySelector('.total-time'),
    
    // Volume elements
    volumeSlider: document.querySelector('.volume-slider'),
    volumeDisplay: document.querySelector('.volume-display'),
    
    // Playlist elements
    addTrackBtn: document.querySelector('.add-track-btn'),
    searchInput: document.querySelector('.search-input'),
    addTrackForm: document.querySelector('.add-track-form'),
    playlistItems: document.querySelector('.playlist-items'),
    
    // Form elements
    newTrackTitle: document.querySelector('.new-track-title'),
    newTrackArtist: document.querySelector('.new-track-artist'),
    newTrackDuration: document.querySelector('.new-track-duration'),
    addBtn: document.querySelector('.add-btn'),
    cancelBtn: document.querySelector('.cancel-btn')
};

// Utility Functions
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function getCurrentTrack() {
    return state.currentTrackIndex !== null ? state.playlist[state.currentTrackIndex] : null;
}

// Audio Functions
function initAudioContext() {
    if (!state.audioContext) {
        state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playDemoTone() {
    initAudioContext();
    
    if (state.oscillator) {
        state.oscillator.stop();
    }
    
    state.oscillator = state.audioContext.createOscillator();
    state.gainNode = state.audioContext.createGain();
    
    state.oscillator.connect(state.gainNode);
    state.gainNode.connect(state.audioContext.destination);
    
    // Set volume based on current volume state
    state.gainNode.gain.value = (state.volume / 100) * 0.1;
    
    // Different frequencies for different tracks
    const frequencies = [440, 523, 659, 784, 880, 1047, 1175, 1319];
    const freq = frequencies[state.currentTrackIndex % frequencies.length];
    
    state.oscillator.frequency.setValueAtTime(freq, state.audioContext.currentTime);
    state.oscillator.type = 'sine';
    
    state.oscillator.start();
    
    // Update progress simulation
    const track = getCurrentTrack();
    if (track) {
        startProgressSimulation(track.duration);
    }
}

function stopAudio() {
    if (state.oscillator) {
        state.oscillator.stop();
        state.oscillator = null;
    }
    stopProgressSimulation();
}

// Progress Simulation
let progressInterval;

function startProgressSimulation(duration) {
    stopProgressSimulation();
    
    progressInterval = setInterval(() => {
        state.currentTime += 0.1;
        
        if (state.currentTime >= duration) {
            state.currentTime = duration;
            handleTrackEnd();
        }
        
        updateProgressDisplay();
    }, 100);
}

function stopProgressSimulation() {
    if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
    }
}

function handleTrackEnd() {
    state.isPlaying = false;
    state.currentTime = 0;
    stopAudio();
    updatePlayPauseButton();
    
    // Auto-play next track based on repeat mode
    if (state.repeatMode === 2) {
        // Repeat one
        playCurrentTrack();
    } else if (state.repeatMode === 1 || state.currentTrackIndex < state.playlist.length - 1) {
        // Repeat all or not at end
        nextTrack();
    }
}

// Player Functions
function selectTrack(index) {
    state.currentTrackIndex = index;
    state.currentTime = 0;
    state.isLiked = false; // Reset like status for new track
    
    updatePlayerUI();
}

function playCurrentTrack() {
    if (!getCurrentTrack()) return;
    
    state.isPlaying = true;
    playDemoTone();
    updatePlayPauseButton();
}

function pauseCurrentTrack() {
    state.isPlaying = false;
    stopAudio();
    updatePlayPauseButton();
}

function togglePlayPause() {
    if (!getCurrentTrack()) return;
    
    if (state.isPlaying) {
        pauseCurrentTrack();
    } else {
        playCurrentTrack();
    }
}

function nextTrack() {
    if (state.playlist.length === 0) return;
    
    let nextIndex;
    if (state.isShuffled) {
        nextIndex = Math.floor(Math.random() * state.playlist.length);
    } else {
        nextIndex = state.currentTrackIndex !== null 
            ? (state.currentTrackIndex + 1) % state.playlist.length 
            : 0;
    }
    
    selectTrack(nextIndex);
    if (state.isPlaying) {
        playCurrentTrack();
    }
}

function prevTrack() {
    if (state.playlist.length === 0) return;
    
    let prevIndex;
    if (state.isShuffled) {
        prevIndex = Math.floor(Math.random() * state.playlist.length);
    } else {
        prevIndex = state.currentTrackIndex !== null 
            ? (state.currentTrackIndex - 1 + state.playlist.length) % state.playlist.length 
            : 0;
    }
    
    selectTrack(prevIndex);
    if (state.isPlaying) {
        playCurrentTrack();
    }
}

function setVolume(volume) {
    state.volume = volume;
    
    if (state.gainNode) {
        state.gainNode.gain.value = (volume / 100) * 0.1;
    }
    
    elements.volumeSlider.value = volume;
    elements.volumeDisplay.textContent = volume;
}

function setProgress(percentage) {
    const track = getCurrentTrack();
    if (!track) return;
    
    state.currentTime = (percentage / 100) * track.duration;
    updateProgressDisplay();
}

function toggleShuffle() {
    state.isShuffled = !state.isShuffled;
    updateShuffleButton();
}

function toggleRepeat() {
    state.repeatMode = (state.repeatMode + 1) % 3;
    updateRepeatButton();
}

function toggleLike() {
    state.isLiked = !state.isLiked;
    updateLikeButton();
}

// Playlist Functions
function addTrack(title, artist, duration) {
    const track = {
        id: Date.now().toString(),
        title: title.trim(),
        artist: artist.trim(),
        duration: duration || 180
    };
    
    state.playlist.push(track);
    renderPlaylist();
}

function removeTrack(trackId) {
    const trackIndex = state.playlist.findIndex(track => track.id === trackId);
    if (trackIndex === -1) return;
    
    state.playlist.splice(trackIndex, 1);
    
    // Update current track index if necessary
    if (state.currentTrackIndex !== null) {
        if (trackIndex === state.currentTrackIndex) {
            // Removed current track
            state.currentTrackIndex = null;
            state.isPlaying = false;
            stopAudio();
            updatePlayerUI();
        } else if (trackIndex < state.currentTrackIndex) {
            // Removed track before current
            state.currentTrackIndex--;
        }
    }
    
    renderPlaylist();
}

function searchTracks(term) {
    state.searchTerm = term.toLowerCase();
    renderPlaylist();
}

// UI Update Functions
function updatePlayerUI() {
    const track = getCurrentTrack();
    
    if (!track) {
        elements.noTrackMessage.style.display = 'block';
        elements.trackInfo.style.display = 'none';
        elements.progressSection.style.display = 'none';
        elements.controls.style.display = 'none';
        elements.volumeSection.style.display = 'none';
        return;
    }
    
    elements.noTrackMessage.style.display = 'none';
    elements.trackInfo.style.display = 'flex';
    elements.progressSection.style.display = 'block';
    elements.controls.style.display = 'flex';
    elements.volumeSection.style.display = 'flex';
    
    elements.trackTitle.textContent = track.title;
    elements.trackArtist.textContent = track.artist;
    elements.totalTimeSpan.textContent = formatTime(track.duration);
    
    updateProgressDisplay();
    updatePlayPauseButton();
    updateLikeButton();
    updateShuffleButton();
    updateRepeatButton();
    renderPlaylist();
}

function updatePlayPauseButton() {
    const icon = elements.playPauseBtn.querySelector('i');
    if (state.isPlaying) {
        icon.setAttribute('data-lucide', 'pause');
    } else {
        icon.setAttribute('data-lucide', 'play');
    }
    lucide.createIcons();
}

function updateProgressDisplay() {
    const track = getCurrentTrack();
    if (!track) return;
    
    const percentage = (state.currentTime / track.duration) * 100;
    elements.progressBar.value = percentage;
    elements.currentTimeSpan.textContent = formatTime(state.currentTime);
}

function updateLikeButton() {
    if (state.isLiked) {
        elements.likeButton.classList.add('liked');
    } else {
        elements.likeButton.classList.remove('liked');
    }
}

function updateShuffleButton() {
    if (state.isShuffled) {
        elements.shuffleBtn.classList.add('active');
    } else {
        elements.shuffleBtn.classList.remove('active');
    }
}

function updateRepeatButton() {
    if (state.repeatMode > 0) {
        elements.repeatBtn.classList.add('active');
    } else {
        elements.repeatBtn.classList.remove('active');
    }
    
    // Update repeat indicator
    const existingIndicator = elements.repeatBtn.querySelector('.repeat-indicator');
    if (existingIndicator) {
        existingIndicator.remove();
    }
    
    if (state.repeatMode === 2) {
        const indicator = document.createElement('span');
        indicator.className = 'repeat-indicator';
        indicator.textContent = '1';
        indicator.style.cssText = 'position: absolute; top: -2px; right: -2px; width: 12px; height: 12px; background: hsl(300, 76%, 65%); border-radius: 50%; font-size: 8px; display: flex; align-items: center; justify-content: center; color: white;';
        elements.repeatBtn.style.position = 'relative';
        elements.repeatBtn.appendChild(indicator);
    }
}

function renderPlaylist() {
    const filteredPlaylist = state.playlist.filter(track => {
        if (!state.searchTerm) return true;
        return track.title.toLowerCase().includes(state.searchTerm) ||
               track.artist.toLowerCase().includes(state.searchTerm);
    });
    
    if (filteredPlaylist.length === 0) {
        elements.playlistItems.innerHTML = `
            <div class="empty-playlist">
                ${state.searchTerm ? 'No tracks found' : 'No tracks in playlist yet'}
            </div>
        `;
        return;
    }
    
    elements.playlistItems.innerHTML = filteredPlaylist.map(track => {
        const isActive = getCurrentTrack()?.id === track.id;
        const originalIndex = state.playlist.findIndex(t => t.id === track.id);
        
        return `
            <div class="playlist-item ${isActive ? 'active' : ''}" data-track-id="${track.id}" data-index="${originalIndex}">
                <button class="play-btn">
                    <i data-lucide="play"></i>
                </button>
                <div class="track-info-playlist">
                    <div class="track-title-playlist">${track.title}</div>
                    <div class="track-artist-playlist">${track.artist}</div>
                </div>
                <span class="track-duration">${formatTime(track.duration)}</span>
                <button class="delete-btn" data-track-id="${track.id}">
                    <i data-lucide="trash-2"></i>
                </button>
            </div>
        `;
    }).join('');
    
    lucide.createIcons();
}

function showAddTrackForm() {
    elements.addTrackForm.style.display = 'block';
    elements.newTrackTitle.focus();
}

function hideAddTrackForm() {
    elements.addTrackForm.style.display = 'none';
    elements.newTrackTitle.value = '';
    elements.newTrackArtist.value = '';
    elements.newTrackDuration.value = '';
}

function updateAddButton() {
    const title = elements.newTrackTitle.value.trim();
    const artist = elements.newTrackArtist.value.trim();
    elements.addBtn.disabled = !title || !artist;
}

// Event Listeners
elements.playPauseBtn.addEventListener('click', togglePlayPause);
elements.prevBtn.addEventListener('click', prevTrack);
elements.nextBtn.addEventListener('click', nextTrack);
elements.shuffleBtn.addEventListener('click', toggleShuffle);
elements.repeatBtn.addEventListener('click', toggleRepeat);
elements.likeButton.addEventListener('click', toggleLike);

elements.progressBar.addEventListener('input', (e) => {
    setProgress(e.target.value);
});

elements.volumeSlider.addEventListener('input', (e) => {
    setVolume(parseInt(e.target.value));
});

elements.addTrackBtn.addEventListener('click', () => {
    if (elements.addTrackForm.style.display === 'block') {
        hideAddTrackForm();
    } else {
        showAddTrackForm();
    }
});

elements.searchInput.addEventListener('input', (e) => {
    searchTracks(e.target.value);
});

elements.addBtn.addEventListener('click', () => {
    const title = elements.newTrackTitle.value.trim();
    const artist = elements.newTrackArtist.value.trim();
    const duration = parseInt(elements.newTrackDuration.value) || 180;
    
    if (title && artist) {
        addTrack(title, artist, duration);
        hideAddTrackForm();
    }
});

elements.cancelBtn.addEventListener('click', hideAddTrackForm);

// Form validation
elements.newTrackTitle.addEventListener('input', updateAddButton);
elements.newTrackArtist.addEventListener('input', updateAddButton);

// Playlist item event delegation
elements.playlistItems.addEventListener('click', (e) => {
    const playlistItem = e.target.closest('.playlist-item');
    if (!playlistItem) return;
    
    const trackIndex = parseInt(playlistItem.dataset.index);
    
    if (e.target.closest('.delete-btn')) {
        const trackId = e.target.closest('.delete-btn').dataset.trackId;
        removeTrack(trackId);
    } else {
        selectTrack(trackIndex);
        if (!state.isPlaying) {
            playCurrentTrack();
        }
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    
    switch(e.code) {
        case 'Space':
            e.preventDefault();
            togglePlayPause();
            break;
        case 'ArrowLeft':
            e.preventDefault();
            prevTrack();
            break;
        case 'ArrowRight':
            e.preventDefault();
            nextTrack();
            break;
        case 'ArrowUp':
            e.preventDefault();
            setVolume(Math.min(100, state.volume + 5));
            break;
        case 'ArrowDown':
            e.preventDefault();
            setVolume(Math.max(0, state.volume - 5));
            break;
    }
});

// Initialize the app
function init() {
    setVolume(state.volume);
    renderPlaylist();
    updatePlayerUI();
    updateAddButton();
}

// Start the application
init();