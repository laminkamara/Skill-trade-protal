import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { Platform } from 'react-native';
import * as Device from 'expo-device';

// Get API base URL (same logic as api.js)
const getApiBaseUrl = () => {
  if (__DEV__) {
    if (Platform.OS === 'web') {
      return 'http://localhost:5000';
    }
    
    if (Platform.OS === 'ios') {
      const isSimulator = !Device.isDevice;
      if (isSimulator) {
        return 'http://localhost:5000';
      }
      return 'http://10.98.153.187:5000';
    }
    
    if (Platform.OS === 'android') {
      return 'http://10.98.153.187:5000';
    }
    
    return 'http://10.98.153.187:5000';
  }
  return 'https://your-production-api.com';
};

const SocketContext = createContext(null);

export const SocketProvider = ({ children, userId }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!userId) {
      // Disconnect if no user
      if (socketRef.current) {
        socketRef.current.disconnect();
        setSocket(null);
        setIsConnected(false);
      }
      return;
    }

    // Initialize socket connection
    const socketUrl = getApiBaseUrl();
    console.log(`🔌 Connecting to Socket.io server: ${socketUrl}`);

    const newSocket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    newSocket.on('connect', () => {
      console.log('✅ Socket.io connected:', newSocket.id);
      setIsConnected(true);
      
      // Join with userId
      newSocket.emit('join', userId);
    });

    newSocket.on('disconnect', () => {
      console.log('❌ Socket.io disconnected');
      setIsConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('🔌 Socket.io connection error:', error.message);
      setIsConnected(false);
    });

    newSocket.on('reconnect', (attemptNumber) => {
      console.log(`🔄 Socket.io reconnected after ${attemptNumber} attempts`);
      setIsConnected(true);
      newSocket.emit('join', userId);
    });

    setSocket(newSocket);
    socketRef.current = newSocket;

    // Cleanup on unmount
    return () => {
      if (newSocket) {
        console.log('🔌 Disconnecting Socket.io');
        newSocket.disconnect();
      }
    };
  }, [userId]);

  const joinConversation = (conversationId) => {
    if (socket && conversationId) {
      socket.emit('join-conversation', conversationId);
      console.log(`💬 Joined conversation room: ${conversationId}`);
    }
  };

  const leaveConversation = (conversationId) => {
    if (socket && conversationId) {
      socket.emit('leave-conversation', conversationId);
      console.log(`👋 Left conversation room: ${conversationId}`);
    }
  };

  const value = {
    socket,
    isConnected,
    joinConversation,
    leaveConversation,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

