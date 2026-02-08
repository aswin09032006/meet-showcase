import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuthStore } from '../store/useAuthStore';

const LobbyPage = () => {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();
    const [meetings, setMeetings] = useState([]);
    const [joinRoomId, setJoinRoomId] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchMeetings();
    }, []);

    const fetchMeetings = async () => {
        try {
            const { data } = await apiClient.get('/meetings');
            setMeetings(data);
        } catch (error) {
            console.error("Failed to fetch meetings", error);
        }
    };

    const handleCreateMeeting = async () => {
        setLoading(true);
        try {
            const { data } = await apiClient.post('/meetings', {
                title: 'New Instant Meeting',
                scheduledTime: new Date(Date.now() + 60000).toISOString() // 1 min from now
            });
            navigate(`/room/${data.roomId}`);
        } catch (error) {
            console.error("Failed to create meeting", error);
        } finally {
            setLoading(false);
        }
    };

    const handleJoinRoom = (e) => {
        e.preventDefault();
        if (joinRoomId.trim()) {
            navigate(`/room/${joinRoomId}`);
        }
    };

    return (
        <div className="min-h-screen bg-gray-950">
            {/* Navbar */}
            <nav className="bg-gray-900 border-b border-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center">
                            <span className="text-xl font-bold text-white">Meet</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-gray-300 text-sm">Hello, {user?.name}</span>
                            <Button variant="ghost" size="sm" onClick={logout}>Sign out</Button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Actions Panel */}
                    <div className="space-y-6">
                        <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                            <h2 className="text-xl font-semibold text-white mb-4">Start a Meeting</h2>
                            <p className="text-gray-400 mb-6">Create a new secure meeting room instantly.</p>
                            <Button 
                                onClick={handleCreateMeeting} 
                                isLoading={loading}
                                className="w-full sm:w-auto"
                            >
                                New Meeting
                            </Button>
                        </div>

                        <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                            <h2 className="text-xl font-semibold text-white mb-4">Join a Meeting</h2>
                            <form onSubmit={handleJoinRoom} className="flex gap-4">
                                <Input 
                                    placeholder="Enter meeting code" 
                                    value={joinRoomId}
                                    onChange={(e) => setJoinRoomId(e.target.value)}
                                    className="flex-1"
                                />
                                <Button type="submit" disabled={!joinRoomId}>Join</Button>
                            </form>
                        </div>
                    </div>

                    {/* Upcoming Meetings List */}
                    <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                        <h2 className="text-xl font-semibold text-white mb-4">Upcoming Meetings</h2>
                        {meetings.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                No upcoming meetings scheduled.
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {meetings.map((meeting) => (
                                    <div key={meeting._id} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                                        <div>
                                            <h3 className="font-medium text-white">{meeting.title}</h3>
                                            <p className="text-sm text-gray-400">
                                                {new Date(meeting.scheduledTime).toLocaleString()}
                                            </p>
                                        </div>
                                        <Button size="sm" variant="secondary" onClick={() => navigate(`/room/${meeting.roomId}`)}>
                                            Join
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default LobbyPage;
