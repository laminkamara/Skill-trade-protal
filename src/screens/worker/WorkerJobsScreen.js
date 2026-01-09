import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '../../theme/colors';
import { JobCard } from '../../components';
import { useApp } from '../../context/AppContext';

const WorkerJobsScreen = ({ navigation }) => {
  const { jobs, completeJob } = useApp();
  const [filter, setFilter] = useState('all');
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  const filteredJobs = jobs.filter(job => {
    if (filter === 'all') return true;
    return job.status === filter;
  });

  const handleJobPress = (job) => {
    if (job.status === 'assigned') {
      // Navigate to WorkerChat screen in MessagesStack using nested navigation
      navigation.navigate('Messages', {
        screen: 'WorkerChat',
        params: {
          participantName: job.customerName,
          jobId: job.id,
          customerId: job.customerId,
          requestId: job.requestId,
          conversationId: job.conversationId
        }
      });
    }
  };

  const handleCompleteJob = (jobId) => {
    const job = jobs.find(j => j.id === jobId);
    if (!job) return;

    Alert.alert(
      'Mark Job as Complete',
      `Are you sure you have completed the job for ${job.customerName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark Complete',
          onPress: () => {
            completeJob(jobId);
            Alert.alert('Success', 'Job marked as complete successfully!');
          },
        },
      ]
    );
  };

  const renderJob = ({ item }) => (
    <JobCard
      job={item}
      onPress={() => handleJobPress(item)}
      onComplete={handleCompleteJob}
    />
  );

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'assigned', label: 'Assigned' },
    { id: 'completed', label: 'Completed' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      <View style={styles.header}>
        <Text style={styles.title}>Assigned Jobs</Text>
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
        data={filteredJobs}
        renderItem={renderJob}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="briefcase-outline" size={64} color={colors.textLight} />
            <Text style={styles.emptyText}>No jobs found</Text>
            <Text style={styles.emptySubtext}>
              Jobs assigned by admin will appear here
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
    textAlign: 'center',
  },
});

export default WorkerJobsScreen;

