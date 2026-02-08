const mongoose = require('mongoose');

const MeetingLogSchema = new mongoose.Schema({
    roomId: {
        type: String,
        required: true,
        index: true,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    username: {
        type: String,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    eventType: {
        type: String,
        enum: ['join', 'leave'],
        required: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
    sessionDuration: { // in seconds
        type: Number,
    },
});

module.exports = mongoose.model('MeetingLog', MeetingLogSchema);
