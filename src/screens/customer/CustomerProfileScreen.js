import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Switch, TouchableOpacity, Alert, StatusBar } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '../../theme/colors';
import { Card, Button, Input } from '../../components';
import { useApp } from '../../context/AppContext';

const CustomerProfileScreen = ({ navigation }) => {
  const { currentUser, logout, updateProfile } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(currentUser?.notifications ?? true);
  const [language, setLanguage] = useState(currentUser?.language || 'English');
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [editedName, setEditedName] = useState(currentUser?.name || '');
  const [editedPhone, setEditedPhone] = useState(currentUser?.phone || '');
  const [editedEmail, setEditedEmail] = useState(currentUser?.email || '');
  const [avatarUri, setAvatarUri] = useState(currentUser?.avatar || 'https://randomuser.me/api/portraits/women/44.jpg');
  const [loading, setLoading] = useState(false);

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'We need camera roll permissions to change your profile picture.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setAvatarUri(result.assets[0].uri);
        updateProfile({ avatar: result.assets[0].uri });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const languages = ['English', 'Spanish', 'French', 'German', 'Chinese'];

  const handleSave = async () => {
    setLoading(true);
    try {
      const result = await updateProfile({
        name: editedName.trim(),
        phone: editedPhone.trim(),
        email: editedEmail.trim(),
        notifications: pushNotifications,
        language: language,
      });

      setLoading(false);
      if (result.success) {
        setIsEditing(false);
        Alert.alert('Success', 'Profile updated successfully!');
      } else {
        Alert.alert('Error', result.error || 'Failed to update profile');
      }
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleCancel = () => {
    setEditedName(currentUser?.name || '');
    setEditedPhone(currentUser?.phone || '');
    setEditedEmail(currentUser?.email || '');
    setPushNotifications(currentUser?.notifications ?? true);
    setLanguage(currentUser?.language || 'English');
    setIsEditing(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: () => {
            logout();
            navigation.reset({
              index: 0,
              routes: [{ name: 'Landing' }],
            });
          }
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
        <View style={styles.headerActions}>
          {!isEditing ? (
            <>
              <TouchableOpacity 
                style={styles.editButton}
                onPress={() => setIsEditing(true)}
              >
                <Ionicons name="create-outline" size={24} color={colors.primary} />
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={handleCancel}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleSave}
                disabled={loading}
              >
                <Text style={styles.saveButtonText}>{loading ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <TouchableOpacity onPress={handlePickImage} activeOpacity={0.8}>
              <Image
                source={{ uri: avatarUri }}
                style={styles.avatar}
              />
              <View style={styles.editAvatarButton}>
                <Ionicons name="camera" size={16} color={colors.textWhite} />
              </View>
            </TouchableOpacity>
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>Customer</Text>
              {currentUser?.verification === 'Pending' && (
                <View style={styles.pendingBadge}>
                  <Text style={styles.pendingBadgeText}>Pending Approval</Text>
                </View>
              )}
            </View>
          </View>
          <Text style={styles.userName}>{currentUser?.name || 'Jane Doe'}</Text>
        </Card>

        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Full Name</Text>
            {isEditing ? (
              <Input
                value={editedName}
                onChangeText={setEditedName}
                placeholder="Enter your full name"
                icon="person-outline"
                style={styles.editInput}
              />
            ) : (
              <View style={styles.infoValueContainer}>
                <Ionicons name="person-outline" size={18} color={colors.textSecondary} />
                <Text style={styles.infoValue}>{currentUser?.name || 'Jane Doe'}</Text>
              </View>
            )}
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email Address</Text>
            {isEditing ? (
              <Input
                value={editedEmail}
                onChangeText={setEditedEmail}
                placeholder="Enter your email"
                icon="mail-outline"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.editInput}
              />
            ) : (
              <View style={styles.infoValueContainer}>
                <Ionicons name="mail-outline" size={18} color={colors.textSecondary} />
                <Text style={styles.infoValue}>{currentUser?.email || 'jane.doe@example.com'}</Text>
              </View>
            )}
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone Number</Text>
            {isEditing ? (
              <Input
                value={editedPhone}
                onChangeText={setEditedPhone}
                placeholder="Enter your phone number"
                icon="call-outline"
                keyboardType="phone-pad"
                style={styles.editInput}
              />
            ) : (
              <View style={styles.infoValueContainer}>
                <Ionicons name="call-outline" size={18} color={colors.textSecondary} />
                <Text style={styles.infoValue}>{currentUser?.phone || '+1 (555) 123-4567'}</Text>
              </View>
            )}
          </View>
        </Card>

        <Card style={styles.preferencesCard}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          
          <View style={styles.preferenceRow}>
            <Text style={styles.preferenceLabel}>Push Notifications</Text>
            <Switch
              value={pushNotifications}
              onValueChange={setPushNotifications}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
              thumbColor={pushNotifications ? colors.primary : colors.textLight}
            />
          </View>

          <View style={styles.preferenceRow}>
            <Text style={styles.preferenceLabel}>Language</Text>
            <TouchableOpacity 
              style={styles.languageSelector}
              onPress={() => setShowLanguageMenu(!showLanguageMenu)}
            >
              <Text style={styles.languageText}>{language}</Text>
              <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {showLanguageMenu && (
            <View style={styles.languageMenu}>
              {languages.map((lang) => (
                <TouchableOpacity
                  key={lang}
                  style={[styles.languageOption, language === lang && styles.languageOptionActive]}
                  onPress={() => {
                    setLanguage(lang);
                    setShowLanguageMenu(false);
                  }}
                >
                  <Text style={[
                    styles.languageOptionText,
                    language === lang && styles.languageOptionTextActive
                  ]}>
                    {lang}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </Card>

        <Card style={styles.actionsCard}>
          <Text style={styles.sectionTitle}>Actions</Text>
          
          <Button
            title="Logout"
            variant="danger"
            onPress={handleLogout}
          />
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + spacing.md : spacing.xxl + spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  editButton: {
    padding: spacing.sm,
  },
  cancelButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  cancelButtonText: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: '500',
  },
  saveButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
  },
  saveButtonText: {
    color: colors.textWhite,
    fontSize: 16,
    fontWeight: '600',
  },
  editInput: {
    marginBottom: 0,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  scrollContent: {
    paddingBottom: spacing.xxl + 80, // Extra padding to avoid tab bar overlap
  },
  profileCard: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: colors.primaryLight,
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary,
    borderRadius: 15,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: -spacing.md,
  },
  badgeText: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    color: colors.textWhite,
    fontSize: 12,
    fontWeight: '600',
  },
  pendingBadge: {
    backgroundColor: colors.pending || '#FF9800',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  pendingBadgeText: {
    color: colors.textWhite,
    fontSize: 12,
    fontWeight: '600',
  },
  userName: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  infoCard: {
    marginBottom: spacing.md,
  },
  infoRow: {
    marginBottom: spacing.md,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  infoValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.borderLight,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  infoValue: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  preferencesCard: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  preferenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  preferenceLabel: {
    fontSize: 15,
    color: colors.textPrimary,
  },
  languageSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.borderLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  languageText: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  languageMenu: {
    backgroundColor: colors.borderLight,
    borderRadius: borderRadius.md,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  languageOption: {
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  languageOptionActive: {
    backgroundColor: colors.primaryLight,
  },
  languageOptionText: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  languageOptionTextActive: {
    color: colors.primary,
    fontWeight: '500',
  },
  actionsCard: {
    marginBottom: spacing.xl,
  },
});

export default CustomerProfileScreen;

