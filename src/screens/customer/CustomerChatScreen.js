import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Image, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '../../theme/colors';
import { Header, ChatBubble } from '../../components';
import { useApp } from '../../context/AppContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../services/api';

const CustomerChatScreen = ({ navigation, route }) => {
  const { participantName, requestId, conversationId, workerId } = route.params || { participantName: 'Worker' };
  const { currentUser, getMessages, sendMessage, userRole, addMessageToChat, chats, loadUserData } = useApp();
  const { socket, joinConversation, leaveConversation } = useSocket();
  const [newMessage, setNewMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentConversation, setCurrentConversation] = useState(null);
  const flatListRef = useRef(null);
  
  const convId = conversationId || requestId || 'default';

  useEffect(() => {
    initializeConversation();
  }, [convId, currentUser, workerId]);

  // Join conversation room for real-time updates
  useEffect(() => {
    if (currentConversation && socket) {
      joinConversation(currentConversation.id);
      
      // Listen for new messages in real-time
      const handleNewMessage = (messageData) => {
        if (messageData.conversationId === currentConversation.id) {
          const formattedMessage = {
            id: messageData.id,
            text: messageData.text,
            time: messageData.time ? new Date(messageData.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isFromWorker: messageData.isFromWorker,
            messageType: messageData.messageType || 'text',
            fileUrl: messageData.fileUrl,
            fileName: messageData.fileName,
          };
          
          setMessages(prev => {
            // Check if message already exists to avoid duplicates
            const exists = prev.some(msg => msg.id === formattedMessage.id);
            if (exists) return prev;
            return [...prev, formattedMessage];
          });
          
          // Scroll to bottom when new message arrives
          setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
          }, 100);
          
          // Refresh conversations list to update last message
          loadUserData(false).catch(err => console.warn('Could not refresh conversations:', err));
        }
      };
      
      socket.on('new-message', handleNewMessage);
      
      return () => {
        socket.off('new-message', handleNewMessage);
        if (currentConversation) {
          leaveConversation(currentConversation.id);
        }
      };
    }
  }, [currentConversation, socket, joinConversation, leaveConversation, loadUserData]);

  // Refresh messages when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (currentConversation) {
        loadMessages();
      }
    }, [currentConversation])
  );

  const initializeConversation = async () => {
    if (!currentUser) return;
    
    try {
      setLoading(true);
      
      // If conversationId is provided, load it directly
      if (conversationId) {
        try {
          // Get conversation details first
          const chatsRes = await api.getUserConversations(currentUser.id);
          let foundConv = null;
          
          if (chatsRes.success && chatsRes.conversations) {
            foundConv = chatsRes.conversations.find(c => c.id === conversationId);
          }
          
          // If not found in conversations list, try to get or create it
          if (!foundConv && workerId) {
            const convRes = await api.getOrCreateConversation(currentUser.id, workerId, requestId);
            if (convRes.success) {
              foundConv = convRes.conversation;
            }
          }
          
          if (foundConv) {
            setCurrentConversation({
              id: foundConv.id,
              participantName: foundConv.participantName || participantName,
              participantAvatar: foundConv.participantAvatar,
              workerId: foundConv.workerId || workerId,
              customerId: foundConv.customerId || currentUser.id
            });
            
            // Load messages
            const msgs = await getMessages(foundConv.id);
            setMessages(msgs || []);
          } else {
            // Fallback: create conversation if we have workerId
            if (workerId) {
              const convRes = await api.getOrCreateConversation(currentUser.id, workerId, requestId);
              if (convRes.success) {
                setCurrentConversation({
                  id: convRes.conversation.id,
                  participantName: convRes.conversation.participantName || participantName,
                  participantAvatar: convRes.conversation.participantAvatar,
                  workerId: convRes.conversation.workerId || workerId,
                  customerId: convRes.conversation.customerId || currentUser.id
                });
                const msgs = await getMessages(convRes.conversation.id);
                setMessages(msgs || []);
              }
            }
          }
          setLoading(false);
          return;
        } catch (error) {
          console.error('Error loading conversation by ID:', error);
        }
      }
      
      // If we have workerId but no conversationId, get or create conversation
      if (workerId) {
        const convRes = await api.getOrCreateConversation(currentUser.id, workerId, requestId);
        if (convRes.success) {
          setCurrentConversation({
            id: convRes.conversation.id,
            participantName: convRes.conversation.participantName || participantName,
            participantAvatar: convRes.conversation.participantAvatar,
            workerId: convRes.conversation.workerId || workerId,
            customerId: convRes.conversation.customerId || currentUser.id
          });
          const convIdToUse = convRes.conversation.id;
          
          // Load messages
          const msgs = await getMessages(convIdToUse);
          setMessages(msgs || []);
        }
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error initializing conversation:', error);
      setLoading(false);
    }
  };

  const loadMessages = async () => {
    if (!currentConversation) return;
    try {
      const msgs = await getMessages(currentConversation.id);
      setMessages(msgs || []);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const handleSend = async () => {
    if (!newMessage.trim() || !currentUser || !currentConversation) {
      return;
    }
    
    const messageText = newMessage.trim();
    setNewMessage(''); // Clear input immediately for better UX
    
    // Optimistically add message to UI (will be replaced by real message from Socket.io)
    const tempId = `temp-${Date.now()}`;
    const optimisticMessage = {
      id: tempId,
      text: messageText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isFromWorker: false,
      messageType: 'text',
    };
    setMessages(prev => [...prev, optimisticMessage]);
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
    
    try {
      const result = await addMessageToChat(currentConversation.id, messageText, false);
      if (result && result.success) {
        // Remove optimistic message (Socket.io will add the real one)
        setMessages(prev => prev.filter(msg => msg.id !== tempId));
        // Socket.io will handle real-time update, but reload as fallback
        setTimeout(() => loadMessages(), 500);
      } else {
        // If sending failed, remove optimistic message and restore input
        setMessages(prev => prev.filter(msg => msg.id !== tempId));
        setNewMessage(messageText);
        Alert.alert('Error', 'Failed to send message. Please try again.');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Remove optimistic message and restore input
      setMessages(prev => prev.filter(msg => msg.id !== tempId));
      setNewMessage(messageText);
      Alert.alert('Error', 'Failed to send message. Please try again.');
    }
  };

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'We need camera roll permissions to attach images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'images',
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0] && currentConversation) {
        const imageUri = result.assets[0].uri;
        const imageName = result.assets[0].fileName || `image_${Date.now()}.jpg`;
        
        // Show loading
        Alert.alert('Uploading', 'Please wait while we upload your image...');
        
        const response = await addMessageToChat(
          currentConversation.id, 
          `Image: ${imageName}`, 
          false, 
          'image', 
          imageUri, 
          imageName
        );
        
        if (response && response.success) {
          Alert.alert('Success', 'Image sent successfully!');
          await loadMessages();
        } else {
          Alert.alert('Error', 'Failed to send image. Please try again.');
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets[0] && currentConversation) {
        const file = result.assets[0];
        const fileName = file.name || `document_${Date.now()}`;
        const fileUri = file.uri;
        
        // Show loading
        Alert.alert('Uploading', 'Please wait while we upload your document...');
        
        const response = await addMessageToChat(
          currentConversation.id, 
          `Document: ${fileName}`, 
          false, 
          'document', 
          fileUri, 
          fileName
        );
        
        if (response && response.success) {
          Alert.alert('Success', 'Document sent successfully!');
          await loadMessages();
        } else {
          Alert.alert('Error', 'Failed to send document. Please try again.');
        }
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to pick document. Please try again.');
    }
  };

  const handleAttach = () => {
    Alert.alert(
      'Attach File',
      'Choose an option',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Image', onPress: handlePickImage },
        { text: 'Document', onPress: handlePickDocument },
      ]
    );
  };

  const renderMessage = ({ item }) => (
    <ChatBubble
      message={item}
      isOwn={!item.isFromWorker}
    />
  );

  if (!currentConversation && !loading) {
    return (
      <View style={styles.container}>
        <Header
          title={`Chat with ${participantName}`}
          showBack
          onBack={() => navigation.goBack()}
        />
        <View style={styles.loadingContainer}>
          <Text>Setting up conversation...</Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      <Header
        title={`Chat with ${participantName}`}
        showBack
        onBack={() => navigation.goBack()}
        rightIcon="person-outline"
      />

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text>Loading messages...</Text>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        />
      )}

      <View style={styles.inputContainer}>
        <TouchableOpacity style={styles.attachButton} onPress={handleAttach}>
          <Ionicons name="attach-outline" size={24} color={colors.textSecondary} />
        </TouchableOpacity>

        <View style={styles.textInputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder="Type your message..."
            placeholderTextColor={colors.textLight}
            value={newMessage}
            onChangeText={setNewMessage}
            multiline
          />
        </View>

        <TouchableOpacity 
          style={[styles.sendButton, !newMessage.trim() && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={!newMessage.trim()}
        >
          <Ionicons name="send-outline" size={20} color={colors.textWhite} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  messagesList: {
    paddingVertical: spacing.md,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  attachButton: {
    padding: spacing.sm,
  },
  textInputContainer: {
    flex: 1,
    backgroundColor: colors.borderLight,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginHorizontal: spacing.sm,
    maxHeight: 100,
  },
  textInput: {
    fontSize: 16,
    color: colors.textPrimary,
    maxHeight: 80,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: colors.textLight,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
});

export default CustomerChatScreen;

