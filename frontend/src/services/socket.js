import { io } from 'socket.io-client';
import logger from '../utils/logger';

const socket = io({
  transports: ['websocket', 'polling'],
});

socket.on('connect', () => logger.info('Socket conectado', socket.id));
socket.on('disconnect', (reason) => logger.warn('Socket desconectado', reason));
socket.on('connect_error', (err) => logger.error('Socket error de conexión', err.message));

export const joinRoom = (userId) => {
  logger.info('Uniéndose a sala', userId);
  socket.emit('join', userId);
};

export default socket;
