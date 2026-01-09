// API Service for connecting frontend to backend
// Use your machine's IP address instead of localhost for device/emulator access
// Find your IP with: ipconfig (Windows) or ifconfig (Mac/Linux)
import { Platform } from 'react-native';
import * as Device from 'expo-device';

// Your current network IP - UPDATE THIS if your IP changes
// Find it with: ipconfig (Windows) or ifconfig (Mac/Linux)
// This IP works for both Android emulator and physical devices
const NETWORK_IP = '10.98.153.187';

const getApiBaseUrl = () => {
  if (__DEV__) {
    // Web - use localhost
    if (Platform.OS === 'web') {
      return 'http://localhost:5000/api';
    }
    
    // iOS Simulator - use localhost
    if (Platform.OS === 'ios') {
      // Check if running on simulator (simulator has localhost access)
      const isSimulator = !Device.isDevice;
      if (isSimulator) {
        return 'http://localhost:5000/api';
      }
      // Physical iOS device - use network IP
      return `http://${NETWORK_IP}:5000/api`;
    }
    
    // Android - use network IP (works for both emulator and physical device)
    // The network IP is more reliable than 10.0.2.2 for emulator
    if (Platform.OS === 'android') {
      return `http://${NETWORK_IP}:5000/api`;
    }
    
    // Fallback to network IP
    return `http://${NETWORK_IP}:5000/api`;
  }
  return 'https://your-production-api.com/api';
};

const API_BASE_URL = getApiBaseUrl();

// Log the API URL being used for debugging
if (__DEV__) {
  console.log(`🔗 API Base URL: ${API_BASE_URL}`);
  console.log(`📱 Platform: ${Platform.OS}`);
  console.log(`🖥️  Is Device: ${Device.isDevice}`);
}

