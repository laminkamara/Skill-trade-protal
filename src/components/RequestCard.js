import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, borderRadius, spacing, shadows } from '../theme/colors';
import StatusBadge from './StatusBadge';
import Button from './Button';

const RequestCard = ({ request, onPress = () => {}, onMessage = () => {}, onRate = () => {}, onCancel = null, userType = 'customer' }) => {
  const showMessageButton = request.status === 'assigned' && request.workerName;
  const showRateButton = request.status === 'completed' && !request.rating;
  const canCancel = (request.status === 'pending' || request.status === 'assigned') && userType === 'customer' && onCancel;

  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <Text style={styles.title}>{request.serviceType}</Text>
        <StatusBadge status={request.status} />
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
        <Text style={styles.infoText}>
          {request.date}, {request.time}
        </Text>
      </View>

      {request.status === 'assigned' && request.workerName && userType === 'customer' && (
        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.infoText}>{request.workerName}</Text>
        </View>
      )}

      {userType === 'worker' && request.customerName && (
        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.infoText}>{request.customerName}</Text>
        </View>
      )}

      {request.location && (
        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.infoText}>{request.location}</Text>
        </View>
      )}

      {request.status === 'pending' && userType === 'customer' && (
        <Text style={styles.pendingNote}>
          Message available after worker assignment
        </Text>
      )}

      <View style={styles.actions}>
        {showMessageButton && (
          <Button
            title="Message Worker"
            variant="primary"
            size="small"
            icon={<Ionicons name="chatbubble-outline" size={16} color={colors.textWhite} />}
            onPress={onMessage}
            style={styles.actionButton}
          />
        )}

        {showRateButton && (
          <Button
            title="Rate Service"
            variant="outline"
            size="small"
            icon={<Ionicons name="arrow-forward" size={16} color={colors.textPrimary} />}
            onPress={onRate}
            style={styles.rateButton}
          />
        )}

        {canCancel && (
          <Button
            title="Cancel Request"
            variant="outline"
            size="small"
            icon={<Ionicons name="close-circle-outline" size={16} color={colors.cancelled} />}
            onPress={() => onCancel(request.id)}
            style={[styles.rateButton, { borderColor: colors.cancelled }]}
          />
        )}
      </View>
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
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.sm,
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
  pendingNote: {
    fontSize: 13,
    color: colors.pending,
    fontStyle: 'italic',
    marginTop: spacing.sm,
  },
  actions: {
    marginTop: spacing.md,
  },
  actionButton: {
    flex: 1,
  },
  rateButton: {
    flex: 1,
    backgroundColor: colors.white,
  },
});

export default RequestCard;

