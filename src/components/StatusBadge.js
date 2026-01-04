import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, borderRadius } from '../theme/colors';

const StatusBadge = ({ status }) => {
  const getStatusStyle = () => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return { bg: colors.pendingBg, text: colors.pending };
      case 'assigned':
        return { bg: colors.assignedBg, text: colors.assigned };
      case 'completed':
        return { bg: colors.completedBg, text: colors.completed };
      case 'cancelled':
      case 'blocked':
        return { bg: colors.cancelledBg, text: colors.cancelled };
      case 'active':
        return { bg: colors.completedBg, text: colors.completed };
      case 'verified':
        return { bg: colors.verifiedBg, text: colors.verified };
      default:
        return { bg: colors.borderLight, text: colors.textSecondary };
    }
  };

  const statusStyle = getStatusStyle();

  return (
    <View style={[styles.badge, { backgroundColor: statusStyle.bg }]}>
      <Text style={[styles.text, { color: statusStyle.text }]}>
        {status}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});

export default StatusBadge;

