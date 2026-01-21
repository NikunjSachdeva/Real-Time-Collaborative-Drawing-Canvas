export class SocketClient {
  constructor() {
    this.socket = io()
  }

  emit(event, payload) {
    this.socket.emit(event, payload)
  }

  on(event, cb) {
    this.socket.on(event, cb)
  }
}
