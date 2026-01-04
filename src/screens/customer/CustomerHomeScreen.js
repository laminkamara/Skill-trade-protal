import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, StatusBar } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '../../theme/colors';
import { ServiceCategoryCard } from '../../components';
import { useApp } from '../../context/AppContext';

const CustomerHomeScreen = ({ navigation }) => {
  const { currentUser, categories, loadCategories } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCategoryPress = (category) => {
    navigation.navigate('NewRequest', { category });
  };

  const filteredCategories = (categories || []).filter(cat =>
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <MaterialCommunityIcons name="briefcase-outline" size={24} color={colors.primary} />
          </View>
          <Text style={styles.greeting}>Hello, {currentUser?.name?.split(' ')[0] || 'Customer'}!</Text>
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color={colors.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search for a service type..."
              placeholderTextColor={colors.textLight}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Pending Approval Banner */}
        {currentUser?.verification === 'Pending' && currentUser?.profileComplete && (
          <View style={styles.pendingBanner}>
            <MaterialCommunityIcons name="clock-outline" size={24} color={colors.pending} />
            <View style={styles.pendingTextContainer}>
              <Text style={styles.pendingTitle}>Profile Under Review</Text>
              <Text style={styles.pendingMessage}>
                Your profile has been submitted and is awaiting admin approval.
              </Text>
            </View>
          </View>
        )}

        <View style={styles.noteContainer}>
          <Text style={styles.noteText}>
            A skilled worker will be assigned by admin.
          </Text>
        </View>

        <View style={styles.categoriesSection}>
          <Text style={styles.sectionTitle}>Service Categories</Text>
          <View style={styles.categoriesGrid}>
            {filteredCategories.map((category) => (
              <ServiceCategoryCard
                key={category.id}
                category={category}
                onPress={() => handleCategoryPress(category)}
              />
            ))}
          </View>
        </View>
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
    borderBottomLeftRadius: borderRadius.xl,
    borderBottomRightRadius: borderRadius.xl,
  },
  logoContainer: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  searchContainer: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    ...shadows.sm,
  },
  searchInput: {
    flex: 1,
    marginLeft: spacing.sm,
    fontSize: 16,
    color: colors.textPrimary,
  },
  pendingBanner: {
    flexDirection: 'row',
    backgroundColor: colors.pendingBg || '#FFF3E0',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    gap: spacing.sm,
    borderLeftWidth: 4,
    borderLeftColor: colors.pending || '#FF9800',
  },
  pendingTextContainer: {
    flex: 1,
  },
  pendingTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.pending || '#FF9800',
    marginBottom: spacing.xs / 2,
  },
  pendingMessage: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  noteContainer: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  noteText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  categoriesSection: {
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});

export default CustomerHomeScreen;

