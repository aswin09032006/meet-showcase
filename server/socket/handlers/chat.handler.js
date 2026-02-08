const logger = require('../../utils/logger');

const registerChatHandlers = (socket, io, roomManager) => {
    socket.on('chat-message', (data) => {
        const { roomId, message } = data;
        const msg = {
            senderId: socket.user.id,
            text: message,
            timestamp: new Date(),
            senderName: socket.user.name
        };

        roomManager.addChatMessage(roomId, msg);
        io.to(roomId).emit('chat-message', msg);

        logger.debug({ roomId, senderId: socket.user.id }, 'Chat message broadcasted.');
    });
};

module.exports = { registerChatHandlers };
