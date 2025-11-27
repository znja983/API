import { AudioVisualizer } from './AudioVisualizer.js'

export class MusicPlayer {
  constructor() {
    this.audio = document.getElementById('audioPlayer')
    this.playBtn = document.getElementById('playBtn')
    this.prevBtn = document.getElementById('prevBtn')
    this.nextBtn = document.getElementById('nextBtn')
    this.progressBar = document.getElementById('progressBar')
    this.volumeSlider = document.getElementById('volumeSlider')
    this.fileInput = document.getElementById('fileInput')
    this.loopBtn = document.getElementById('loopBtn')
    this.shuffleBtn = document.getElementById('shuffleBtn')
    this.uploadLabel = document.querySelector('.file-upload')

    this.playlist = []
    this.currentIndex = 0
    this.isPlaying = false
    this.loopMode = 'off' // off, one, all
    this.shuffleMode = false
    this.shuffledIndices = []

    this.setupEventListeners()
    this.loadPlaylistFromLocalStorage()
    this.audioVisualizer = new AudioVisualizer(this.audio)

    // Drag and drop
    this.setupDragAndDrop()
  }

  setupEventListeners() {
    this.playBtn.addEventListener('click', () => this.togglePlay())
    this.prevBtn.addEventListener('click', () => this.previousTrack())
    this.nextBtn.addEventListener('click', () => this.nextTrack())
    this.progressBar.addEventListener('change', (e) => this.seek(e.target.value))
    this.progressBar.addEventListener('input', (e) => this.seek(e.target.value))
    this.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value))
    this.fileInput.addEventListener('change', (e) => this.addFiles(e.target.files))
    this.loopBtn.addEventListener('click', () => this.toggleLoopMode())
    this.shuffleBtn.addEventListener('click', () => this.toggleShuffle())

    this.audio.addEventListener('timeupdate', () => this.updateProgress())
    this.audio.addEventListener('loadedmetadata', () => this.updateMetadata())
    this.audio.addEventListener('ended', () => this.handleTrackEnd())
    this.audio.addEventListener('play', () => {
      this.isPlaying = true
      this.playBtn.classList.add('playing')
      this.playBtn.textContent = '⏸️'
    })
    this.audio.addEventListener('pause', () => {
      this.isPlaying = false
      this.playBtn.classList.remove('playing')
      this.playBtn.textContent = '▶️'
    })
  }

  setupDragAndDrop() {
    const dropZone = this.uploadLabel

    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault()
      dropZone.style.background = 'rgba(139, 92, 246, 0.3)'
    })

    dropZone.addEventListener('dragleave', () => {
      dropZone.style.background = ''
    })

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault()
      dropZone.style.background = ''
      this.addFiles(e.dataTransfer.files)
    })
  }

  addFiles(files) {
    Array.from(files).forEach((file) => {
      if (file.type.startsWith('audio/')) {
        const reader = new FileReader()
        reader.onload = (e) => {
          const track = {
            id: Date.now() + Math.random(),
            name: file.name.replace(/\.[^/.]+$/, ''),
            url: e.target.result,
            duration: 0,
          }
          this.playlist.push(track)
          this.renderPlaylist()
          this.savePlaylistToLocalStorage()
        }
        reader.readAsDataURL(file)
      }
    })

    this.fileInput.value = ''
  }

  play() {
    if (this.playlist.length === 0) return

    if (this.audio.src !== this.playlist[this.currentIndex].url) {
      this.loadTrack(this.currentIndex)
    }

    this.audio.play()
  }

  pause() {
    this.audio.pause()
  }

  togglePlay() {
    if (this.playlist.length === 0) {
      alert('Por favor, carga canciones primero')
      return
    }

    if (this.isPlaying) {
      this.pause()
    } else {
      this.play()
    }
  }

  loadTrack(index) {
    if (index < 0 || index >= this.playlist.length) return

    this.currentIndex = index
    this.audio.src = this.playlist[index].url
    this.renderPlaylist()
  }

  nextTrack() {
    if (this.playlist.length === 0) return

    if (this.shuffleMode) {
      this.currentIndex = this.shuffledIndices[Math.floor(Math.random() * this.shuffledIndices.length)]
    } else {
      this.currentIndex = (this.currentIndex + 1) % this.playlist.length
    }

    this.loadTrack(this.currentIndex)
    this.play()
  }

  previousTrack() {
    if (this.playlist.length === 0) return

    this.currentIndex = (this.currentIndex - 1 + this.playlist.length) % this.playlist.length
    this.loadTrack(this.currentIndex)
    this.play()
  }

  handleTrackEnd() {
    if (this.loopMode === 'one') {
      this.audio.currentTime = 0
      this.play()
    } else if (this.loopMode === 'all' || this.currentIndex < this.playlist.length - 1) {
      this.nextTrack()
    }
  }

  seek(value) {
    const duration = this.audio.duration
    this.audio.currentTime = (value / 100) * duration
  }

  setVolume(value) {
    this.audio.volume = value / 100
    document.getElementById('volumeValue').textContent = value + '%'
  }

  updateProgress() {
    const duration = this.audio.duration
    if (duration) {
      const progress = (this.audio.currentTime / duration) * 100
      this.progressBar.value = progress

      document.getElementById('currentTime').textContent = this.formatTime(this.audio.currentTime)
      document.getElementById('duration').textContent = this.formatTime(duration)
    }
  }

  updateMetadata() {
    const duration = this.audio.duration
    if (this.playlist[this.currentIndex]) {
      this.playlist[this.currentIndex].duration = duration
      document.getElementById('trackTime').textContent = `0:00 / ${this.formatTime(duration)}`
      this.renderPlaylist()
    }
  }

  formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return '0:00'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  toggleLoopMode() {
    const modes = ['off', 'one', 'all']
    const currentIndex = modes.indexOf(this.loopMode)
    this.loopMode = modes[(currentIndex + 1) % modes.length]

    const icons = { off: '🔁 Off', one: '🔂 Una vez', all: '🔁 Todo' }
    this.loopBtn.textContent = icons[this.loopMode]
    this.loopBtn.classList.toggle('active', this.loopMode !== 'off')
  }

  toggleShuffle() {
    this.shuffleMode = !this.shuffleMode
    this.shuffledIndices = Array.from({ length: this.playlist.length }, (_, i) => i)

    if (this.shuffleMode) {
      // Fisher-Yates shuffle
      for (let i = this.shuffledIndices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.shuffledIndices[i], this.shuffledIndices[j]] = [this.shuffledIndices[j], this.shuffledIndices[i]]
      }
    }

    this.shuffleBtn.classList.toggle('active', this.shuffleMode)
    this.shuffleBtn.textContent = this.shuffleMode ? '🔀 On' : '🔀 Off'
  }

  renderPlaylist() {
    const container = document.getElementById('playlistContainer')
    document.getElementById('playlistCount').textContent = this.playlist.length

    if (this.playlist.length === 0) {
      container.innerHTML = '<p class="empty-playlist">No hay canciones cargadas</p>'
      document.getElementById('trackTitle').textContent = 'Carga una canción'
      document.getElementById('trackArtist').textContent = 'Artista desconocido'
      return
    }

    container.innerHTML = this.playlist
      .map((track, index) => {
        const isActive = index === this.currentIndex
        return `
          <div class="playlist-item ${isActive ? 'active' : ''}" data-index="${index}">
            <div class="playlist-item-info">
              <div class="playlist-item-name">${index + 1}. ${track.name}</div>
              <div class="playlist-item-duration">${this.formatTime(track.duration)}</div>
            </div>
            <button class="playlist-item-remove" data-index="${index}">✕</button>
          </div>
        `
      })
      .join('')

    // Event listeners para items
    container.querySelectorAll('.playlist-item').forEach((item) => {
      item.addEventListener('click', (e) => {
        if (!e.target.closest('.playlist-item-remove')) {
          const index = parseInt(item.dataset.index)
          this.loadTrack(index)
          this.play()
        }
      })
    })

    container.querySelectorAll('.playlist-item-remove').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation()
        const index = parseInt(btn.dataset.index)
        this.removeTrack(index)
      })
    })

    // Actualizar información actual
    const currentTrack = this.playlist[this.currentIndex]
    document.getElementById('trackTitle').textContent = currentTrack.name
    document.getElementById('trackArtist').textContent = `Canción ${this.currentIndex + 1} de ${this.playlist.length}`
  }

  removeTrack(index) {
    this.playlist.splice(index, 1)
    if (this.currentIndex >= this.playlist.length) {
      this.currentIndex = Math.max(0, this.playlist.length - 1)
    }
    this.renderPlaylist()
    this.savePlaylistToLocalStorage()

    if (this.playlist.length > 0) {
      this.loadTrack(this.currentIndex)
    } else {
      this.audio.src = ''
      this.audio.pause()
    }
  }

  savePlaylistToLocalStorage() {
    const playlistData = this.playlist.map((track) => ({
      id: track.id,
      name: track.name,
      url: track.url,
      duration: track.duration,
    }))
    localStorage.setItem('musicPlaylist', JSON.stringify(playlistData))
  }

  loadPlaylistFromLocalStorage() {
    const saved = localStorage.getItem('musicPlaylist')
    if (saved) {
      this.playlist = JSON.parse(saved)
      this.renderPlaylist()
    }
  }
}
