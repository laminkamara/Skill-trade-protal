import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '../../theme/colors';
import { useApp } from '../../context/AppContext';

const RoleSelectionScreen = ({ navigation }) => {
  const { login } = useApp();

  const handleRoleSelect = (role) => {
    login(role);
    // Navigate to the appropriate stack based on role
    if (role === 'customer') {
      navigation.replace('CustomerMain');
    } else if (role === 'worker') {
      navigation.replace('WorkerMain');
    } else if (role === 'admin') {
      navigation.replace('AdminMain');
    }
  };

  const roles = [
    {
      id: 'customer',
      title: 'Customer',
      description: 'Find skilled workers for your service needs',
      icon: <Ionicons name="person" size={40} color={colors.primary} />,
      color: colors.primaryLight,
    },
    {
      id: 'worker',
      title: 'Worker',
      description: 'Get assigned jobs and provide services',
      icon: <MaterialCommunityIcons name="hammer-wrench" size={40} color={colors.secondary} />,
      color: colors.secondaryLight,
    },
    {
      id: 'admin',
      title: 'Admin',
      description: 'Manage requests, workers, and users',
      icon: <MaterialCommunityIcons name="shield-account" size={40} color={colors.pending} />,
      color: colors.pendingBg,
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <MaterialCommunityIcons name="briefcase-outline" size={48} color={colors.primary} />
        </View>
        <Text style={styles.title}>Welcome!</Text>
        <Text style={styles.subtitle}>Select your role to continue</Text>
      </View>

      <View style={styles.rolesContainer}>
        {roles.map((role) => (
          <TouchableOpacity
            key={role.id}
            style={styles.roleCard}
            onPress={() => handleRoleSelect(role.id)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: role.color }]}>
              {role.icon}
            </View>
            <View style={styles.roleInfo}>
              <Text style={styles.roleTitle}>{role.title}</Text>
              <Text style={styles.roleDescription}>{role.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={colors.textLight} />
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.note}>
        This is a demo app. Select any role to explore the interface.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  rolesContainer: {
    marginBottom: spacing.xl,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  roleInfo: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  roleDescription: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  note: {
    textAlign: 'center',
    fontSize: 13,
    color: colors.textLight,
    fontStyle: 'italic',
  },
});

export default RoleSelectionScreen;

