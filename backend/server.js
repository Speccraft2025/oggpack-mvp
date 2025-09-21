const express = require('express');
const cors = require('cors');
const path = require('path');
const WebSocket = require('ws');
const http = require('http');
const { v4: uuidv4 } = require('uuid');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const creatorRoutes = require('./routes/creator');
const socialRoutes = require('./routes/social');
const concertRoutes = require('./routes/concert');

// Import models to initialize DB
require('./models/db');
const queries = require('./models/queries');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/creator', creatorRoutes);
app.use('/api/social', socialRoutes);
app.use('/api', concertRoutes);
app.use('/api/player', require('./routes/player'));

// WebSocket handling for concerts
const concertRooms = new Map();

// Authenticate WebSocket connection
const authenticateWS = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = queries.getUserById.get(decoded.userId);
    return user;
  } catch (error) {
    return null;
  }
};

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathParts = url.pathname.split('/');
  
  // Expect: /api/concerts/:id/ws
  if (pathParts.length >= 4 && pathParts[1] === 'api' && pathParts[2] === 'concerts' && pathParts[4] === 'ws') {
    const concertId = pathParts[3];
    const token = url.searchParams.get('token');
    
    const user = authenticateWS(token);
    if (!user) {
      ws.close(1008, 'Unauthorized');
      return;
    }

    // Add to concert room
    if (!concertRooms.has(concertId)) {
      concertRooms.set(concertId, new Set());
    }
    
    const room = concertRooms.get(concertId);
    const clientInfo = { ws, user, concertId };
    room.add(clientInfo);

    console.log(`👤 ${user.display_name} joined concert ${concertId}`);

    // Send join message to room
    const joinMessage = {
      type: 'user_joined',
      payload: {
        userId: user.id,
        displayName: user.display_name,
        timestamp: new Date().toISOString()
      }
    };
    
    room.forEach(client => {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(JSON.stringify(joinMessage));
      }
    });

    // Handle messages
    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data);
        const { type, payload } = message;

        switch (type) {
          case 'chat':
            const chatId = uuidv4();
            queries.createConcertChat.run(chatId, concertId, user.id, payload.message);
            
            const chatMessage = {
              type: 'chat',
              payload: {
                id: chatId,
                userId: user.id,
                displayName: user.display_name,
                message: payload.message,
                timestamp: new Date().toISOString()
              }
            };
            
            room.forEach(client => {
              if (client.ws.readyState === WebSocket.OPEN) {
                client.ws.send(JSON.stringify(chatMessage));
              }
            });
            break;

          case 'reaction':
            const reactionId = uuidv4();
            queries.createConcertReaction.run(reactionId, concertId, user.id, payload.reaction_type);
            
            const reactionMessage = {
              type: 'reaction',
              payload: {
                id: reactionId,
                userId: user.id,
                displayName: user.display_name,
                reaction_type: payload.reaction_type,
                timestamp: new Date().toISOString()
              }
            };
            
            room.forEach(client => {
              if (client.ws.readyState === WebSocket.OPEN) {
                client.ws.send(JSON.stringify(reactionMessage));
              }
            });
            break;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    // Handle disconnect
    ws.on('close', () => {
      room.delete(clientInfo);
      if (room.size === 0) {
        concertRooms.delete(concertId);
      }
      console.log(`👋 ${user.display_name} left concert ${concertId}`);
    });
  } else {
    ws.close(1008, 'Invalid endpoint');
  }
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📁 Uploads directory: ${path.join(__dirname, 'uploads')}`);
  console.log(`🎵 Ready for OggPack Studio!`);
});

module.exports = app;