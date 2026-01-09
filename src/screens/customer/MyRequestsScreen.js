import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '../../theme/colors';
import { RequestCard } from '../../components';
import { useApp } from '../../context/AppContext';

const MyRequestsScreen = ({ navigation }) => {
  const { requests, cancelRequest } = useApp();
  const [filter, setFilter] = useState('all');
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  const filteredRequests = requests.filter(req => {
    if (filter === 'all') return true;
    return req.status === filter;
  });

  const handleMessage = (request) => {
    // Navigate to Chat screen in MessagesStack using nested navigation
    navigation.navigate('Messages', {
      screen: 'Chat',
      params: {
        participantName: request.workerName,
        requestId: request.id,
        workerId: request.workerId,
        conversationId: request.conversationId
      }
    });
  };

  const handleRate = (request) => {
    navigation.navigate('RateService', { request });
  };

  const handleCancel = (requestId) => {
    const request = requests.find(r => r.id === requestId);
    if (!request) return;

    Alert.alert(
      'Cancel Request',
      `Are you sure you want to cancel your ${request.serviceType} request?`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            const result = await cancelRequest(requestId);
            if (result.success) {
              Alert.alert('Success', 'Request cancelled successfully');
            } else {
              Alert.alert('Error', result.error || 'Failed to cancel request');
            }
          },
        },
      ]
    );
  };

  const renderRequest = ({ item }) => (
    <RequestCard
      request={item}
      onMessage={() => handleMessage(item)}
      onRate={() => handleRate(item)}
      onCancel={handleCancel}
      userType="customer"
    />
  );

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'assigned', label: 'Assigned' },
    { id: 'completed', label: 'Completed' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      <View style={styles.header}>
        <Text style={styles.title}>My Requests</Text>
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowFilterMenu(!showFilterMenu)}
        >
          <Ionicons name="filter" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {showFilterMenu && (
        <View style={styles.filterMenu}>
          {filters.map((f) => (
            <TouchableOpacity
              key={f.id}
              style={[styles.filterOption, filter === f.id && styles.filterOptionActive]}
              onPress={() => {
                setFilter(f.id);
                setShowFilterMenu(false);
              }}
            >
              <Text style={[
                styles.filterOptionText,
                filter === f.id && styles.filterOptionTextActive
              ]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <FlatList
        data={filteredRequests}
        renderItem={renderRequest}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={64} color={colors.textLight} />
            <Text style={styles.emptyText}>No requests found</Text>
            <Text style={styles.emptySubtext}>
              Submit a new request to get started
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + spacing.md : spacing.xxl + spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  filterButton: {
    padding: spacing.sm,
  },
  filterMenu: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  filterOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.borderLight,
  },
  filterOptionActive: {
    backgroundColor: colors.primary,
  },
  filterOptionText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  filterOptionTextActive: {
    color: colors.textWhite,
    fontWeight: '500',
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl + 80, // Extra padding to avoid tab bar overlap
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: spacing.xxl * 2,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textLight,
    marginTop: spacing.xs,
  },
});

export default MyRequestsScreen;