class ApiService {
  async request(endpoint, options = {}) {
    // Ensure endpoint starts with / and remove any double slashes
    const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${API_BASE_URL}${normalizedEndpoint}`.replace(/([^:]\/)\/+/g, '$1');
    
    // Create timeout controller for request timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
      signal: controller.signal,
    };

    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);
      clearTimeout(timeoutId); // Clear timeout on successful response
      
      // Handle non-JSON responses
      const contentType = response.headers.get('content-type');
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        // If response is not JSON, return text or empty object
        const text = await response.text();
        data = text ? JSON.parse(text) : {};
      }

      if (!response.ok) {
        const errorMessage = data.error || data.message || data.details || `Request failed with status ${response.status}`;
        console.error(`API Error: ${errorMessage} URL: ${url}`);
        if (data.details) {
          console.error(`Error details: ${data.details}`);
        }
        throw new Error(errorMessage);
      }

      return data;
    } catch (error) {
      clearTimeout(timeoutId); // Clear timeout on error
      
      // Enhanced error handling with helpful messages
      if (error.name === 'AbortError' || error.message.includes('timeout') || error.message.includes('aborted')) {
        console.error(`⏱️  API Request Timeout: ${url}`);
        console.error(`💡 Make sure your backend is running on ${API_BASE_URL.replace('/api', '')}`);
        throw new Error(`Request timeout. Is the backend server running?`);
      }
      
      if (error.message.includes('Network request failed') || error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        console.error(`🌐 Network Error: Cannot connect to ${url}`);
        console.error(`💡 Troubleshooting:`);
        console.error(`   1. Ensure backend is running: cd backend && npm start`);
        console.error(`   2. Check backend is accessible from your device/emulator`);
        console.error(`   3. Verify firewall allows connections on port 5000`);
        console.error(`   4. Current API URL: ${API_BASE_URL}`);
        console.error(`   5. Platform: ${Platform.OS}, IsDevice: ${Device.isDevice}`);
        throw new Error(`Cannot connect to backend server. Please check if the server is running.`);
      }
      
      // Only log actual errors, not expected 404s for favicon
      if (!error.message.includes('favicon')) {
        console.error('API Error:', error.message, 'URL:', url);
      }
      throw error;
    }
  }

  // Auth endpoints
  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
  }

  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: userData,
    });
  }

  async forgotPassword(email) {
    return this.request('/auth/forgot-password', {
      method: 'POST',
      body: { email },
    });
  }

  // User endpoints
  async getUser(userId) {
    return this.request(`/users/${userId}`);
  }

  async updateUser(userId, updates) {
    return this.request(`/users/${userId}`, {
      method: 'PUT',
      body: updates,
    });
  }

  async changePassword(userId, currentPassword, newPassword) {
    return this.request(`/users/${userId}/change-password`, {
      method: 'POST',
      body: { currentPassword, newPassword },
    });
  }

  // Request endpoints
  async getCustomerRequests(customerId, status = 'all') {
    return this.request(`/requests/customer/${customerId}?status=${status}`);
  }

  async createRequest(requestData) {
    return this.request('/requests', {
      method: 'POST',
      body: requestData,
    });
  }

  async cancelRequest(requestId) {
    return this.request(`/requests/${requestId}/cancel`, {
      method: 'PUT',
    });
  }

  async submitRating(requestId, rating, comment) {
    return this.request(`/requests/${requestId}/rating`, {
      method: 'POST',
      body: { rating, comment },
    });
  }

  // Job endpoints
  async getWorkerJobs(workerId, status = 'all') {
    return this.request(`/jobs/worker/${workerId}?status=${status}`);
  }

  async completeJob(jobId) {
    return this.request(`/jobs/${jobId}/complete`, {
      method: 'PUT',
    });
  }

  // Conversation endpoints
  async getUserConversations(userId) {
    return this.request(`/conversations/user/${userId}`);
  }

  async getOrCreateConversation(customerId, workerId, requestId) {
    return this.request('/conversations/get-or-create', {
      method: 'POST',
      body: { customerId, workerId, requestId },
    });
  }

  // Message endpoints
  async getMessages(conversationId) {
    return this.request(`/messages/conversation/${conversationId}`);
  }

  async sendMessage(messageData) {
    return this.request('/messages', {
      method: 'POST',
      body: messageData,
    });
  }

  async markMessagesAsRead(conversationId, userId) {
    return this.request(`/messages/conversation/${conversationId}/read`, {
      method: 'PUT',
      body: { userId },
    });
  }

  // Category endpoints
  async getCategories() {
    return this.request('/categories');
  }

  async createCategory(categoryData) {
    return this.request('/categories', {
      method: 'POST',
      body: categoryData,
    });
  }

  async updateCategory(categoryId, categoryData) {
    return this.request(`/categories/${categoryId}`, {
      method: 'PUT',
      body: categoryData,
    });
  }

  async deleteCategory(categoryId) {
    return this.request(`/categories/${categoryId}`, {
      method: 'DELETE',
    });
  }

  // Admin endpoints
  async getAdminUsers(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    return this.request(`/admin/users${queryParams ? `?${queryParams}` : ''}`);
  }

  async verifyWorker(userId) {
    return this.request(`/admin/users/${userId}/verify`, {
      method: 'PUT',
    });
  }

  async rejectWorker(userId, reason) {
    return this.request(`/admin/users/${userId}/reject`, {
      method: 'PUT',
      body: { reason },
    });
  }

  async blockUser(userId) {
    return this.request(`/admin/users/${userId}/block`, {
      method: 'PUT',
    });
  }

  async getAdminRequests(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    return this.request(`/admin/requests${queryParams ? `?${queryParams}` : ''}`);
  }

  async assignWorker(requestId, workerId) {
    return this.request(`/admin/requests/${requestId}/assign`, {
      method: 'POST',
      body: { workerId },
    });
  }

  async getAvailableWorkers(search = '', categoryId = '', requestLocation = '') {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (categoryId) params.append('categoryId', categoryId);
    if (requestLocation) params.append('requestLocation', requestLocation);
    const queryString = params.toString();
    return this.request(`/admin/workers${queryString ? `?${queryString}` : ''}`);
  }

  async getAdminStats() {
    return this.request('/admin/stats');
  }

  // Document endpoints
  async getWorkerDocuments(workerId) {
    return this.request(`/documents/worker/${workerId}`);
  }

  async uploadDocument(workerId, documentData) {
    return this.request(`/documents/worker/${workerId}`, {
      method: 'POST',
      body: documentData,
    });
  }

  // Reviews endpoints
  async getWorkerReviews(workerId) {
    return this.request(`/reviews/worker/${workerId}`);
  }

  async getCustomerReviews(customerId) {
    return this.request(`/reviews/customer/${customerId}`);
  }
}

export default new ApiService();

