const mongoose = require('mongoose');

const ScheduledMeetingSchema = new mongoose.Schema({
    title: {
        type: String,
        trim: true,
        default: 'Untitled Meeting'
    },
    roomId: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    scheduledTime: {
        type: Date,
        required: true,
    },
    creator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, {
    timestamps: true
});

module.exports = mongoose.model('ScheduledMeeting', ScheduledMeetingSchema);
