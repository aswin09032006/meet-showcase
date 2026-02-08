const { randomUUID } = require('crypto');
const config = require('../config');
const logger = require('../utils/logger');
const MeetingLog = require('../models/MeetingLog');

// In-memory state storage (Replaced Redis in this showcase for simplicity)
const rooms = {};
const peers = {};
const liveObjects = {
    routers: {},
    transports: {},
    producers: {},
    consumers: {},
};

let ioInstance;

const createRoomManager = (io) => {
    logger.info('Room Manager initialized.');
    ioInstance = io;

    const getRoomInfo = (roomId) => rooms[roomId];
    const getPeer = (socketId) => peers[socketId];

    const getPeersInRoom = (roomId) => {
        const room = rooms[roomId];
        return room ? Array.from(room.peers).map(id => peers[id]) : [];
    };

    const findPeerByUserId = (roomId, userId) => {
        return getPeersInRoom(roomId).find(p => p.userId === userId);
    };

    const getRoomRouter = async (roomId, worker, permanentOwnerId, initialSettings = {}) => {
        let room = rooms[roomId];
        const rLogger = logger.child({ roomId });

        if (!room) {
            rLogger.info(`Creating new room state.`);
            // MOCK: Creating a router using the mock worker
            const router = await worker.createRouter({ mediaCodecs: config.mediasoup.router.mediaCodecs });

            // Initialize room state
            rooms[roomId] = {
                createdAt: Date.now(),
                permanentOwnerId: permanentOwnerId,
                ownerId: null,
                peers: new Set(),
                waitingPeers: new Map(),
                chatMessages: [],
                settings: { privacyMode: false, ...initialSettings },
                workerPid: worker.pid,
            };

            // Store the router (mock)
            liveObjects.routers[roomId] = router;

            return { router };
        }

        return { router: liveObjects.routers[roomId] };
    };

    const addPeerToRoom = (socketId, roomId, peerInfo) => {
        const room = rooms[roomId];
        if (!room) throw new Error(`Room ${roomId} does not exist.`);

        room.peers.add(socketId);
        peers[socketId] = {
            id: socketId,
            userId: peerInfo.userId,
            roomId,
            username: peerInfo.username,
            name: peerInfo.name,
        };

        // Determine owner
        if (!room.ownerId) {
            if (peerInfo.userId === room.permanentOwnerId.toString()) {
                room.ownerId = socketId;
            } else if (room.peers.size === 1) {
                room.ownerId = socketId; // First joiner is temp owner
            }
        }

        // Log join
        logger.info({ roomId, userId: peerInfo.userId }, 'Peer joined room.');

        // Example: Async log to DB (Fire and forget)
        MeetingLog.create({
            roomId,
            userId: peerInfo.userId,
            username: peerInfo.username,
            name: peerInfo.name,
            eventType: 'join'
        }).catch(e => logger.error(e, 'Failed to log join'));
    };

    const removePeer = (socketId) => {
        const peer = peers[socketId];
        if (!peer) return null;

        const room = rooms[peer.roomId];
        if (room) {
            room.peers.delete(socketId);
            if (room.peers.size === 0) {
                // Cleanup room if empty (with delay in production)
                delete rooms[peer.roomId];
                delete liveObjects.routers[peer.roomId];
                logger.info({ roomId: peer.roomId }, 'Room empty, cleaned up.');
            } else if (room.ownerId === socketId) {
                // Reassign owner
                room.ownerId = Array.from(room.peers)[0];
            }
        }
        delete peers[socketId];
        return peer;
    };

    const addChatMessage = (roomId, message) => {
        const room = rooms[roomId];
        if (room) {
            room.chatMessages.push(message);
            if (room.chatMessages.length > 200) room.chatMessages.shift();
            return room.chatMessages;
        }
        return null;
    };

    return {
        getRoomRouter, addPeerToRoom, removePeer, getRoomInfo, getPeer, getPeersInRoom, findPeerByUserId, addChatMessage
    };
};

module.exports = { createRoomManager };
