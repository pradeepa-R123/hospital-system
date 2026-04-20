import { useEffect, useRef, useCallback } from 'react';

export function useWebSocket(onMessage) {
  const ws        = useRef(null);
  const reconnect = useRef(null);
  const dead      = useRef(false);

  const connect = useCallback(() => {
    if (dead.current) return;
    try {
      // ✅ Dynamic host — works on laptop, mobile, any device
      const host = window.location.hostname;
      ws.current = new WebSocket(`ws://${host}:4001`);

      ws.current.onopen = () => {
        console.log('WS connected');
        clearTimeout(reconnect.current);
      };

      ws.current.onmessage = (e) => {
        try { onMessage(JSON.parse(e.data)); } catch {}
      };

      ws.current.onclose = () => {
        if (!dead.current) {
          reconnect.current = setTimeout(connect, 3000);
        }
      };

      ws.current.onerror = () => ws.current?.close();
    } catch {}
  }, [onMessage]);

  useEffect(() => {
    connect();
    return () => {
      dead.current = true;
      clearTimeout(reconnect.current);
      ws.current?.close();
    };
  }, [connect]);
}