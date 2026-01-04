import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, borderRadius, spacing, shadows } from '../theme/colors';
import Button from './Button';

const WorkerCard = ({ worker, onAssign, showAssignButton = true }) => {
  return (
    <View style={styles.container}>
      <View style={styles.avatarContainer}>
        <Image source={{ uri: worker.avatar }} style={styles.avatar} />
        <View style={[
          styles.availabilityDot,
          { backgroundColor: worker.availability === 'Available' ? colors.secondary : colors.textLight }
        ]} />
      </View>

      <Text style={styles.name}>{worker.name}</Text>

      <View style={styles.skillsContainer}>
        {(worker.skills || []).slice(0, 3).map((skill, index) => (
          <View key={index} style={styles.skillBadge}>
            <Text style={styles.skillText}>{skill}</Text>
          </View>
        ))}
      </View>

      <View style={styles.ratingRow}>
        <Ionicons name="star-outline" size={16} color={colors.star} />
        <Text style={styles.rating}>
          {worker.rating != null && typeof worker.rating === 'number' && !isNaN(worker.rating)
            ? parseFloat(worker.rating).toFixed(1)
            : 'N/A'}
        </Text>
      </View>

      {worker.distanceText && (
        <View style={styles.distanceRow}>
          <Ionicons name="location" size={14} color={colors.textSecondary} />
          <Text style={styles.distance}>{worker.distanceText}</Text>
        </View>
      )}

      <Text style={styles.availability}>{worker.availability}</Text>

      {showAssignButton && (
        <Button
          title="Assign Worker"
          variant="primary"
          size="small"
          onPress={onAssign}
          style={styles.assignButton}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 160,
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginRight: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: spacing.sm,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: colors.primaryLight,
  },
  availabilityDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.white,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  skillBadge: {
    backgroundColor: colors.borderLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    margin: 2,
  },
  skillText: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  rating: {
    fontSize: 14,
    color: colors.textPrimary,
    marginLeft: 4,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  distance: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: 4,
    fontWeight: '500',
  },
  availability: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  assignButton: {
    width: '100%',
  },
});

export default WorkerCard;

