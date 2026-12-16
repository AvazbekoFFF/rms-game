/** Players, reconnects and spectators always use the page's own WebSocket endpoint. */
export const socketUrl = () => `${location.origin.replace(/^http/, 'ws')}/ws`
