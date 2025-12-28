import { Client } from '@stomp/stompjs'

export function useSTOMPWebSocket({ onMessage, topic, sendPath }) {
  const WS_URL = import.meta.env?.VITE_wsService || 'ws://localhost:8086/ws'; // 默认回退地址//process.env.VUE_APP_WS_URL || 'ws://192.168.137.68:30391/ws'


  const client = new Client({
    brokerURL: WS_URL,
    reconnectDelay: 5000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
    onConnect: () => {
      console.log(`✅ WebSocket connected: ${WS_URL}`)
      client.subscribe(topic, frame => {
        const msg = JSON.parse(frame.body)
        onMessage?.(msg)
      })
    }
  })

  const connect = () => client.activate()
  const disconnect = () => client.deactivate()

  const send = msg => {
    if (!client.connected) {
      console.warn('❗ STOMP 未连接，无法发送')
      return
    }
    client.publish({
      destination: sendPath,
      body: JSON.stringify(msg)
    })
  }

  return {
    connect,
    disconnect,
    send
  }
}
