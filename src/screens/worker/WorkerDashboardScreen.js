import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, StatusBar, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '../../theme/colors';
import { StatCard, Card, StarRating } from '../../components';
import { useApp } from '../../context/AppContext';
import api from '../../services/api';

const WorkerDashboardScreen = ({ navigation }) => {
  const { currentUser, jobs, loadUserData } = useApp();
  const workerData = currentUser;
  const [recentReviews, setRecentReviews] = useState([]);
  
  // Check if profile is complete and verified
  const isProfileComplete = currentUser?.profileComplete !== false;
  const isVerified = currentUser?.verification === 'Verified';
  const isPending = currentUser?.verification === 'Pending' || currentUser?.status === 'Pending';
  
  // Calculate stats from jobs
  const jobsAssigned = (jobs || []).filter(j => j.status === 'assigned').length;
  const jobsCompleted = (jobs || []).filter(j => j.status === 'completed').length;

  // Memoize loadRecentReviews to prevent unnecessary re-renders
  const loadRecentReviews = useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      const response = await api.getWorkerReviews(currentUser.id);
      if (response.success) {
        // Get the 3 most recent reviews
        setRecentReviews((response.reviews || []).slice(0, 3));
      }
    } catch (error) {
      console.error('Error loading recent reviews:', error);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    if (currentUser?.id) {
      loadRecentReviews();
    }
  }, [currentUser?.id, currentUser?.rating, currentUser?.review_count, loadRecentReviews]);

  // Refresh reviews when screen comes into focus (e.g., after returning from another screen)
  // Use a ref to prevent multiple simultaneous calls
  const isRefreshingRef = useRef(false);
  
  useFocusEffect(
    useCallback(() => {
      // Prevent multiple simultaneous refresh calls
      if (isRefreshingRef.current) return;
      
      isRefreshingRef.current = true;
      
      const refreshData = async () => {
        try {
          if (currentUser?.id) {
            // Only refresh reviews, don't reload all user data to prevent loops
            loadRecentReviews();
            // Optionally refresh user data silently (without showing loading)
            if (loadUserData) {
              // Call without showing loading indicator to prevent flickering
              loadUserData(false).catch(err => {
                // Silently handle errors
                console.warn('Background refresh failed:', err);
              });
            }
          }
        } finally {
          // Reset the flag after a short delay to allow the refresh to complete
          setTimeout(() => {
            isRefreshingRef.current = false;
          }, 2000);
        }
      };
      
      refreshData();
    }, [loadUserData, loadRecentReviews, currentUser?.id]) // Include currentUser?.id for the check
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <MaterialCommunityIcons name="briefcase-outline" size={24} color={colors.primary} />
          </View>
        </View>

        <Card style={styles.welcomeCard} variant="highlighted">
          <Text style={styles.welcomeTitle}>Welcome back, {workerData?.name?.split(' ')[0] || 'Worker'}!</Text>
          <Text style={styles.welcomeSubtitle}>Here's your job summary at a glance.</Text>
        </Card>

        {/* Pending Approval Banner */}
        {isPending && (
          <Card style={styles.pendingCard}>
            <View style={styles.pendingContent}>
              <MaterialCommunityIcons name="clock-outline" size={32} color={colors.pending} />
              <View style={styles.pendingTextContainer}>
                <Text style={styles.pendingTitle}>Profile Under Review</Text>
                <Text style={styles.pendingMessage}>
                  Your profile has been submitted and is awaiting admin approval. 
                  You'll be able to receive job assignments once approved.
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* Profile Incomplete Banner */}
        {!isProfileComplete && (
          <Card style={styles.incompleteCard}>
            <View style={styles.pendingContent}>
              <MaterialCommunityIcons name="alert-circle-outline" size={32} color={colors.pending} />
              <View style={styles.pendingTextContainer}>
                <Text style={styles.pendingTitle}>Complete Your Profile</Text>
                <Text style={styles.pendingMessage}>
                  Please complete your profile setup to start receiving job assignments.
                </Text>
                <TouchableOpacity
                  style={styles.completeButton}
                  onPress={() => navigation.navigate('Profile', { screen: 'WorkerProfileSetup' })}
                >
                  <Text style={styles.completeButtonText}>Complete Profile</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Card>
        )}

        <View style={styles.statsGrid}>
          <View style={styles.statsRow}>
            <StatCard
              icon={<MaterialCommunityIcons name="briefcase-outline" size={24} color={colors.primary} />}
              label="Jobs Assigned"
              value={jobsAssigned}
              subtitle="New projects await"
              color={colors.textPrimary}
            />
            <StatCard
              icon={<Ionicons name="checkmark-circle-outline" size={24} color={colors.secondary} />}
              label="Jobs Completed"
              value={jobsCompleted}
              subtitle="Great work this month"
              color={colors.textPrimary}
            />
          </View>
          <View style={styles.statsRow}>
            <StatCard
              icon={<Ionicons name="star-outline" size={24} color={colors.star} />}
              label="Average Rating"
              value={workerData?.rating || 0}
              subtitle="Out of 5 stars"
              color={colors.textPrimary}
            />
            <StatCard
              icon={<MaterialCommunityIcons name="comment-text" size={24} color={colors.secondary} />}
              label="Total Reviews"
              value={workerData?.review_count || 0}
              subtitle="Customer reviews"
              color={colors.textPrimary}
            />
          </View>
        </View>

        {/* Recent Reviews Section */}
        {recentReviews.length > 0 && (
          <Card style={styles.reviewsCard}>
            <View style={styles.reviewsHeader}>
              <Text style={styles.sectionTitle}>Recent Reviews</Text>
              <TouchableOpacity onPress={() => navigation.navigate('WorkerProfile')}>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>
            {recentReviews.map((review, index) => (
              <View key={review.id || index} style={styles.reviewItem}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewerInfo}>
                    <Text style={styles.reviewerName}>{review.reviewerName || 'Customer'}</Text>
                    <Text style={styles.serviceType}>{review.serviceType || 'Service'}</Text>
                  </View>
                  <View style={styles.reviewRating}>
                    <StarRating rating={review.rating} size={14} />
                    <Text style={styles.reviewRatingValue}>{review.rating}</Text>
                  </View>
                </View>
                {review.comment && (
                  <Text style={styles.reviewComment} numberOfLines={2}>{review.comment}</Text>
                )}
                <Text style={styles.reviewDate}>{review.date}</Text>
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.white,
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + spacing.md : spacing.xxl + spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  logoContainer: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcomeCard: {
    margin: spacing.lg,
    marginTop: spacing.md,
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  statsGrid: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
  },
  scrollContent: {
    paddingBottom: spacing.xxl + 80, // Extra padding to avoid tab bar overlap
  },
  reviewsCard: {
    margin: spacing.lg,
    marginTop: spacing.md,
  },
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  viewAllText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  reviewItem: {
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingTop: spacing.md,
    marginTop: spacing.md,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  reviewerInfo: {
    flex: 1,
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  pendingCard: {
    margin: spacing.lg,
    marginTop: spacing.md,
    backgroundColor: colors.pendingBg,
    borderLeftWidth: 4,
    borderLeftColor: colors.pending,
  },
  incompleteCard: {
    margin: spacing.lg,
    marginTop: spacing.md,
    backgroundColor: colors.assignedBg,
    borderLeftWidth: 4,
    borderLeftColor: colors.assigned,
  },
  pendingContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  pendingTextContainer: {
    flex: 1,
    marginLeft: spacing.md,
  },
  pendingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  pendingMessage: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  completeButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    marginTop: spacing.sm,
  },
  completeButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  serviceType: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  reviewRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
  reviewRatingValue: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    marginLeft: spacing.xs,
  },
  reviewComment: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.xs,
  },
  reviewDate: {
    fontSize: 12,
    color: colors.textLight,
  },
});

export default WorkerDashboardScreen;

