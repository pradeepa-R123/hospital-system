import { useEffect, useRef, useCallback } from 'react';

const WS_URL = `ws://localhost:4001`;

export function useWebSocket(onMessage) {
  const ws        = useRef(null);
  const reconnect = useRef(null);
  const dead      = useRef(false);

  const connect = useCallback(() => {
    if (dead.current) return;
    try {
      ws.current = new WebSocket(WS_URL);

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
