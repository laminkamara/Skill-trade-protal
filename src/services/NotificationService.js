import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

// Configure notification behavior (only if available)
// Note: Remote push notifications are not available in Expo Go
try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
} catch (error) {
  // Silently handle if notifications are not available (Expo Go limitation)
  console.log('Notifications not fully supported in Expo Go');
}

class NotificationService {
  constructor() {
    this.expoPushToken = null;
  }

  async registerForPushNotifications() {
    try {
      if (!Device.isDevice) {
        console.log('Must use physical device for Push Notifications');
        return null;
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Failed to get push token for push notification!');
        return null;
      }

      // Note: Remote push notifications require a development build, not Expo Go
      // Local notifications will still work
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: 'your-project-id', // Replace with your Expo project ID
      });

      this.expoPushToken = token.data;
      console.log('Expo Push Token:', this.expoPushToken);

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
      }

      return this.expoPushToken;
    } catch (error) {
      // Gracefully handle Expo Go limitations
      console.log('Push notifications not available in Expo Go. Use a development build for full functionality.');
      return null;
    }
  }

  async scheduleNotification(title, body, data = {}) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: true,
      },
      trigger: null, // Show immediately
    });
  }

  async scheduleJobNotification(jobData) {
    await this.scheduleNotification(
      'New Job Assigned',
      `You have been assigned a new job: ${jobData.serviceType}`,
      { type: 'job_assigned', jobId: jobData.id }
    );
  }

  async scheduleRequestNotification(requestData) {
    await this.scheduleNotification(
      'Request Status Updated',
      `Your request "${requestData.serviceType}" status has been updated`,
      { type: 'request_updated', requestId: requestData.id }
    );
  }

  async scheduleMessageNotification(messageData) {
    await this.scheduleNotification(
      'New Message',
      `You have a new message from ${messageData.senderName}`,
      { type: 'new_message', conversationId: messageData.conversationId }
    );
  }

  // Cancel all notifications
  async cancelAllNotifications() {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  // Get notification permissions status
  async getPermissionsStatus() {
    const { status } = await Notifications.getPermissionsAsync();
    return status;
  }

  // Add notification listener
  addNotificationReceivedListener(listener) {
    return Notifications.addNotificationReceivedListener(listener);
  }

  // Add notification response listener (when user taps notification)
  addNotificationResponseReceivedListener(listener) {
    return Notifications.addNotificationResponseReceivedListener(listener);
  }
}

export default new NotificationService();

