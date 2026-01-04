import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, borderRadius, spacing } from '../theme/colors';

const SkillTag = ({ skill }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{skill}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.skillBg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  text: {
    fontSize: 13,
    color: colors.skillText,
    fontWeight: '500',
  },
});

export default SkillTag;

