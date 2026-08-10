import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';
import { SOCKET_BASE } from '../config';

const SocketContext = createContext();

const normalizeOnlineUsers = (users = []) =>
  users.map((userEntry) => ({
    ...userEntry,
    _id: userEntry._id || userEntry.id,
    id: userEntry.id || userEntry._id,
  }));

export const SocketProvider = ({ children }) => {
  const { user, token } = useAuth();
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setIsConnected(false);
        setOnlineUsers([]);
      }
      return;
    }

    const setupSocket = () => {
      try {
        const socket = io(SOCKET_BASE, {
          transports: ['websocket'],
          auth: {
            token,
            userId: user?._id || user?.id
          }
        });

        socketRef.current = socket;

        socket.on('connect', () => {
          setIsConnected(true);
          console.log('🔌 Socket connected');
          socket.emit('register', {
            userId: user?._id || user?.id,
            user: {
              _id: user?._id || user?.id,
              displayName: user.displayName,
              username: user.username
            }
          });
        });

        socket.on('disconnect', () => {
          setIsConnected(false);
        });

        socket.on('onlineUsers', (users) => {
          const normalizedUsers = normalizeOnlineUsers(users || []);
          setOnlineUsers(normalizedUsers);
        });

        socket.on('error', (error) => {
          console.error('❌ Socket error:', error);
        });

        if (socket.connected) {
          setIsConnected(true);
        }
      } catch (error) {
        console.error('Failed to initialize socket:', error);
      }
    };

    setupSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [user]);

  const getSocketInstance = () => socketRef.current;

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, isConnected, onlineUsers, getSocket: getSocketInstance }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);