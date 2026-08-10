import io from 'socket.io-client';
import { API_BASE } from '../../config';
import { storage } from '../utils/storage';

let socket = null;

export const initSocket = async () => {
  if (!socket) {
    const token = await storage.getItem('token');
    socket = io(API_BASE, {
      auth: { token },
      transports: ['websocket'],
      autoConnect: true,
    });
  }
  return socket;
};

export const getSocket = () => socket;
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};