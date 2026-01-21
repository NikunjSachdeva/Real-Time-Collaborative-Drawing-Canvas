export class CanvasManager {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext("2d")
    this.resize()
    window.addEventListener("resize", () => this.resize())
  }

  resize() {
    this.canvas.width = window.innerWidth
    this.canvas.height = window.innerHeight
  }

    drawStroke(op) {
      if (!op.points || op.points.length < 2) return
    
      const ctx = this.ctx
      ctx.strokeStyle = op.color
      ctx.lineWidth = op.width
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
    
      ctx.beginPath()
      ctx.moveTo(op.points[0].x, op.points[0].y)
    
      for (let i = 1; i < op.points.length; i++) {
        ctx.lineTo(op.points[i].x, op.points[i].y)
      }
  
      ctx.stroke()
    }
    
  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
  }
}
