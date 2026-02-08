const config = require('../config');
const logger = require('../utils/logger');
const { EventEmitter } = require('events');

// Mock worker pool
const workers = [];

class MockRouter extends EventEmitter {
    constructor(id) {
        super();
        this.id = id || `router-${Date.now()}`;
        this.rtpCapabilities = { codecs: [] }; // Mock capabilities
    }

    async createWebRtcTransport() {
        return {
            id: `transport-${Date.now()}`,
            connect: async () => { },
            produce: async () => ({ id: `producer-${Date.now()}`, close: () => { } }),
            consume: async () => ({ id: `consumer-${Date.now()}`, close: () => { } }),
            close: () => { },
            on: (event, cb) => { },
        };
    }

    async createAudioLevelObserver() {
        return {
            on: (event, cb) => { },
            close: () => { },
        };
    }

    close() {
        this.emit('close');
    }
}

class MockWorker extends EventEmitter {
    constructor(id) {
        super();
        this.pid = `mock-pid-${id}`;
        this.id = id;
    }

    async createRouter() {
        return new MockRouter();
    }

    close() {
        this.emit('died');
    }
}

const setupWorkers = async () => {
    logger.info(`[MOCK] Attempting to run ${config.mediasoup.numWorkers} mediasoup workers.`);

    for (let i = 0; i < config.mediasoup.numWorkers; i++) {
        workers.push(new MockWorker(i));
        logger.info(`[MOCK] mediasoup worker created with pid mock-pid-${i}`);
    }

    logger.info(`[MOCK] Successfully created and initialized ${workers.length} mediasoup workers.`);
};

const getWorker = () => {
    if (workers.length === 0) {
        // Auto-initialize if strict mode isn't required specifically for tests
        // But for this showcase, we assume setupWorkers is called.
        // If not, we can throw or return a dummy.
        if (process.env.NODE_ENV === 'test') throw new Error("Worker pool empty");
        return new MockWorker(999);
    }
    return workers[0];
};

module.exports = { setupWorkers, getWorker, workers };
