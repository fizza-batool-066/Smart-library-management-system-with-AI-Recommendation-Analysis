import { useEffect, useRef } from 'react';
import { useSocket } from '@/context/SocketContext';

export function useRealtime(handlers = {}) {
  const socket = useSocket();
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    if (!socket) return;

    const map = [
      ['library:update', 'onLibraryUpdate'],
      ['user:update', 'onUserUpdate'],
      ['activity:new', 'onActivity'],
      ['book:created', 'onBookCreated'],
      ['book:updated', 'onBookUpdated'],
      ['book:deleted', 'onBookDeleted'],
      ['dashboard:update', 'onDashboardUpdate'],
      ['notification', 'onNotification'],
    ];

    const listeners = map.map(([event, key]) => {
      const fn = (payload) => handlersRef.current[key]?.(payload);
      socket.on(event, fn);
      return { event, fn };
    });

    return () => {
      listeners.forEach(({ event, fn }) => socket.off(event, fn));
    };
  }, [socket]);
}
