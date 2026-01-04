import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NotificationService from '../services/NotificationService';
import api from '../services/api';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [requests, setRequests] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [allRequests, setAllRequests] = useState([]);
  const [stats, setStats] = useState({ totalUsers: 0, pendingRequests: 0, activeJobs: 0 });
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load initial data
  useEffect(() => {
    initializeApp();
  }, []);

  // Load data when user logs in
  useEffect(() => {
    if (currentUser) {
      loadUserData();
    }
  }, [currentUser]);

  const initializeApp = async () => {
    try {
      setLoading(true);
      
      // Load saved user session
      const savedUser = await AsyncStorage.getItem('currentUser');
      const savedRole = await AsyncStorage.getItem('userRole');
      
      if (savedUser && savedRole) {
        const user = JSON.parse(savedUser);
        setCurrentUser(user);
        setUserRole(savedRole);
      }

      // Load categories (available to all)
      await loadCategories();
      
      setLoading(false);
    } catch (error) {
      console.error('Error initializing app:', error);
      setError('Failed to initialize app');
      setLoading(false);
    }
  };

  const loadUserData = async () => {
    if (!currentUser) return;

    try {
      setLoading(true);
      
      if (userRole === 'customer') {
        await loadCustomerData();
      } else if (userRole === 'worker') {
        await loadWorkerData();
      } else if (userRole === 'admin') {
        await loadAdminData();
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error loading user data:', error);
      setError('Failed to load data');
      setLoading(false);
    }
  };

  const loadCustomerData = async () => {
    try {
      // Load requests
      try {
        const requestsRes = await api.getCustomerRequests(currentUser.id, 'all');
        if (requestsRes.success) {
          setRequests(requestsRes.requests || []);
        }
      } catch (error) {
        console.warn('Could not load requests:', error.message);
        setRequests([]);
      }

      // Load conversations
      try {
        const conversationsRes = await api.getUserConversations(currentUser.id);
        if (conversationsRes.success) {
          setChats(conversationsRes.conversations || []);
        }
      } catch (error) {
        console.warn('Could not load conversations:', error.message);
        setChats([]);
      }
    } catch (error) {
      console.error('Error loading customer data:', error);
    }
  };

  const loadWorkerData = async () => {
    try {
      // Load jobs
      try {
        const jobsRes = await api.getWorkerJobs(currentUser.id, 'all');
        if (jobsRes.success) {
          setJobs(jobsRes.jobs || []);
        }
      } catch (error) {
        console.warn('Could not load jobs:', error.message);
        setJobs([]);
      }

      // Load conversations
      try {
        const conversationsRes = await api.getUserConversations(currentUser.id);
        if (conversationsRes.success) {
          setChats(conversationsRes.conversations || []);
        }
      } catch (error) {
        console.warn('Could not load conversations:', error.message);
        setChats([]);
      }
    } catch (error) {
      console.error('Error loading worker data:', error);
    }
  };

  const loadAdminData = async () => {
    try {
      // Load all users
      try {
        const usersRes = await api.getAdminUsers();
        if (usersRes.success) {
          setAllUsers(usersRes.users || []);
        }
      } catch (error) {
        console.warn('Could not load users:', error.message);
        setAllUsers([]);
      }

      // Load all requests
      try {
        const requestsRes = await api.getAdminRequests();
        if (requestsRes.success) {
          setAllRequests(requestsRes.requests || []);
        }
      } catch (error) {
        console.warn('Could not load requests:', error.message);
        setAllRequests([]);
      }

      // Load stats
      try {
        const statsRes = await api.getAdminStats();
        if (statsRes.success) {
          setStats(statsRes.stats || { totalUsers: 0, pendingRequests: 0, activeJobs: 0 });
        }
      } catch (error) {
        console.warn('Could not load stats:', error.message);
        setStats({ totalUsers: 0, pendingRequests: 0, activeJobs: 0 });
      }
    } catch (error) {
      console.error('Error loading admin data:', error);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await api.getCategories();
      if (res.success) {
        setCategories(res.categories || []);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.login(email, password);
      
      if (response.success) {
        const user = response.user;
        // Ensure profileComplete and portfolioLink are included
        const userWithProfile = {
          ...user,
          profileComplete: user.profileComplete !== false,
          portfolioLink: user.portfolioLink || null
        };
        setCurrentUser(userWithProfile);
        setUserRole(user.role);
        
        // Save to AsyncStorage
        await AsyncStorage.multiSet([
          ['currentUser', JSON.stringify(userWithProfile)],
          ['userRole', user.role],
        ]);

        // Load user-specific data
        await loadUserData();
        
        // Check if profile needs setup (for customers and workers)
        const needsProfileSetup = (user.role === 'customer' || user.role === 'worker') && 
                                  (user.profileComplete === false || user.profileComplete === null);
        
        setLoading(false);
        return { 
          success: true, 
          role: user.role,
          needsProfileSetup: needsProfileSetup
        };
      } else {
        setLoading(false);
        return { success: false, error: response.error || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      setLoading(false);
      return { success: false, error: error.message || 'Login failed' };
    }
  };

  const logout = async () => {
    try {
      setCurrentUser(null);
      setUserRole(null);
      setRequests([]);
      setJobs([]);
      setAllUsers([]);
      setAllRequests([]);
      setChats([]);
      setMessages({});
      
      await AsyncStorage.multiRemove(['currentUser', 'userRole']);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const registerUser = async (userData) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.register({
        fullName: userData.fullName,
        email: userData.email,
        phone: userData.phone,
        password: userData.password,
        role: userData.role,
      });

      if (response.success) {
        setLoading(false);
        return { success: true, userId: response.userId };
      } else {
        setLoading(false);
        return { success: false, error: response.error || 'Registration failed' };
      }
    } catch (error) {
      console.error('Registration error:', error);
      setLoading(false);
      return { success: false, error: error.message || 'Registration failed' };
    }
  };

  const addRequest = async (newRequest) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.createRequest({
        customerId: currentUser.id,
        serviceType: newRequest.serviceType,
        categoryId: newRequest.categoryId,
        date: newRequest.date,
        time: newRequest.time,
        location: newRequest.location,
        description: newRequest.description,
      });

      if (response.success) {
        // Reload requests
        if (userRole === 'customer') {
          await loadCustomerData();
        } else if (userRole === 'admin') {
          await loadAdminData();
        }
        
        setLoading(false);
        return { success: true, requestId: response.requestId };
      } else {
        setLoading(false);
        return { success: false, error: response.error || 'Failed to create request' };
      }
    } catch (error) {
      console.error('Add request error:', error);
      setLoading(false);
      return { success: false, error: error.message || 'Failed to create request' };
    }
  };

  const assignWorker = async (requestId, worker) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.assignWorker(requestId, worker.id);

      if (response.success) {
        // Reload admin data
        await loadAdminData();
        
        // If customer, reload their requests too
        if (userRole === 'customer') {
          await loadCustomerData();
        }
        
        setLoading(false);
        return { success: true };
      } else {
        setLoading(false);
        return { success: false, error: response.error || 'Failed to assign worker' };
      }
    } catch (error) {
      console.error('Assign worker error:', error);
      setLoading(false);
      return { success: false, error: error.message || 'Failed to assign worker' };
    }
  };

  const cancelRequest = async (requestId) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.cancelRequest(requestId);

      if (response.success) {
        // Reload data
        if (userRole === 'customer') {
          await loadCustomerData();
        } else if (userRole === 'admin') {
          await loadAdminData();
        }
        
        setLoading(false);
        return { success: true };
      } else {
        setLoading(false);
        return { success: false, error: response.error || 'Failed to cancel request' };
      }
    } catch (error) {
      console.error('Cancel request error:', error);
      setLoading(false);
      return { success: false, error: error.message || 'Failed to cancel request' };
    }
  };

  const completeJob = async (jobId) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.completeJob(jobId);

      if (response.success) {
        // Reload worker data
        await loadWorkerData();
        
        // If admin, reload admin data
        if (userRole === 'admin') {
          await loadAdminData();
        }
        
        setLoading(false);
        return { success: true };
      } else {
        setLoading(false);
        return { success: false, error: response.error || 'Failed to complete job' };
      }
    } catch (error) {
      console.error('Complete job error:', error);
      setLoading(false);
      return { success: false, error: error.message || 'Failed to complete job' };
    }
  };

  const submitRating = async (requestId, rating, comment) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.submitRating(requestId, rating, comment);

      if (response.success) {
        // Reload customer data
        await loadCustomerData();
        
        setLoading(false);
        return { success: true };
      } else {
        setLoading(false);
        return { success: false, error: response.error || 'Failed to submit rating' };
      }
    } catch (error) {
      console.error('Submit rating error:', error);
      setLoading(false);
      return { success: false, error: error.message || 'Failed to submit rating' };
    }
  };

  const updateProfile = async (updates) => {
    if (!currentUser) return { success: false, error: 'No user logged in' };

    try {
      setLoading(true);
      setError(null);

      const response = await api.updateUser(currentUser.id, updates);

      if (response.success) {
        // Ensure profileComplete and portfolioLink are included
        const updatedUser = {
          ...response.user,
          profileComplete: response.user.profileComplete !== false,
          portfolioLink: response.user.portfolioLink || null
        };
        setCurrentUser(updatedUser);
        await AsyncStorage.setItem('currentUser', JSON.stringify(updatedUser));
        
        // Reload admin data if admin
        if (userRole === 'admin') {
          await loadAdminData();
        }
        
        // Reload user data to get updated status
        await loadUserData();
        
        setLoading(false);
        return { success: true, user: updatedUser };
      } else {
        setLoading(false);
        return { success: false, error: response.error || 'Failed to update profile' };
      }
    } catch (error) {
      console.error('Update profile error:', error);
      setLoading(false);
      return { success: false, error: error.message || 'Failed to update profile' };
    }
  };

  const verifyWorker = async (userId) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.verifyWorker(userId);

      if (response.success) {
        await loadAdminData();
        setLoading(false);
        return { success: true };
      } else {
        setLoading(false);
        return { success: false, error: response.error || 'Failed to verify worker' };
      }
    } catch (error) {
      console.error('Verify worker error:', error);
      setLoading(false);
      return { success: false, error: error.message || 'Failed to verify worker' };
    }
  };

  const rejectWorker = async (userId, reason) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.rejectWorker(userId, reason);

      if (response.success) {
        await loadAdminData();
        setLoading(false);
        return { success: true };
      } else {
        setLoading(false);
        return { success: false, error: response.error || 'Failed to reject worker' };
      }
    } catch (error) {
      console.error('Reject worker error:', error);
      setLoading(false);
      return { success: false, error: error.message || 'Failed to reject worker' };
    }
  };

  const blockUser = async (userId) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.blockUser(userId);

      if (response.success) {
        await loadAdminData();
        setLoading(false);
        return { success: true };
      } else {
        setLoading(false);
        return { success: false, error: response.error || 'Failed to update user status' };
      }
    } catch (error) {
      console.error('Block user error:', error);
      setLoading(false);
      return { success: false, error: error.message || 'Failed to update user status' };
    }
  };

  // Enhanced message functions
  const getMessages = async (conversationId) => {
    try {
      // Check cache first
      if (messages[conversationId] && Array.isArray(messages[conversationId])) {
        return messages[conversationId];
      }

      // Fetch from API
      const response = await api.getMessages(conversationId);
      if (response.success && response.messages) {
        const formattedMessages = response.messages.map(msg => ({
          id: msg.id,
          text: msg.text || msg.message_text,
          time: msg.time || (msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''),
          isFromWorker: msg.isFromWorker || msg.is_from_worker,
          messageType: msg.messageType || msg.message_type || 'text',
          fileUrl: msg.fileUrl || msg.file_url,
          fileName: msg.fileName || msg.file_name,
        }));

        setMessages(prev => ({
          ...prev,
          [conversationId]: formattedMessages,
        }));

        return formattedMessages;
      }
      return [];
    } catch (error) {
      console.error('Get messages error:', error);
      return messages[conversationId] || [];
    }
  };

  const sendMessage = async (text, conversationId, isFromWorker, messageType = 'text', fileUrl = null, fileName = null) => {
    try {
      if (!currentUser) return null;

      // Get or create conversation
      let conversation = chats.find(c => c.id === conversationId);
      
      // If no conversation, try to get from route params or create
      if (!conversation && conversationId !== 'default') {
        // Try to get conversation from API
        try {
          const convRes = await api.getMessages(conversationId);
          if (convRes.success) {
            // Conversation exists, use it
            conversation = { id: conversationId };
          }
        } catch (error) {
          console.log('Conversation not found, will be created on first message');
        }
      }

      // For now, if we have a requestId, we need customer/worker IDs
      // This will be handled by the screen passing proper IDs
      const senderId = currentUser.id;
      
      // We need receiver ID - this should come from route params
      // For now, return null if we can't determine receiver
      if (!conversation) {
        console.warn('Cannot send message: conversation not found');
        return null;
      }

      const response = await api.sendMessage({
        conversationId,
        senderId,
        receiverId: senderId, // This should be passed from screen
        messageText: text,
        messageType,
        fileUrl,
        fileName,
      });

      if (response.success) {
        // Reload messages
        await getMessages(conversationId);
        
        // Reload conversations to update last message
        if (userRole === 'customer' || userRole === 'worker') {
          await loadUserData();
        }

        return response;
      }
      return null;
    } catch (error) {
      console.error('Send message error:', error);
      return null;
    }
  };

  const addMessageToChat = async (conversationId, text, isFromWorker, messageType = 'text', fileUrl = null, fileName = null) => {
    try {
      if (!currentUser) return null;

      const senderId = currentUser.id;
      
      // Get conversation to find receiver
      let conversation = chats.find(c => c.id === conversationId);
      
      // If not in local state, try to get from API
      if (!conversation) {
        try {
          // Try to get conversation details
          const convsRes = await api.getUserConversations(currentUser.id);
          if (convsRes.success) {
            conversation = convsRes.conversations.find(c => c.id === conversationId);
          }
        } catch (error) {
          console.warn('Cannot find conversation:', error);
        }
      }

      // Determine receiver ID from conversation
      let receiverId = null;
      if (conversation) {
        if (userRole === 'customer') {
          receiverId = conversation.workerId || conversation.worker_id;
        } else if (userRole === 'worker') {
          receiverId = conversation.customerId || conversation.customer_id;
        }
      }

      if (!receiverId) {
        console.warn('Cannot determine receiver ID');
        return null;
      }

      const response = await api.sendMessage({
        conversationId,
        senderId,
        receiverId,
        messageText: text,
        messageType,
        fileUrl,
        fileName,
      });

      if (response.success) {
        // Reload messages
        await getMessages(conversationId);
        
        // Reload conversations
        await loadUserData();

        return response;
      }
      return null;
    } catch (error) {
      console.error('Add message to chat error:', error);
      return null;
    }
  };

  const value = {
    currentUser,
    userRole,
    requests,
    jobs,
    allUsers,
    allRequests,
    stats,
    chats,
    messages,
    categories,
    loading,
    error,
    login,
    logout,
    registerUser,
    addRequest,
    assignWorker,
    submitRating,
    sendMessage,
    getMessages,
    addMessageToChat,
    verifyWorker,
    rejectWorker,
    blockUser,
    completeJob,
    updateProfile,
    cancelRequest,
    loadUserData,
    loadCategories,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
