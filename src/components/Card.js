import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, borderRadius, spacing, shadows } from '../theme/colors';

const Card = ({ children, style, onPress, variant = 'default' }) => {
  const getVariantStyle = () => {
    switch (variant) {
      case 'elevated':
        return shadows.lg;
      case 'outlined':
        return { borderWidth: 1, borderColor: colors.border };
      case 'highlighted':
        return { borderLeftWidth: 4, borderLeftColor: colors.primary };
      default:
        return shadows.sm;
    }
  };

  const variantStyle = getVariantStyle();

  if (onPress) {
    return (
      <TouchableOpacity
        style={[styles.card, variantStyle, style]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.card, variantStyle, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
  },
});

export default Card;

