import { CanvasManager } from "./canvas.js"
import { SocketClient } from "./websocket.js"
const undoBtn = document.getElementById("undo")
const redoBtn = document.getElementById("redo")
const pathParts = window.location.pathname.split("/")
const roomId = pathParts[1] === "room" ? pathParts[2] : "default"

const canvas = document.getElementById("canvas")
const cm = new CanvasManager(canvas)
const socket = new SocketClient()
socket.emit("join-room", roomId)

const cursorsContainer = document.getElementById("cursors")
const cursors = {}

const userColor = "#" + Math.floor(Math.random() * 16777215).toString(16)

let currentStroke = null
let drawing = false

const activeStrokes = {}

canvas.addEventListener("pointerdown", e => {
  drawing = true

  currentStroke = {
    id: crypto.randomUUID(),
    color: color.value,
    width: width.value,
    points: [{ x: e.clientX, y: e.clientY }]
  }

  activeStrokes[currentStroke.id] = currentStroke
  socket.emit("stroke-start", currentStroke)
})

canvas.addEventListener("pointermove", e => {
  if (!drawing) return

  const point = { x: e.clientX, y: e.clientY }
  currentStroke.points.push(point)

  socket.emit("stroke-update", {
    id: currentStroke.id,
    point
  })

  cm.drawStroke({
    ...currentStroke,
    points: currentStroke.points.slice(-2)
  })
})

canvas.addEventListener("pointerup", () => {
  drawing = false
  socket.emit("stroke-end", currentStroke)
  delete activeStrokes[currentStroke.id]
})
let lastCursorEmit = 0

canvas.addEventListener("pointermove", e => {
  const now = Date.now()
  if (now - lastCursorEmit < 30) return
  lastCursorEmit = now

  socket.emit("cursor-move", {
    x: e.clientX,
    y: e.clientY,
    color: userColor
  })
})

socket.on("stroke-start", op => {
  activeStrokes[op.id] = op
})

socket.on("stroke-update", ({ id, point }) => {
  const stroke = activeStrokes[id]
  if (!stroke) return

  stroke.points.push(point)

  cm.drawStroke({
    ...stroke,
    points: stroke.points.slice(-2)
  })
})

socket.on("stroke-end", id => {
  delete activeStrokes[id]
})

socket.on("undo-applied", ops => {
  cm.clear()
  ops.forEach(op => cm.drawStroke(op))
})

undoBtn.addEventListener("click", () => {
  socket.emit("undo")
})

redoBtn.addEventListener("click", () => {
  socket.emit("redo")
})
socket.on("cursor-update", ({ userId, x, y, color }) => {
  let cursor = cursors[userId]

  if (!cursor) {
    cursor = document.createElement("div")
    cursor.className = "cursor"
    cursor.style.background = color
    cursors[userId] = cursor
    cursorsContainer.appendChild(cursor)
  }

  cursor.style.left = x + "px"
  cursor.style.top = y + "px"
})

socket.on("cursor-remove", userId => {
  const cursor = cursors[userId]
  if (!cursor) return

  cursor.remove()
  delete cursors[userId]
})
