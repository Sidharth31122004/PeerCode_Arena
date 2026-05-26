import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

const SOCKET_URL = process.env.REACT_APP_API_URL
  ? process.env.REACT_APP_API_URL.replace('/api', '')
  : 'http://localhost:5000';

export function SocketProvider({ children }) {
  const { user, loading } = useAuth();
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [socketReady, setSocketReady] = useState(false);

  const connect = useCallback(() => {
    // Don't connect if already connected
    if (socketRef.current?.connected) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    // Clean up any old socket first
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 3,       // Only try 3 times, not forever
      reconnectionDelay: 2000,
      reconnectionDelayMax: 10000,
      timeout: 10000,
    });

    socket.on('connect', () => {
      setConnected(true);
      setSocketReady(true);
      console.log('🔌 Socket connected');
    });

    socket.on('disconnect', (reason) => {
      setConnected(false);
      // Don't clear socketReady on disconnect — it may reconnect
      if (reason === 'io server disconnect') {
        // Server forcefully disconnected — don't auto-reconnect
        setSocketReady(false);
      }
    });

    socket.on('connect_error', (err) => {
      // Only log — never redirect or clear auth tokens
      console.warn('⚠️ Socket connection error (non-critical):', err.message);
      setConnected(false);
      // If auth error, stop retrying silently
      if (err.message === 'Authentication required' || err.message === 'Invalid token' || err.message === 'User not found') {
        socket.disconnect();
        setSocketReady(false);
      }
    });

    socket.on('reconnect_failed', () => {
      console.warn('⚠️ Socket reconnection failed after max attempts');
      setConnected(false);
      setSocketReady(false);
    });

    socketRef.current = socket;
  }, []);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setConnected(false);
    setSocketReady(false);
  }, []);

  useEffect(() => {
    // Wait for auth to finish loading before connecting socket
    if (loading) return;

    if (user) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      // On unmount only — not on every re-render
    };
  }, [user, loading, connect, disconnect]);

  // Cleanup on full unmount
  useEffect(() => {
    return () => disconnect();
  }, []);

  const emit = useCallback((event, data) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(event, data);
    } else {
      console.warn(`Socket not connected — cannot emit "${event}"`);
    }
  }, []);

  const on = useCallback((event, cb) => {
    socketRef.current?.on(event, cb);
  }, []);

  const off = useCallback((event, cb) => {
    socketRef.current?.off(event, cb);
  }, []);

  return (
    <SocketContext.Provider value={{
      socket: socketRef.current,
      connected,
      socketReady,
      emit,
      on,
      off,
      reconnect: connect,
    }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
