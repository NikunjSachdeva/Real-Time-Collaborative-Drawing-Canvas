const path = require("path")

const express = require("express")
const http = require("http")
const { Server } = require("socket.io")
const { getRoom } = require("./rooms")

const app = express()
app.use(express.static("client"))

app.get("/room/:roomId", (req, res) => {
  res.sendFile(
  path.resolve(__dirname, "../client/index.html")
)

})

const server = http.createServer(app)
const io = new Server(server)

io.on("connection", socket => {
  let roomId = null
  let room = null

  socket.on("join-room", id => {
    roomId = id
    socket.join(roomId)
    room = getRoom(roomId)
    socket.emit("init-state", room.operations)
  })

  socket.on("stroke-start", op => {
    if (!room) return
    room.add(op)
    socket.to(roomId).emit("stroke-start", op)
  })

  socket.on("stroke-update", data => {
    if (!room) return
    socket.to(roomId).emit("stroke-update", data)
  })

  socket.on("stroke-end", stroke => {
    if (!room) return
  
    room.add(stroke)
    socket.to(roomId).emit("stroke-end", stroke.id)
  })
  
  socket.on("undo", () => {
    if (!room) return
    room.undo()
    io.to(roomId).emit("undo-applied", room.operations)
  })

  socket.on("redo", () => {
    if (!room) return
    room.redo()
    io.to(roomId).emit("undo-applied", room.operations)
  })

  socket.on("cursor-move", data => {
    if (!roomId) return
    socket.to(roomId).emit("cursor-update", {
      userId: socket.id,
      ...data
    })
  })

  socket.on("disconnect", () => {
    if (!roomId) return
    socket.to(roomId).emit("cursor-remove", socket.id)
  })
})

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000")
})
