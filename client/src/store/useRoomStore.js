import { create } from 'zustand';

// Simplified Room Store for Showcase
// In production, this manages WebRTC producers/consumers and complex media state.
export const useRoomStore = create((set, get) => ({
    isConnected: false,
    socketId: null,
    peers: {}, // Map of peerId -> peerInfo

    // UI State
    isMuted: false,
    isVideoOff: false,
    chatMessages: [],

    // Actions
    setIsConnected: (status) => set({ isConnected: status }),
    setSocketId: (id) => set({ socketId: id }),

    toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
    toggleVideo: () => set((state) => ({ isVideoOff: !state.isVideoOff })),

    addPeer: (peerId, peerInfo) => set((state) => ({
        peers: { ...state.peers, [peerId]: { ...peerInfo, isMuted: false, isVideoOff: false } }
    })),

    removePeer: (peerId) => set((state) => {
        const newPeers = { ...state.peers };
        delete newPeers[peerId];
        return { peers: newPeers };
    }),

    addChatMessage: (message) => set((state) => ({
        chatMessages: [...state.chatMessages, message]
    })),
}));
