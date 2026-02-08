const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');
const config = require('./config');
const logger = require('./utils/logger');
const { setupWorkers } = require('./mediasoup/worker');
const { setupSocketHandlers } = require('./socket/socketHandler');
const authRoutes = require('./routes/authRoutes');
const meetingRoutes = require('./routes/meetingRoutes');

const app = express();

// --- Middleware ---
const corsOptions = {
    origin: config.corsOrigin,
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true,
    optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));
app.use(express.json());

// --- Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/meetings', meetingRoutes);

// --- Health Check ---
app.get('/health', (req, res) => res.status(200).send('OK'));

// --- HTTP server ---
const server = http.createServer(app);

// --- MongoDB connection ---
logger.info('Connecting to MongoDB...');
// Note: In a real showcase, you might want to mock Mongoose too if you want it to run without DB.
// But mostly we assume a DB is available or we let it fail gracefully.
mongoose.connect(config.mongoUri)
    .then(() => logger.info('✅ MongoDB connected successfully.'))
    .catch(err => {
        logger.error(err, '❌ MongoDB connection error. (Ensure MongoDB is running)');
        // process.exit(1); // Don't exit in showcase mode to allow server to stay up for inspection
    });

// --- Mediasoup (Mock) Setup ---
logger.info('Setting up Mediasoup workers (Mock)...');
setupWorkers().then(() => {
    logger.info('✅ Mediasoup workers setup complete. Initializing Socket.IO...');
    const io = new Server(server, {
        cors: corsOptions,
    });

    setupSocketHandlers(io);
    logger.info('✅ Socket.IO handlers initialized.');

    server.listen(config.listenPort, config.listenIp, () => {
        logger.info(`🚀 Server running at: http://${config.listenIp}:${config.listenPort}`);
    });
}).catch(error => {
    logger.error(error, "❌ Fatal error during Mediasoup worker setup.");
});
