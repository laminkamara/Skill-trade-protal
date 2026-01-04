import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, borderRadius, spacing, shadows } from '../theme/colors';

const ServiceCategoryCard = ({ category, onPress }) => {
  const getIcon = () => {
    // Use icon from category if available, otherwise fallback to ID-based mapping
    const iconName = category.icon || category.id;
    
    // Icon mapping for common icons
    const iconMap = {
      'hammer': () => <MaterialCommunityIcons name="hammer" size={32} color={colors.primary} />,
      'cut': () => <MaterialCommunityIcons name="scissors-cutting" size={32} color={colors.cancelled} />,
      'water': () => <MaterialCommunityIcons name="water-pump" size={32} color={colors.assigned} />,
      'flash': () => <Ionicons name="flash" size={32} color={colors.pending} />,
      'school': () => <Ionicons name="school" size={32} color={colors.secondary} />,
      'desktop': () => <Ionicons name="desktop" size={32} color={colors.primary} />,
      'broom': () => <Ionicons name="trash" size={32} color={colors.primary} />,
      'brush': () => <Ionicons name="brush" size={32} color={colors.pending} />,
      'leaf': () => <Ionicons name="leaf" size={32} color={colors.success || colors.primary} />,
      'restaurant': () => <Ionicons name="restaurant" size={32} color={colors.assigned} />,
      'car': () => <Ionicons name="car" size={32} color={colors.primary} />,
      'cube': () => <Ionicons name="cube" size={32} color={colors.secondary} />,
      'cube-outline': () => <Ionicons name="cube-outline" size={32} color={colors.secondary} />,
      'camera': () => <Ionicons name="camera" size={32} color={colors.primary} />,
      'flower': () => <Ionicons name="flower" size={32} color={colors.cancelled} />,
      'build': () => <Ionicons name="build" size={32} color={colors.primary} />,
      'paw': () => <Ionicons name="paw" size={32} color={colors.secondary} />,
      'fitness': () => <Ionicons name="fitness" size={32} color={colors.success || colors.primary} />,
      'musical-notes': () => <Ionicons name="musical-notes" size={32} color={colors.pending} />,
      'ellipsis-horizontal': () => <Ionicons name="ellipsis-horizontal" size={32} color={colors.textSecondary} />,
    };

    // Try icon name first, then category ID
    if (iconMap[iconName]) {
      return iconMap[iconName]();
    }

    // Fallback to ID-based mapping for backward compatibility
    switch (category.id) {
      case 'carpentry':
        return <MaterialCommunityIcons name="hammer" size={32} color={colors.primary} />;
      case 'tailoring':
        return <MaterialCommunityIcons name="scissors-cutting" size={32} color={colors.cancelled} />;
      case 'plumbing':
        return <MaterialCommunityIcons name="water-pump" size={32} color={colors.assigned} />;
      case 'electrical':
        return <Ionicons name="flash" size={32} color={colors.pending} />;
      case 'tutoring':
        return <Ionicons name="school" size={32} color={colors.secondary} />;
      case 'digital':
        return <Ionicons name="desktop" size={32} color={colors.primary} />;
      case 'others':
        return <Ionicons name="ellipsis-horizontal" size={32} color={colors.textSecondary} />;
      default:
        return <Ionicons name="construct" size={32} color={colors.primary} />;
    }
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.iconContainer}>
        {getIcon()}
      </View>
      <Text style={styles.name}>{category.name}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '47%',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  name: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    textAlign: 'center',
  },
});

export default ServiceCategoryCard;

