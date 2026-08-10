require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const connectDB = require('./config/db');
const messageRoutes = require('./routes/messageRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const socketManager = require('./services/socketManager');

const app = express();
const server = http.createServer(app);

// Socket.io with CORS
const io = require('socket.io')(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/messages', messageRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// Socket.io with JWT authentication
socketManager(io);

const PORT = parseInt(process.env.PORT, 10) || 5000;

const findFreePort = (startPort) => new Promise((resolve, reject) => {
  const tester = http.createServer();

  tester.on('error', (err) => {
    tester.close();
    if (err.code === 'EADDRINUSE') {
      resolve(findFreePort(startPort + 1));
    } else {
      reject(err);
    }
  });

  tester.listen(startPort, '0.0.0.0', () => {
    const { port } = tester.address();
    tester.close(() => resolve(port));
  });
});

const startServer = async () => {
  try {
    await connectDB();

    const desiredPort = PORT;
    let boundPort = desiredPort;

    try {
      await new Promise((resolve, reject) => {
        const onError = (err) => {
          server.removeListener('listening', onSuccess);
          reject(err);
        };
        const onSuccess = () => {
          server.removeListener('error', onError);
          resolve();
        };
        server.once('error', onError);
        server.once('listening', onSuccess);
        server.listen(desiredPort, '0.0.0.0');
      });
    } catch (error) {
      if (error.code !== 'EADDRINUSE') {
        throw error;
      }

      console.warn(`Port ${desiredPort} is already in use. Searching for a free port...`);
      boundPort = await findFreePort(desiredPort + 1);
      await new Promise((resolve) => server.listen(boundPort, '0.0.0.0', resolve));
    }

    console.log(`Server running on port ${boundPort}`);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();