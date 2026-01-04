import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, StatusBar, Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LineChart } from 'react-native-chart-kit';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '../../theme/colors';
import { Card, StatCard } from '../../components';
import { useApp } from '../../context/AppContext';

const screenWidth = Dimensions.get('window').width;

const AdminDashboardScreen = ({ navigation }) => {
  const { stats, allRequests, loadUserData } = useApp();

  // Refresh data when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      loadUserData();
    }, [loadUserData])
  );

  // Calculate request trends for last 7 days from real data
  const lineChartData = useMemo(() => {
    const today = new Date();
    const last7Days = [];
    const dayLabels = [];
    const requestCounts = [];

    // Generate last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      last7Days.push(date);
      
      // Get day label (Mon, Tue, etc.)
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      dayLabels.push(dayNames[date.getDay()]);
    }

    // Count requests for each day
    last7Days.forEach((day) => {
      const dayStart = new Date(day);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(day);
      dayEnd.setHours(23, 59, 59, 999);

      const count = allRequests.filter((req) => {
        if (!req.created_at && !req.createdAt) return false;
        
        // Handle different date formats
        let requestDate;
        if (req.created_at) {
          requestDate = new Date(req.created_at);
        } else if (req.createdAt) {
          requestDate = new Date(req.createdAt);
        } else {
          return false;
        }

        return requestDate >= dayStart && requestDate <= dayEnd;
      }).length;

      requestCounts.push(count);
    });

    return {
      labels: dayLabels,
      datasets: [
        {
          data: requestCounts,
          color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
          strokeWidth: 2,
        },
      ],
    };
  }, [allRequests]);

  const chartConfig = {
    backgroundColor: colors.white,
    backgroundGradientFrom: colors.white,
    backgroundGradientTo: colors.white,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: colors.primary,
    },
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoContainer}>
            <MaterialCommunityIcons name="briefcase-outline" size={20} color={colors.primary} />
          </View>
          <Text style={styles.headerTitle}>Skill Trade Portal Admin</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.welcomeText}>Welcome, Admin User</Text>
          <Image 
            source={{ uri: 'https://randomuser.me/api/portraits/women/68.jpg' }} 
            style={styles.adminAvatar}
          />
        </View>
      </View>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Admin Dashboard</Text>

        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Total Users</Text>
              <MaterialCommunityIcons name="account-group-outline" size={24} color={colors.primary} />
            </View>
            <Text style={styles.statValue}>{stats.totalUsers.toLocaleString()}</Text>
          </Card>

          <Card style={styles.statCard}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Pending Requests</Text>
              <MaterialCommunityIcons name="clipboard-list-outline" size={24} color={colors.pending} />
            </View>
            <Text style={styles.statValue}>{stats.pendingRequests}</Text>
          </Card>

          <Card style={styles.statCard}>
            <View style={styles.statHeader}>
              <Text style={styles.statLabel}>Active Jobs</Text>
              <MaterialCommunityIcons name="briefcase-outline" size={24} color={colors.secondary} />
            </View>
            <Text style={styles.statValue}>{stats.activeJobs}</Text>
          </Card>
        </View>

        <Card style={styles.analyticsCard}>
          <Text style={styles.analyticsTitle}>Request Trends (Last 7 Days)</Text>
          {lineChartData.datasets[0].data.some(count => count > 0) ? (
            <LineChart
              data={lineChartData}
              width={screenWidth - spacing.lg * 4}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          ) : (
            <View style={styles.noDataContainer}>
              <Text style={styles.noDataText}>No request data available for the last 7 days</Text>
            </View>
          )}
        </Card>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + spacing.md : spacing.xxl + spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoContainer: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginRight: spacing.sm,
  },
  adminAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  scrollContent: {
    paddingBottom: spacing.xxl + 80, // Extra padding to avoid tab bar overlap
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    minWidth: '47%',
    padding: spacing.md,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    flex: 1,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  analyticsCard: {
    marginBottom: spacing.lg,
    padding: spacing.md,
  },
  analyticsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  chart: {
    marginVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  noDataContainer: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  noDataText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});

export default AdminDashboardScreen;

