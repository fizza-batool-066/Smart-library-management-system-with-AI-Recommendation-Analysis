import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { toast } from '@/hooks/useToast';

const SocketContext = createContext(null);

const dispatch = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setConnected(false);
      }
      return;
    }

    const newSocket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      transports: ['websocket', 'polling'],
    });

    newSocket.on('connect', () => {
      setConnected(true);
      newSocket.emit('join', user._id);
    });

    newSocket.on('disconnect', () => setConnected(false));

    newSocket.on('notification', (data) => {
      toast({ title: 'Live update', description: data.message });
      dispatch('dashboard:update', data);
    });

    newSocket.on('dashboard:update', (data) => dispatch('dashboard:update', data));
    newSocket.on('library:update', (data) => dispatch('library:update', data));
    newSocket.on('user:update', (data) => dispatch('user:update', data));
    newSocket.on('activity:new', (data) => dispatch('activity:new', data));
    newSocket.on('book:created', (data) => dispatch('library:update', { type: 'book_created', book: data }));
    newSocket.on('book:updated', (data) => dispatch('library:update', { type: 'book_updated', book: data }));
    newSocket.on('book:deleted', (data) => dispatch('library:update', { type: 'book_deleted', ...data }));

    setSocket(newSocket);
    return () => newSocket.disconnect();
  }, [user?._id]);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext)?.socket;
export const useSocketStatus = () => useContext(SocketContext)?.connected;
