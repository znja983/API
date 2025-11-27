export class AudioVisualizer {
  constructor(audioElement) {
    this.audio = audioElement
    this.canvas = document.getElementById('visualizer')
    this.ctx = this.canvas.getContext('2d')

    // Establecer tamaño del canvas
    this.resizeCanvas()
    window.addEventListener('resize', () => this.resizeCanvas())

    // Crear análisis de audio
    this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
    this.analyser = this.audioContext.createAnalyser()
    this.analyser.fftSize = 256
    this.analyser.smoothingTimeConstant = 0.8

    // Crear nodo fuente
    this.source = this.audioContext.createMediaElementAudioSource(this.audio)
    this.source.connect(this.analyser)
    this.analyser.connect(this.audioContext.destination)

    // Inicializar datos
    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount)

    // Iniciar animación
    this.animate()
  }

  resizeCanvas() {
    this.canvas.width = this.canvas.offsetWidth * window.devicePixelRatio
    this.canvas.height = this.canvas.offsetHeight * window.devicePixelRatio
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
  }

  animate = () => {
    requestAnimationFrame(this.animate)

    // Obtener datos de frecuencia
    this.analyser.getByteFrequencyData(this.dataArray)

    // Limpiar canvas
    this.ctx.fillStyle = 'rgba(15, 23, 42, 0.2)'
    this.ctx.fillRect(0, 0, this.canvas.width / window.devicePixelRatio, this.canvas.height / window.devicePixelRatio)

    // Dibujar barras
    this.drawBars()

    // Dibujar línea de onda
    this.drawWaveform()
  }

  drawBars() {
    const barCount = 32
    const barWidth = (this.canvas.width / window.devicePixelRatio) / barCount
    const canvasHeight = this.canvas.height / window.devicePixelRatio

    for (let i = 0; i < barCount; i++) {
      const dataIndex = Math.floor((i / barCount) * this.dataArray.length)
      const barHeight = (this.dataArray[dataIndex] / 255) * canvasHeight

      const gradient = this.ctx.createLinearGradient(0, canvasHeight - barHeight, 0, canvasHeight)
      gradient.addColorStop(0, '#6366f1')
      gradient.addColorStop(0.5, '#8b5cf6')
      gradient.addColorStop(1, '#ec4899')

      this.ctx.fillStyle = gradient
      this.ctx.fillRect(i * barWidth, canvasHeight - barHeight, barWidth * 0.8, barHeight)
    }
  }

  drawWaveform() {
    const canvasWidth = this.canvas.width / window.devicePixelRatio
    const canvasHeight = this.canvas.height / window.devicePixelRatio
    const centerY = canvasHeight / 2

    this.ctx.strokeStyle = 'rgba(99, 102, 241, 0.6)'
    this.ctx.lineWidth = 2
    this.ctx.beginPath()

    for (let i = 0; i < this.dataArray.length; i++) {
      const x = (i / this.dataArray.length) * canvasWidth
      const y = centerY + (this.dataArray[i] - 128) * 0.3

      if (i === 0) {
        this.ctx.moveTo(x, y)
      } else {
        this.ctx.lineTo(x, y)
      }
    }

    this.ctx.stroke()
  }
}
