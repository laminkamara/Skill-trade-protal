import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert, Linking } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, borderRadius, spacing } from '../theme/colors';

const ChatBubble = ({ message, isOwn }) => {
  const handleViewDocument = async () => {
    if (!message.fileUrl) {
      Alert.alert('Error', 'Document URL is not available');
      return;
    }

    try {
      // For web URLs, download first then open
      if (message.fileUrl.startsWith('http://') || message.fileUrl.startsWith('https://')) {
        // Download the file first
        const fileName = message.fileName || `document_${Date.now()}.pdf`;
        const fileExtension = fileName.split('.').pop() || 'pdf';
        const localUri = FileSystem.documentDirectory + fileName;

        Alert.alert('Loading', 'Opening document...', [], { cancelable: false });

        try {
          const downloadResult = await FileSystem.downloadAsync(message.fileUrl, localUri);
          
          if (downloadResult.status === 200) {
            // Try to open with Linking
            const canOpen = await Linking.canOpenURL(downloadResult.uri);
            if (canOpen) {
              await Linking.openURL(downloadResult.uri);
            } else {
              // Fallback to sharing
              if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(downloadResult.uri);
              } else {
                Alert.alert('Success', 'Document downloaded. Please check your downloads folder.');
              }
            }
          } else {
            // If download fails, try opening URL directly
            const canOpen = await Linking.canOpenURL(message.fileUrl);
            if (canOpen) {
              await Linking.openURL(message.fileUrl);
            } else {
              Alert.alert('Error', 'Cannot open this document. Please try downloading it.');
            }
          }
        } catch (downloadError) {
          console.error('Download error, trying direct open:', downloadError);
          // Fallback to direct URL opening
          const canOpen = await Linking.canOpenURL(message.fileUrl);
          if (canOpen) {
            await Linking.openURL(message.fileUrl);
          } else {
            Alert.alert('Error', 'Cannot open this document. Please try again.');
          }
        }
      } else {
        // Local file - try to open directly
        const canOpen = await Linking.canOpenURL(message.fileUrl);
        if (canOpen) {
          await Linking.openURL(message.fileUrl);
        } else {
          // Fallback to sharing
          if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(message.fileUrl);
          } else {
            Alert.alert('Error', 'Cannot open this document.');
          }
        }
      }
    } catch (error) {
      console.error('Error viewing document:', error);
      Alert.alert('Error', 'Failed to open document. Please try again.');
    }
  };

  const handleDownloadDocument = async () => {
    if (!message.fileUrl) {
      Alert.alert('Error', 'Document URL is not available');
      return;
    }

    try {
      const fileName = message.fileName || `document_${Date.now()}.pdf`;
      const fileExtension = fileName.split('.').pop() || 'pdf';
      
      // Show loading alert
      Alert.alert('Downloading', 'Please wait while we download the document...', [], { cancelable: false });

      // For web URLs, download to device
      if (message.fileUrl.startsWith('http://') || message.fileUrl.startsWith('https://')) {
        const localUri = FileSystem.documentDirectory + fileName;

        try {
          const downloadResult = await FileSystem.downloadAsync(message.fileUrl, localUri);
          
          if (downloadResult.status === 200) {
            // File downloaded successfully, now share it
            if (await Sharing.isAvailableAsync()) {
              await Sharing.shareAsync(downloadResult.uri, {
                mimeType: `application/${fileExtension}`,
                dialogTitle: `Download ${fileName}`,
                UTI: `com.adobe.pdf`, // For PDFs
              });
              Alert.alert('Success', `Document "${fileName}" has been downloaded and is ready to share.`);
            } else {
              Alert.alert('Success', `Document downloaded to: ${downloadResult.uri}`);
            }
          } else {
            Alert.alert('Error', 'Failed to download document. Please try again.');
          }
        } catch (downloadError) {
          console.error('Download error:', downloadError);
          // Fallback: try to open URL directly for download
          const canOpen = await Linking.canOpenURL(message.fileUrl);
          if (canOpen) {
            await Linking.openURL(message.fileUrl);
            Alert.alert('Info', 'Opening document in browser. You can download it from there.');
          } else {
            Alert.alert('Error', 'Cannot download document. Please check your internet connection and try again.');
          }
        }
      } else {
        // Local file - share it directly
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(message.fileUrl, {
            mimeType: `application/${fileExtension}`,
            dialogTitle: `Download ${fileName}`,
          });
          Alert.alert('Success', `Document "${fileName}" is ready to share.`);
        } else {
          Alert.alert('Info', 'Sharing is not available on this device.');
        }
      }
    } catch (error) {
      console.error('Error downloading document:', error);
      Alert.alert('Error', 'Failed to download document. Please try again.');
    }
  };

  const handleViewImage = () => {
    if (message.fileUrl) {
      // For images, we can show them in a modal or open in full screen
      // For now, try to open with Linking
      Linking.openURL(message.fileUrl).catch(err => {
        console.error('Error opening image:', err);
        Alert.alert('Error', 'Cannot open image');
      });
    }
  };

  const renderContent = () => {
    // Handle image messages
    if (message.messageType === 'image' && message.fileUrl) {
      return (
        <View style={styles.mediaContainer}>
          <TouchableOpacity onPress={handleViewImage} activeOpacity={0.8}>
            <Image
              source={{ uri: message.fileUrl }}
              style={styles.messageImage}
              resizeMode="cover"
            />
          </TouchableOpacity>
          {message.text && message.text !== `[Image: ${message.fileUrl}]` && (
            <Text style={[styles.text, isOwn ? styles.ownText : styles.otherText]}>
              {message.text.replace(/\[Image:.*?\]/g, '').trim() || 'Image'}
            </Text>
          )}
        </View>
      );
    }

    // Handle document messages
    if (message.messageType === 'document' && message.fileUrl) {
      const fileName = message.fileName || message.text.replace(/\[Document:.*?\]/g, '').trim() || 'Document';
      const displayText = message.text.replace(/\[Document:.*?\]/g, '').trim() || fileName;

      return (
        <View style={styles.documentContainer}>
          <View style={styles.documentInfo}>
            <MaterialCommunityIcons 
              name="file-document" 
              size={32} 
              color={isOwn ? colors.white : colors.primary} 
            />
            <View style={styles.documentDetails}>
              <Text style={[styles.documentName, isOwn ? styles.ownText : styles.otherText]} numberOfLines={1}>
                {fileName}
              </Text>
              {displayText && displayText !== fileName && (
                <Text style={[styles.documentText, isOwn ? styles.ownText : styles.otherText]}>
                  {displayText}
                </Text>
              )}
            </View>
          </View>
          <View style={styles.documentActions}>
            <TouchableOpacity 
              style={[styles.documentButton, isOwn && styles.documentButtonOwn]}
              onPress={handleViewDocument}
            >
              <Ionicons name="eye-outline" size={18} color={isOwn ? colors.white : colors.primary} />
              <Text style={[styles.documentButtonText, isOwn && styles.documentButtonTextOwn]}>
                View
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.documentButton, isOwn && styles.documentButtonOwn]}
              onPress={handleDownloadDocument}
            >
              <Ionicons name="download-outline" size={18} color={isOwn ? colors.white : colors.primary} />
              <Text style={[styles.documentButtonText, isOwn && styles.documentButtonTextOwn]}>
                Download
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    // Handle text messages
    return (
      <Text style={[styles.text, isOwn ? styles.ownText : styles.otherText]}>
        {message.text}
      </Text>
    );
  };

  return (
    <View style={[styles.container, isOwn ? styles.ownContainer : styles.otherContainer]}>
      <View style={[styles.bubble, isOwn ? styles.ownBubble : styles.otherBubble]}>
        {renderContent()}
        <Text style={[styles.time, isOwn ? styles.ownTime : styles.otherTime]}>
          {message.time}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  ownContainer: {
    alignItems: 'flex-end',
  },
  otherContainer: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
  },
  ownBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
  },
  ownText: {
    color: colors.textWhite,
  },
  otherText: {
    color: colors.textPrimary,
  },
  time: {
    fontSize: 11,
    marginTop: spacing.xs,
    alignSelf: 'flex-end',
  },
  ownTime: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  otherTime: {
    color: colors.textLight,
  },
  // Media styles
  mediaContainer: {
    marginBottom: spacing.xs,
  },
  messageImage: {
    width: 200,
    height: 200,
    borderRadius: borderRadius.md,
    marginBottom: spacing.xs,
  },
  // Document styles
  documentContainer: {
    minWidth: 200,
  },
  documentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  documentDetails: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  documentName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: spacing.xs / 2,
  },
  documentText: {
    fontSize: 13,
    opacity: 0.8,
  },
  documentActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  documentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    gap: spacing.xs / 2,
  },
  documentButtonOwn: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  documentButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  documentButtonTextOwn: {
    color: colors.white,
  },
});

export default ChatBubble;
