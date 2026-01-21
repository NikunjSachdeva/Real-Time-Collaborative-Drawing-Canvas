# Real-Time Collaborative Drawing Canvas

A multi-user real-time drawing application where multiple users can draw simultaneously on a shared canvas with live synchronization, global undo/redo, cursor indicators, and room isolation.

This project focuses on raw Canvas API mastery, WebSocket-based real-time systems, and consistent shared state management.

---

## 🚀 Features

- Real-time collaborative drawing
- Smooth stroke rendering (quadratic Bézier curves)
- Multiple drawing strokes
- Global undo / redo across all users
- Live multi-user cursor indicators
- Room-based isolation (`/room/:id`)
- Server-authoritative canvas state
- No external drawing libraries

---

## 🛠 Tech Stack

- **Frontend**: Vanilla JavaScript, HTML5 Canvas, CSS
- **Backend**: Node.js, Express
- **Real-time**: Socket.io (WebSockets)

---

## 📦 Setup Instructions

### Prerequisites
- Node.js v18+
- npm

### Installation

git clone <repository-url>
cd collaborative-canvas
npm install

### Run Locally

- npm start

### Server will start at:
- http://localhost:3000

### 🧪 Testing with Multiple Users

- Open two or more browser tabs

- Use the same room URL:

http://localhost:3000/room/test


- Draw simultaneously

- Test undo/redo from any tab

- Move cursor to see live indicators

### To test isolation:

/room/abc
/room/xyz

### ⚠️ Known Limitations

- Canvas state is stored in memory (resets on server restart)

- Undo/redo operates at stroke (operation) level, not per-point

- No authentication (by design)

- No persistence layer

### ⏱ Time Spent

- Approximately 3–4 days, including:

- Architecture design

- Real-time protocol design

- Debugging synchronization issues

- Performance optimizations

### 📌 Why This Approach?

- Canvas is treated as a rendering layer, not state

- Server maintains an authoritative operation log

- Clients replay operations to maintain consistency

- Undo/redo is deterministic and conflict-free

## Operation Model

Each stroke is treated as an **atomic operation**.

---

## WebSocket Protocol

### Client → Server

| Event | Description |
|------|------------|
| `join-room` | Join a drawing room |
| `stroke-start` | Begin a new stroke |
| `stroke-update` | Stream stroke points |
| `stroke-end` | Finalize and persist stroke |
| `undo` | Global undo |
| `redo` | Global redo |
| `cursor-move` | Live cursor position |

---

### Server → Client

| Event | Description |
|------|------------|
| `init-state` | Send full operation list |
| `stroke-start` | Remote stroke start |
| `stroke-update` | Remote stroke update |
| `stroke-end` | Stroke finalized |
| `undo-applied` | Updated operation list |
| `cursor-update` | Remote cursor movement |
| `cursor-remove` | Cursor disconnected |

---

## Undo / Redo Strategy

Undo and redo operate at the **stroke (operation) level**.

### Why not per-point undo?

- Breaks determinism  
- Increases network load  
- Causes conflicts in collaborative mode  

### Implementation

1. Undo removes the last operation from the list  
2. Canvas is cleared  
3. Remaining operations are replayed in order  

This ensures **global consistency across all users**.

---

## Conflict Resolution

No spatial conflict resolution is performed.

### Rule

> Operations are applied in server timestamp order.

Later strokes naturally render on top of earlier ones.

This mirrors the behavior of tools like **Figma**, **FigJam**, and **Excalidraw**.

---

## Cursor Indicators

- Cursor positions are **ephemeral state**
- Not stored in operation history
- Rendered as DOM elements above the canvas
- Updates are throttled (~30 FPS)

This avoids unnecessary canvas redraws.

---

## Room Architecture

Each room maps to:

- A Socket.io room
- An isolated drawing state

Room identification is derived from the URL:

/room/:roomId

- There is no cross-room state leakage.

### Performance Decisions

- Incremental stroke rendering

- Quadratic Bézier curve smoothing

- No bitmap synchronization

- Throttled cursor events

- Replay-based canvas rebuild

### Scalability Considerations

- For handling 1000+ concurrent users:

- Horizontal scaling with Redis pub/sub

- Periodic canvas snapshots

- Delta-based synchronization for late joiners

- Cursor event dropping under heavy load

### Summary

- This architecture prioritizes:

- Deterministic behavior

- Real-time performance

- Simplicity over over-engineering

- Clear separation of concerns
