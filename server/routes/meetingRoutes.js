const express = require('express');
const router = express.Router();
const authMiddleware = require('../utils/auth.middleware');
const ScheduledMeeting = require('../models/ScheduledMeeting');
const MeetingLog = require('../models/MeetingLog');
const logger = require('../utils/logger');

// Helper to generate a unique room ID
const generateRoomId = () => {
    const adjectives = ['daily', 'team', 'weekly', 'project', 'agile', 'sprint'];
    const nouns = ['sync', 'huddle', 'review', 'briefing', 'standup', 'connect'];
    const num = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${adjectives[Math.floor(Math.random() * adjectives.length)]}-${nouns[Math.floor(Math.random() * nouns.length)]}-${num}`;
};

// @route   POST api/meetings
router.post('/', authMiddleware, async (req, res) => {
    const { title, scheduledTime } = req.body;

    if (!scheduledTime || new Date(scheduledTime) < new Date()) {
        return res.status(400).json({ msg: 'Please provide a valid future date and time.' });
    }

    try {
        let roomId;
        let isUnique = false;
        // Ensure the generated roomId is unique
        while (!isUnique) {
            roomId = generateRoomId();
            const existingMeeting = await ScheduledMeeting.findOne({ roomId });
            if (!existingMeeting) {
                isUnique = true;
            }
        }

        const newMeeting = new ScheduledMeeting({
            title: title || 'Untitled Meeting',
            scheduledTime,
            roomId,
            creator: req.user.id,
        });

        const meeting = await newMeeting.save();
        logger.info({ userId: req.user.id, meetingId: meeting.id }, 'New meeting scheduled.');
        res.status(201).json(meeting);

    } catch (err) {
        logger.error(err, 'Server error while scheduling meeting.');
        res.status(500).send('Server Error');
    }
});

// @route   GET api/meetings
router.get('/', authMiddleware, async (req, res) => {
    try {
        const meetings = await ScheduledMeeting.find({
            creator: req.user.id,
            scheduledTime: { $gte: new Date() }
        }).sort({ scheduledTime: 'asc' });

        res.json(meetings);
    } catch (err) {
        logger.error(err, "Server error fetching user's meetings.");
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/meetings/:id
router.put('/:id', authMiddleware, async (req, res) => {
    const { title, scheduledTime } = req.body;

    if (!scheduledTime || new Date(scheduledTime) < new Date()) {
        return res.status(400).json({ msg: 'Please provide a valid future date and time.' });
    }

    try {
        let meeting = await ScheduledMeeting.findById(req.params.id);

        if (!meeting) {
            return res.status(404).json({ msg: 'Meeting not found.' });
        }

        // Authorization check
        if (meeting.creator.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized.' });
        }

        const updatedMeetingFields = {
            title: title || 'Untitled Meeting',
            scheduledTime,
        };

        meeting = await ScheduledMeeting.findByIdAndUpdate(
            req.params.id,
            { $set: updatedMeetingFields },
            { new: true }
        );

        logger.info({ userId: req.user.id, meetingId: meeting.id }, 'Scheduled meeting updated.');
        res.json(meeting);

    } catch (err) {
        logger.error(err, 'Server error while updating meeting.');
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/meetings/:id
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        let meeting = await ScheduledMeeting.findById(req.params.id);

        if (!meeting) {
            return res.status(404).json({ msg: 'Meeting not found.' });
        }

        if (meeting.creator.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized.' });
        }

        await ScheduledMeeting.findByIdAndDelete(req.params.id);

        logger.info({ userId: req.user.id, meetingId: req.params.id }, 'Scheduled meeting deleted.');
        res.json({ msg: 'Meeting successfully deleted.' });

    } catch (err) {
        logger.error(err, 'Server error while deleting meeting.');
        res.status(500).send('Server Error');
    }
});

module.exports = router;
