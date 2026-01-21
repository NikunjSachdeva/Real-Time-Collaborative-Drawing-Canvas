const DrawingState = require("./drawing-state")

const rooms = {}

function getRoom(id) {
  if (!rooms[id]) rooms[id] = new DrawingState()
  return rooms[id]
}

module.exports = { getRoom }
