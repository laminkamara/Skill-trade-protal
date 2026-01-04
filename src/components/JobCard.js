import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, borderRadius, spacing, shadows } from '../theme/colors';
import StatusBadge from './StatusBadge';
import Button from './Button';

const JobCard = ({ job, onPress = () => {}, onComplete = null }) => {
  const canComplete = job.status === 'assigned' && onComplete;

  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <Text style={styles.customerName}>{job.customerName}</Text>
        <StatusBadge status={job.status} />
      </View>

      <View style={styles.infoRow}>
        <MaterialCommunityIcons name="briefcase-outline" size={16} color={colors.textSecondary} />
        <Text style={styles.infoText}>{job.serviceType}</Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
        <Text style={styles.infoText}>{job.date}</Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
        <Text style={styles.infoText}>{job.location}</Text>
      </View>

      {canComplete && (
        <View style={styles.actionContainer}>
          <Button
            title="Mark as Complete"
            variant="primary"
            size="small"
            icon={<Ionicons name="checkmark-circle-outline" size={16} color={colors.textWhite} />}
            onPress={() => onComplete(job.id)}
            style={styles.completeButton}
          />
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    ...shadows.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  infoText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
  },
  actionContainer: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  completeButton: {
    marginTop: 0,
  },
});

export default JobCard;

