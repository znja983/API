import { MusicPlayer } from './MusicPlayer.js'

export class App {
  constructor() {
    this.render()
  }

  render() {
    const appContainer = document.querySelector('#app')
    
    appContainer.innerHTML = `
      <div class="container">
        <header class="header">
          <h1>🎵 Reproductor de Música</h1>
          <p class="subtitle">Tu música, tu control</p>
        </header>
        
        <div class="player-container">
          <!-- Visualizador de ondas -->
          <div class="visualizer-section">
            <canvas id="visualizer" class="visualizer"></canvas>
          </div>
          
          <!-- Información actual -->
          <div class="now-playing">
            <div class="album-art">
              <div class="placeholder-art" id="albumArt">♫</div>
            </div>
            <div class="track-info">
              <h2 id="trackTitle">Carga una canción</h2>
              <p id="trackArtist">Artista desconocido</p>
              <p id="trackTime">0:00 / 0:00</p>
            </div>
          </div>
          
          <!-- Barra de progreso -->
          <div class="progress-section">
            <input type="range" id="progressBar" class="progress-bar" min="0" max="100" value="0" />
            <div class="time-display">
              <span id="currentTime">0:00</span>
              <span id="duration">0:00</span>
            </div>
          </div>
          
          <!-- Controles principales -->
          <div class="controls">
            <button id="prevBtn" class="control-btn" title="Anterior">⏮️</button>
            <button id="playBtn" class="control-btn play-btn" title="Reproducir">▶️</button>
            <button id="nextBtn" class="control-btn" title="Siguiente">⏭️</button>
          </div>
          
          <!-- Controles adicionales -->
          <div class="additional-controls">
            <div class="volume-control">
              <label for="volumeSlider">🔊</label>
              <input type="range" id="volumeSlider" class="volume-slider" min="0" max="100" value="70" />
              <span id="volumeValue">70%</span>
            </div>
            
            <div class="mode-buttons">
              <button id="loopBtn" class="mode-btn" title="Modo repetición">🔁 Normal</button>
              <button id="shuffleBtn" class="mode-btn" title="Aleatorio">🔀 Off</button>
            </div>
          </div>
          
          <!-- Carga de archivos -->
          <div class="file-upload">
            <label for="fileInput" class="upload-label">
              <span>📁 Cargar Canciones</span>
            </label>
            <input type="file" id="fileInput" multiple accept="audio/*" style="display: none;" />
            <p class="upload-hint">Arrastra archivos aquí o haz clic para cargar</p>
          </div>
          
          <!-- Playlist -->
          <div class="playlist-section">
            <h3>🎧 Mi Playlist (<span id="playlistCount">0</span>)</h3>
            <div class="playlist-container" id="playlistContainer">
              <p class="empty-playlist">No hay canciones cargadas</p>
            </div>
          </div>
        </div>
      </div>
      
      <audio id="audioPlayer"></audio>
    `

    // Inicializar el reproductor de música
    const musicPlayer = new MusicPlayer()
  }
}
