import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, borderRadius, spacing } from '../theme/colors';

const Button = ({ 
  title, 
  onPress, 
  variant = 'primary', 
  size = 'medium',
  icon,
  loading = false,
  disabled = false,
  style,
  textStyle,
}) => {
  const getButtonStyle = () => {
    switch (variant) {
      case 'primary':
        return {
          bg: disabled ? colors.textLight : colors.primary,
          text: colors.textWhite,
          border: 'transparent',
        };
      case 'secondary':
        return {
          bg: colors.white,
          text: colors.primary,
          border: colors.primary,
        };
      case 'success':
        return {
          bg: colors.secondary,
          text: colors.textWhite,
          border: 'transparent',
        };
      case 'danger':
        return {
          bg: colors.cancelled,
          text: colors.textWhite,
          border: 'transparent',
        };
      case 'outline':
        return {
          bg: 'transparent',
          text: colors.textPrimary,
          border: colors.border,
        };
      default:
        return {
          bg: colors.primary,
          text: colors.textWhite,
          border: 'transparent',
        };
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'small':
        return { paddingVertical: 8, paddingHorizontal: 16, fontSize: 14 };
      case 'large':
        return { paddingVertical: 18, paddingHorizontal: 24, fontSize: 18 };
      default:
        return { paddingVertical: 14, paddingHorizontal: 20, fontSize: 16 };
    }
  };

  const buttonStyle = getButtonStyle();
  const sizeStyle = getSizeStyle();

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: buttonStyle.bg,
          borderColor: buttonStyle.border,
          paddingVertical: sizeStyle.paddingVertical,
          paddingHorizontal: sizeStyle.paddingHorizontal,
        },
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={buttonStyle.text} />
      ) : (
        <>
          {icon}
          <Text style={[styles.text, { color: buttonStyle.text, fontSize: sizeStyle.fontSize }, textStyle]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    gap: spacing.sm,
  },
  text: {
    fontWeight: '600',
  },
});

export default Button;

