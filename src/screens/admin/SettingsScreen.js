import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '../../theme/colors';
import { Card, Header } from '../../components';
import { useApp } from '../../context/AppContext';

const SettingsScreen = ({ navigation }) => {
  const { currentUser, updateProfile } = useApp();
  const [pushNotifications, setPushNotifications] = useState(currentUser?.notifications ?? true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [language, setLanguage] = useState(currentUser?.language || 'English');
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);

  const languages = ['English', 'Spanish', 'French', 'German', 'Chinese'];

  const handleNotificationChange = (value) => {
    setPushNotifications(value);
    updateProfile({ notifications: value });
  };

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    setShowLanguageMenu(false);
    updateProfile({ language: lang });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      <Header
        title="Settings"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="notifications-outline" size={20} color={colors.primary} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Push Notifications</Text>
                <Text style={styles.settingDescription}>Receive notifications on your device</Text>
              </View>
            </View>
            <Switch
              value={pushNotifications}
              onValueChange={handleNotificationChange}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
              thumbColor={pushNotifications ? colors.primary : colors.textLight}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="mail-outline" size={20} color={colors.primary} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Email Notifications</Text>
                <Text style={styles.settingDescription}>Receive notifications via email</Text>
              </View>
            </View>
            <Switch
              value={emailNotifications}
              onValueChange={setEmailNotifications}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
              thumbColor={emailNotifications ? colors.primary : colors.textLight}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="chatbubble-outline" size={20} color={colors.primary} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>SMS Notifications</Text>
                <Text style={styles.settingDescription}>Receive notifications via SMS</Text>
              </View>
            </View>
            <Switch
              value={smsNotifications}
              onValueChange={setSmsNotifications}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
              thumbColor={smsNotifications ? colors.primary : colors.textLight}
            />
          </View>
        </Card>

        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Language & Region</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="language-outline" size={20} color={colors.primary} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Language</Text>
                <Text style={styles.settingDescription}>Choose your preferred language</Text>
              </View>
            </View>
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
                  onPress={() => handleLanguageChange(lang)}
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

        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>System Settings</Text>
          
          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="server-outline" size={20} color={colors.primary} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Data Management</Text>
                <Text style={styles.settingDescription}>Manage app data and cache</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="sync-outline" size={20} color={colors.primary} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Sync Settings</Text>
                <Text style={styles.settingDescription}>Configure data synchronization</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </Card>

        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Privacy & Security</Text>
          
          <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => navigation.navigate('ChangePassword')}
          >
            <View style={styles.settingInfo}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.primary} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Change Password</Text>
                <Text style={styles.settingDescription}>Update your account password</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => navigation.navigate('PrivacySettings')}
          >
            <View style={styles.settingInfo}>
              <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Privacy Settings</Text>
                <Text style={styles.settingDescription}>Manage your privacy preferences</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </Card>

        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Support</Text>
          
          <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => navigation.navigate('Terms')}
          >
            <View style={styles.settingInfo}>
              <Ionicons name="document-text-outline" size={20} color={colors.primary} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Terms & Conditions</Text>
                <Text style={styles.settingDescription}>Read our terms of service</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => navigation.navigate('About')}
          >
            <View style={styles.settingInfo}>
              <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>About</Text>
                <Text style={styles.settingDescription}>App version 1.0.0</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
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
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  sectionCard: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing.md,
  },
  settingTextContainer: {
    marginLeft: spacing.md,
    flex: 1,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  settingDescription: {
    fontSize: 12,
    color: colors.textSecondary,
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
});

export default SettingsScreen;

