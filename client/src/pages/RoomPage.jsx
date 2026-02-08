import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import Button from '../components/ui/Button';
import { useAuthStore } from '../store/useAuthStore';
import { useRoomStore } from '../store/useRoomStore';

// Access environment variables
const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const RoomPage = () => {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const { token, user } = useAuthStore();
    const { 
        socketId, setSocketId, setIsConnected, 
        addPeer, removePeer, peers,
        isMuted, isVideoOff, toggleMute, toggleVideo,
        chatMessages, addChatMessage
    } = useRoomStore();

    const [socket, setSocket] = useState(null);
    const [messageInput, setMessageInput] = useState('');

    useEffect(() => {
        // Initialize Socket.io connection
        const newSocket = io(SOCKET_URL, {
            auth: { token },
            transports: ['websocket'],
        });

        newSocket.on('connect', () => {
            console.log('Connected to socket server');
            setIsConnected(true);
            setSocketId(newSocket.id);
            
            // Join Room
            newSocket.emit('join-room', { roomId }, (response) => {
                if (response.error) {
                    console.error("Failed to join room:", response.error);
                    alert("Failed to join room: " + response.error);
                    navigate('/');
                } else {
                    console.log("Joined room successfully", response);
                }
            });
        });

        newSocket.on('new-peer', (data) => {
            console.log('New peer joined:', data);
            addPeer(data.peerId, data.peerInfo);
        });

        newSocket.on('peer-left', (data) => {
            console.log('Peer left:', data);
            removePeer(data.peerId);
        });

        newSocket.on('chat-message', (data) => {
            addChatMessage(data);
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
            setIsConnected(false);
        };
    }, [roomId, token]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (messageInput.trim() && socket) {
            socket.emit('chat-message', { roomId, message: messageInput });
            setMessageInput('');
        }
    };

    return (
        <div className="h-screen bg-gray-950 text-white flex flex-col">
            {/* Header */}
            <header className="h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-4">
                <div className="flex items-center gap-2">
                    <span className="font-bold">Meet</span>
                    <span className="text-gray-500">/</span>
                    <span className="text-sm font-mono text-gray-300">{roomId}</span>
                </div>
                <Button variant="danger" size="sm" onClick={() => navigate('/')}>Leave</Button>
            </header>

            <div className="flex-1 flex overflow-hidden">
                {/* Main Content (Video Grid) */}
                <div className="flex-1 p-4 flex flex-col gap-4">
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {/* Local User Mock */}
                        <div className="relative bg-gray-800 rounded-lg overflow-hidden aspect-video flex items-center justify-center group border border-blue-500/50">
                            <div className="text-center">
                                <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-2">
                                    {user?.name?.[0]}
                                </div>
                                <span className="text-sm font-medium">You {isMuted && '(Muted)'}</span>
                            </div>
                            {/* Overlay Controls */}
                            <div className="absolute bottom-2 left-2 text-xs bg-black/50 px-2 py-1 rounded">
                                {user?.name} (Me)
                            </div>
                        </div>

                        {/* Remote Peers Mocks */}
                        {Object.values(peers).map((peer) => (
                            <div key={peer.id} className="relative bg-gray-800 rounded-lg overflow-hidden aspect-video flex items-center justify-center">
                                <div className="text-center">
                                    <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-2">
                                        {peer.name?.[0]}
                                    </div>
                                    <span className="text-sm font-medium">{peer.name}</span>
                                </div>
                                <div className="absolute bottom-2 left-2 text-xs bg-black/50 px-2 py-1 rounded">
                                    {peer.name}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Control Bar */}
                    <div className="h-16 bg-gray-900 rounded-xl flex items-center justify-center gap-4">
                        <Button 
                            variant={isMuted ? 'danger' : 'secondary'} 
                            onClick={toggleMute}
                            className="rounded-full w-12 h-12 p-0 flex items-center justify-center"
                        >
                            {isMuted ? '🔇' : '🎤'}
                        </Button>
                        <Button 
                            variant={isVideoOff ? 'danger' : 'secondary'} 
                            onClick={toggleVideo}
                            className="rounded-full w-12 h-12 p-0 flex items-center justify-center"
                        >
                            {isVideoOff ? '📷' : '📹'}
                        </Button>
                    </div>
                </div>

                {/* Chat Sidebar */}
                <div className="w-80 bg-gray-900 border-l border-gray-800 flex flex-col">
                    <div className="p-4 border-b border-gray-800">
                        <h3 className="font-semibold">Chat</h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {chatMessages.map((msg, i) => (
                            <div key={i} className="flex flex-col">
                                <div className="flex items-baseline justify-between">
                                    <span className="text-sm font-medium text-blue-400">{msg.senderName}</span>
                                    <span className="text-xs text-gray-500">{new Date(msg.timestamp).toLocaleTimeString()}</span>
                                </div>
                                <p className="text-sm text-gray-300 mt-1">{msg.text}</p>
                            </div>
                        ))}
                    </div>
                    <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-800 flex gap-2">
                        <Input 
                            value={messageInput} 
                            onChange={(e) => setMessageInput(e.target.value)} 
                            placeholder="Type a message..."
                            className="flex-1"
                        />
                        <Button type="submit" size="sm" disabled={!messageInput.trim()}>Send</Button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default RoomPage;
