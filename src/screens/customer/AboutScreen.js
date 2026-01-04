import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '../../theme/colors';
import { Header, Card } from '../../components';

const AboutScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Header
        title="About"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.logoCard}>
          <View style={styles.logoContainer}>
            <MaterialCommunityIcons name="briefcase-outline" size={64} color={colors.primary} />
          </View>
          <Text style={styles.appName}>Skill Trade Portal</Text>
          <Text style={styles.version}>Version 1.0.0</Text>
        </Card>

        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>About the App</Text>
          <Text style={styles.sectionText}>
            Skill Trade Portal is a platform that connects customers with skilled service providers. 
            Whether you need plumbing, electrical work, carpentry, or any other service, we help you 
            find the right professional for your needs.
          </Text>
        </Card>

        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Features</Text>
          <View style={styles.featureItem}>
            <Text style={styles.featureText}>• Easy service request submission</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureText}>• Direct messaging with workers</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureText}>• Rating and review system</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureText}>• Secure and verified workers</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureText}>• Real-time job tracking</Text>
          </View>
        </Card>

        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Contact Us</Text>
          <View style={styles.contactItem}>
            <Text style={styles.contactLabel}>Email:</Text>
            <Text style={styles.contactValue}>support@skilltradeportal.com</Text>
          </View>
          <View style={styles.contactItem}>
            <Text style={styles.contactLabel}>Phone:</Text>
            <Text style={styles.contactValue}>+1 (555) 123-4567</Text>
          </View>
          <View style={styles.contactItem}>
            <Text style={styles.contactLabel}>Website:</Text>
            <Text style={styles.contactValue}>www.skilltradeportal.com</Text>
          </View>
        </Card>

        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Copyright</Text>
          <Text style={styles.sectionText}>
            © 2024 Skill Trade Portal. All rights reserved.
          </Text>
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
  logoCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    marginBottom: spacing.md,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: borderRadius.xl,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  appName: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  version: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  sectionCard: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  sectionText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  featureItem: {
    marginBottom: spacing.sm,
  },
  featureText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  contactItem: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  contactLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    width: 80,
  },
  contactValue: {
    fontSize: 14,
    color: colors.textSecondary,
    flex: 1,
  },
});

export default AboutScreen;

