import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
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
  
  // Track if we're currently loading to prevent concurrent calls
  const loadingRef = useRef(false);
  const lastLoadedUserIdRef = useRef(null);

  // Load initial data
  useEffect(() => {
    initializeApp();
  }, []);

  // Load data when user logs in (only when user ID changes, not on every user update)
  useEffect(() => {
    if (currentUser?.id && currentUser.id !== lastLoadedUserIdRef.current) {
      lastLoadedUserIdRef.current = currentUser.id;
      loadUserData();
    }
  }, [currentUser?.id, userRole]);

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

  const loadUserData = useCallback(async (showLoading = false) => {
    if (!currentUser || loadingRef.current) return;
    
    loadingRef.current = true;

    try {
      // Only show loading indicator if explicitly requested (e.g., on initial load)
      // Don't show it on refresh/focus to prevent flickering
      if (showLoading) {
        setLoading(true);
      }
      
      if (userRole === 'customer') {
        await loadCustomerData();
      } else if (userRole === 'worker') {
        await loadWorkerData();
      } else if (userRole === 'admin') {
        await loadAdminData();
      }
      
      if (showLoading) {
        setLoading(false);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      // Don't set error for network issues - allow app to continue with cached data
      if (!error.message?.includes('Cannot connect') && !error.message?.includes('Network')) {
        setError('Failed to load data');
      }
      if (showLoading) {
        setLoading(false);
      }
    } finally {
      loadingRef.current = false;
    }
  }, [currentUser, userRole]); // Only recreate if currentUser or userRole changes

  const loadCustomerData = async () => {
    try {
      // Load requests
      try {
        const requestsRes = await api.getCustomerRequests(currentUser.id, 'all');
        if (requestsRes.success) {
          setRequests(requestsRes.requests || []);
        }
      } catch (error) {
        // Only log non-network errors to avoid spam
        if (!error.message?.includes('Cannot connect') && !error.message?.includes('Network')) {
          console.warn('Could not load requests:', error.message);
        }
        // Keep existing requests instead of clearing on network error
        // setRequests([]);
      }

      // Load conversations
      try {
        const conversationsRes = await api.getUserConversations(currentUser.id);
        if (conversationsRes.success) {
          setChats(conversationsRes.conversations || []);
        }
      } catch (error) {
        // Only log non-network errors to avoid spam
        if (!error.message?.includes('Cannot connect') && !error.message?.includes('Network')) {
          console.warn('Could not load conversations:', error.message);
        }
        // Keep existing conversations instead of clearing on network error
        // setChats([]);
      }
    } catch (error) {
      console.error('Error loading customer data:', error);
    }
  };

  const loadWorkerData = async () => {
    if (!currentUser?.id) return;
    
    try {
      // Reload current user to get updated rating and review_count
      // Use a flag to prevent infinite loops - only update if there are meaningful changes
      try {
        const userRes = await api.getUser(currentUser.id);
        if (userRes.success && userRes.user) {
          const updatedUser = {
            ...currentUser,
            ...userRes.user,
            profileComplete: userRes.user.profileComplete !== false ? (userRes.user.profileComplete || true) : true,
          };
          
          // Only update if there are actual meaningful changes to prevent re-render loops
          // Check more fields to ensure we catch all changes, but be conservative
          const hasChanges = 
            updatedUser.rating !== currentUser.rating ||
            updatedUser.review_count !== currentUser.review_count ||
            updatedUser.name !== currentUser.name ||
            updatedUser.email !== currentUser.email ||
            updatedUser.phone !== currentUser.phone ||
            updatedUser.avatar !== currentUser.avatar ||
            updatedUser.verification !== currentUser.verification ||
            updatedUser.status !== currentUser.status ||
            JSON.stringify(updatedUser.skills || []) !== JSON.stringify(currentUser.skills || []);
          
          if (hasChanges) {
            setCurrentUser(updatedUser);
            // Update AsyncStorage
            try {
              await AsyncStorage.setItem('currentUser', JSON.stringify(updatedUser));
            } catch (storageError) {
              // Non-blocking storage error
              console.warn('Could not update storage:', storageError);
            }
          }
        }
      } catch (error) {
        // Silently fail - don't log repeatedly if backend is down
        if (!error.message?.includes('Cannot connect') && !error.message?.includes('Network')) {
          console.warn('Could not reload user data:', error.message);
        }
        // Don't throw - allow app to continue with cached data
        // Continue to load jobs even if user reload fails
      }

      // Load jobs
      try {
        const jobsRes = await api.getWorkerJobs(currentUser.id, 'all');
        if (jobsRes.success) {
          setJobs(jobsRes.jobs || []);
        }
      } catch (error) {
        // Only log non-network errors to avoid spam
        if (!error.message?.includes('Cannot connect') && !error.message?.includes('Network')) {
          console.warn('Could not load jobs:', error.message);
        }
        // Keep existing jobs instead of clearing on network error
        // setJobs([]);
      }

      // Load conversations
      try {
        const conversationsRes = await api.getUserConversations(currentUser.id);
        if (conversationsRes.success) {
          setChats(conversationsRes.conversations || []);
        }
      } catch (error) {
        // Only log non-network errors to avoid spam
        if (!error.message?.includes('Cannot connect') && !error.message?.includes('Network')) {
          console.warn('Could not load conversations:', error.message);
        }
        // Keep existing conversations instead of clearing on network error
        // setChats([]);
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
      
      if (response && response.success) {
        const user = response.user;
        // Always ensure profileComplete is true to avoid blocking navigation
        const userWithProfile = {
          ...user,
          profileComplete: user.profileComplete !== false ? (user.profileComplete || true) : true,
        };
        setCurrentUser(userWithProfile);
        setUserRole(user.role);
        
        // Save to AsyncStorage
        try {
          await AsyncStorage.multiSet([
            ['currentUser', JSON.stringify(userWithProfile)],
            ['userRole', user.role],
          ]);
        } catch (storageError) {
          console.error('Storage error (non-blocking):', storageError);
        }

        // Load user-specific data (non-blocking)
        loadUserData().catch(err => console.error('Load user data error (non-blocking):', err));
        
        // Always set needsProfileSetup to false to ensure navigation works
        setLoading(false);
        return { 
          success: true, 
          role: user.role || response.role,
          needsProfileSetup: false // Changed to false to always allow navigation
        };
      } else {
        setLoading(false);
        return { success: false, error: (response && response.error) ? response.error : 'Login failed' };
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
        
        // Get request details to find customer and worker IDs for conversation reload
        try {
          const requestRes = await api.getAdminRequests();
          if (requestRes.success && requestRes.requests) {
            const assignedRequest = requestRes.requests.find(r => r.id === requestId);
            if (assignedRequest) {
              const customerId = assignedRequest.customerId || assignedRequest.customer_id;
              const workerId = worker.id;
              
              // Reload conversations for both worker and customer
              // This ensures the new conversation appears in their messages list
              if (customerId) {
                try {
                  const customerConvsRes = await api.getUserConversations(customerId);
                  if (customerConvsRes.success) {
                    // Conversations will be updated when customer refreshes
                    console.log(`✅ Conversation created for customer ${customerId}`);
                  }
                } catch (err) {
                  console.warn('Could not reload customer conversations:', err);
                }
              }
              
              if (workerId) {
                try {
                  const workerConvsRes = await api.getUserConversations(workerId);
                  if (workerConvsRes.success) {
                    // Conversations will be updated when worker refreshes
                    console.log(`✅ Conversation created for worker ${workerId}`);
                  }
                } catch (err) {
                  console.warn('Could not reload worker conversations:', err);
                }
              }
            }
          }
        } catch (err) {
          console.warn('Could not reload conversations after assignment:', err);
          // Non-blocking - assignment still succeeds
        }
        
        // If current user is customer, reload their data to show new conversation
        if (userRole === 'customer') {
          await loadCustomerData();
        }
        // If current user is worker, reload their data to show new conversation
        if (userRole === 'worker') {
          await loadWorkerData();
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
        
        // If current user is a worker, reload their data to show updated ratings
        if (userRole === 'worker') {
          await loadWorkerData();
        }
        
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

      // Convert camelCase to snake_case for backend
      // Explicitly exclude portfolio_link/portfolioLink (no longer supported)
      const backendUpdates = {};
      for (const [key, value] of Object.entries(updates)) {
        // Skip portfolio_link fields (removed feature)
        if (key === 'portfolioLink' || key === 'portfolio_link') {
          continue;
        }
        
        if (key === 'profileComplete') {
          backendUpdates.profile_complete = value;
        } else if (key === 'skills') {
          // Skills are handled separately, keep as is
          backendUpdates.skills = value;
        } else {
          // All other fields keep as is (name, email, phone, etc.)
          backendUpdates[key] = value;
        }
      }

      const response = await api.updateUser(currentUser.id, backendUpdates);

      if (response.success) {
        // Ensure profileComplete is included
        const updatedUser = {
          ...response.user,
          profileComplete: response.user.profileComplete !== false
        };
        setCurrentUser(updatedUser);
        await AsyncStorage.setItem('currentUser', JSON.stringify(updatedUser));
        
        // Reload worker/customer data to get all updated information
        if (userRole === 'worker') {
          await loadWorkerData();
        } else if (userRole === 'customer') {
          await loadCustomerData();
        } else if (userRole === 'admin') {
          await loadAdminData();
        }
        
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

  const sendMessage = async (text, conversationId, isFromWorker, messageType = 'text', fileUrl = null, fileName = null, receiverId = null) => {
    try {
      if (!currentUser) return null;

      // Get or create conversation
      let conversation = chats.find(c => c.id === conversationId);
      
      // If no conversation, try to get from API
      if (!conversation && conversationId !== 'default') {
        try {
          const convsRes = await api.getUserConversations(currentUser.id);
          if (convsRes.success) {
            conversation = convsRes.conversations.find(c => c.id === conversationId);
          }
        } catch (error) {
          console.log('Could not fetch conversation:', error);
        }
      }

      const senderId = currentUser.id;
      
      // Determine receiver ID from conversation
      let finalReceiverId = receiverId;
      if (!finalReceiverId && conversation) {
        // Get receiver ID from conversation
        if (userRole === 'worker') {
          finalReceiverId = conversation.customerId || conversation.customer_id;
        } else if (userRole === 'customer') {
          finalReceiverId = conversation.workerId || conversation.worker_id;
        }
      }
      
      if (!finalReceiverId) {
        console.warn('Cannot send message: receiver ID not found');
        return null;
      }

      const response = await api.sendMessage({
        conversationId,
        senderId,
        receiverId: finalReceiverId,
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
      if (!currentUser) {
        console.warn('Cannot send message: no current user');
        return null;
      }

      if (!conversationId || conversationId === 'default') {
        console.warn('Cannot send message: invalid conversation ID');
        return null;
      }

      const senderId = currentUser.id;
      
      // Get conversation to find receiver
      let conversation = chats.find(c => c.id === conversationId);
      
      // If not in local state, try to get from API
      if (!conversation) {
        try {
          // Try to get conversation details
          const convsRes = await api.getUserConversations(currentUser.id);
          if (convsRes.success && convsRes.conversations) {
            conversation = convsRes.conversations.find(c => c.id === conversationId);
          }
        } catch (error) {
          console.warn('Cannot find conversation in API:', error);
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

      // If still no receiverId, try to get it from the conversationId by querying the database
      // This is a fallback if the conversation object doesn't have the IDs
      if (!receiverId) {
        console.warn('Cannot determine receiver ID from conversation object, conversationId:', conversationId);
        // We'll let the backend handle this case - it should validate the conversation exists
      }

      const response = await api.sendMessage({
        conversationId,
        senderId,
        receiverId, // May be null, but backend will validate
        messageText: text,
        messageType,
        fileUrl,
        fileName,
      });

      if (response.success) {
        // Reload messages for this conversation immediately
        await getMessages(conversationId);
        
        // Reload conversations to update last message and unread count
        if (userRole === 'customer' || userRole === 'worker') {
          loadUserData(false).catch(err => console.warn('Could not reload conversations:', err));
        }

        return response;
      } else {
        console.error('Failed to send message:', response.error);
        return null;
      }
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
