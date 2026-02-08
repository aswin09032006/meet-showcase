const os = require('os');
require('dotenv').config();
const logger = require('./utils/logger');

const config = {
    // Server settings
    listenIp: process.env.LISTEN_IP || '0.0.0.0',
    listenPort: process.env.PORT || 5000,

    corsOrigin: process.env.CORS_ORIGIN
        ? process.env.CORS_ORIGIN.split(',')
        : ['http://localhost:5173', 'http://localhost:3000'],

    // Database & Auth
    mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/meet_showcase',
    jwtSecret: process.env.JWT_SECRET || 'dev_secret_key',

    // Mediasoup settings (Mocked for Showcase)
    mediasoup: {
        // In production, we use actual CPU count
        numWorkers: 2,

        worker: {
            rtcMinPort: 40000,
            rtcMaxPort: 49999,
            logLevel: 'warn',
            logTags: ['info', 'ice', 'dtls', 'rtp', 'srtp', 'rtcp'],
        },

        router: {
            mediaCodecs: [
                {
                    kind: 'audio',
                    mimeType: 'audio/opus',
                    clockRate: 48000,
                    channels: 2,
                },
                {
                    kind: 'video',
                    mimeType: 'video/VP8',
                    clockRate: 90000,
                    parameters: { 'x-google-start-bitrate': 1000 },
                }
            ],
        },

        webRtcTransport: {
            listenIps: [
                {
                    ip: process.env.WEBRTC_LISTEN_IP || '0.0.0.0',
                    announcedIp: process.env.ANNOUNCED_IP || '127.0.0.1',
                },
            ],
            // TURN servers would be configured here for production
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
            ],
        },
    },
};

module.exports = config;
