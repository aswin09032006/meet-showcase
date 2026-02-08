const jwt = require('jsonwebtoken');
const config = require('../config');
const logger = require('../utils/logger');
const { createRoomManager } = require('./roomManager');
const { registerChatHandlers } = require('./handlers/chat.handler');

// In a full production app, we would import other handlers here:
// const { registerMediaHandlers } = require('./handlers/media.handler');
// const { registerWhiteboardHandlers } = require('./handlers/whiteboard.handler');

const setupSocketHandlers = (io) => {
    const roomManager = createRoomManager(io);

    // Middleware: Authentication
    io.use((socket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) {
            return next(new Error('Authentication error: No token'));
        }
        try {
            const decoded = jwt.verify(token, config.jwtSecret);
            socket.user = decoded.user;
            next();
        } catch (err) {
            next(new Error('Authentication error: Invalid token'));
        }
    });

    io.on('connection', (socket) => {
        const sLogger = logger.child({ socketId: socket.id, userId: socket.user.id });
        sLogger.info('New client connected.');

        socket.on('join-room', async ({ roomId }, callback) => {
            try {
                // In production, we'd get a worker from the pool
                const { getWorker } = require('../mediasoup/worker');
                const worker = getWorker();

                // Get or create router (Mocked)
                const { router } = await roomManager.getRoomRouter(roomId, worker, socket.user.id);

                roomManager.addPeerToRoom(socket.id, roomId, {
                    userId: socket.user.id,
                    username: socket.user.username,
                    name: socket.user.name
                });

                socket.join(roomId);

                // Notify others
                socket.to(roomId).emit('new-peer', {
                    peerId: socket.id,
                    peerInfo: { userId: socket.user.id, name: socket.user.name }
                });

                callback({
                    rtpCapabilities: router.rtpCapabilities, // Mock capabilities
                });

            } catch (error) {
                sLogger.error(error, "Error joining room");
                callback({ error: error.message });
            }
        });

        socket.on('disconnect', () => {
            sLogger.info('Client disconnected.');
            const peer = roomManager.removePeer(socket.id);
            if (peer) {
                io.to(peer.roomId).emit('peer-left', { peerId: socket.id });
            }
        });

        // Register modular handlers
        registerChatHandlers(socket, io, roomManager);

        // Placeholder for other handlers
        // registerMediaHandlers(socket, roomManager);
    });
};

module.exports = { setupSocketHandlers };
