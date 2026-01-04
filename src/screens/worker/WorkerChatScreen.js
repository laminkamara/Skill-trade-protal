import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '../../theme/colors';
import { Header, ChatBubble } from '../../components';
import { useApp } from '../../context/AppContext';
import api from '../../services/api';

const WorkerChatScreen = ({ navigation, route }) => {
  const { participantName, jobId, conversationId, customerId, requestId } = route.params || { participantName: 'Customer' };
  const { currentUser, getMessages, sendMessage, addMessageToChat } = useApp();
  const [newMessage, setNewMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentConversation, setCurrentConversation] = useState(null);
  const flatListRef = useRef(null);
  
  const convId = conversationId || jobId || 'default';

  useEffect(() => {
    initializeConversation();
  }, [convId, currentUser, customerId]);

  const initializeConversation = async () => {
    if (!currentUser || !customerId) return;
    
    try {
      setLoading(true);
      
      // Get or create conversation
      const convRes = await api.getOrCreateConversation(customerId, currentUser.id, requestId);
      if (convRes.success) {
        setCurrentConversation(convRes.conversation);
        const convIdToUse = convRes.conversation.id;
        
        // Load messages
        const msgs = await getMessages(convIdToUse);
        setMessages(msgs || []);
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
    if (newMessage.trim() && currentUser && currentConversation) {
      const result = await addMessageToChat(currentConversation.id, newMessage.trim(), true);
      if (result) {
        setNewMessage('');
        await loadMessages();
      }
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
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0] && currentConversation) {
        const imageUri = result.assets[0].uri;
        await addMessageToChat(currentConversation.id, `[Image: ${imageUri}]`, true, 'image', imageUri);
        await loadMessages();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0] && currentConversation) {
        const fileName = result.assets[0].name;
        const fileUri = result.assets[0].uri;
        await addMessageToChat(currentConversation.id, `[Document: ${fileName}]`, true, 'document', fileUri, fileName);
        await loadMessages();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick document');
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
      isOwn={item.isFromWorker}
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
          <Ionicons name="attach" size={24} color={colors.textSecondary} />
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
          <Ionicons name="send" size={20} color={colors.textWhite} />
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

export default WorkerChatScreen;

