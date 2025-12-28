// src/utils/useWebSocket.js

export default function useWebSocket(fullUrl, {
    onOpen,
    onMessage,
    onError,
    onClose,
    reconnect = true,
    reconnectInterval = 5000,
    onStatusChange // <-- 新增参数
  } = {}) {
    let socket = null;
    let reconnectTimer = null;

    //let heartbeatTimer = null;
    //const HEARTBEAT_INTERVAL = 30000; // 30秒

    // const startHeartbeat = () => {
    //   heartbeatTimer = setInterval(() => {
    //     if (socket && socket.readyState === WebSocket.OPEN) {
    //       socket.send("ping");
    //       console.log("📡 发送心跳 ping");
    //     }
    //   }, HEARTBEAT_INTERVAL);
    // };

    // const stopHeartbeat = () => {
    //   if (heartbeatTimer) clearInterval(heartbeatTimer);
    // };

  
    const connect = () => {
      socket = new WebSocket(fullUrl);
  
      socket.onopen = () => {
        console.log(`✅ WebSocket已连接: ${fullUrl}`);
        onOpen && onOpen();
        //startHeartbeat(); // 开始心跳
        onStatusChange && onStatusChange(true); // 通知状态变化
      };
  
      socket.onmessage = (event) => {
        const raw = event.data;
      
        let parsed;
        try {
          parsed = JSON.parse(raw);
        } catch (e) {
          // 非 JSON，作为纯文本处理
          parsed = raw;
        }
      
        onMessage && onMessage(parsed);
      };
      
  
      socket.onerror = (err) => {
        console.error(`❌ WebSocket错误: ${fullUrl}`, err);
        onError && onError(err);
      };
  
      socket.onclose = () => {
        console.warn(`⚠️ WebSocket已断开: ${fullUrl}`); 
        onClose && onClose();
        onStatusChange && onStatusChange(false); // 通知状态变化
        //stopHeartbeat(); // 停止心跳
        if (reconnect) {
          reconnectTimer = setTimeout(connect, reconnectInterval);
          console.log(`🔄 ${reconnectInterval}ms后尝试重连`);
        }
      };
    };
  
    connect();
  
    return {
      send(data) {
        if (socket && socket.readyState === WebSocket.OPEN) {
          socket.send(typeof data === 'string' ? data : JSON.stringify(data));
        } else {
          console.warn('⛔ WebSocket未连接，无法发送');
        }
      },
      close() {
        if (reconnectTimer) clearTimeout(reconnectTimer);
        //stopHeartbeat(); // 停止心跳
        socket && socket.close();
      }
    };
  }
  