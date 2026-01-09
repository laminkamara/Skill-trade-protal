import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, StatusBar, Modal, ScrollView, Image } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '../../theme/colors';
import { StatusBadge, Button, Card, WorkerCard } from '../../components';
import { useApp } from '../../context/AppContext';
import api from '../../services/api';

const RequestManagementScreen = ({ navigation }) => {
  const { allRequests, assignWorker, categories } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [workerSearch, setWorkerSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [sortBy, setSortBy] = useState('rating'); // 'rating', 'name', 'category'
  const [availableWorkers, setAvailableWorkers] = useState([]);
  const [loadingWorkers, setLoadingWorkers] = useState(false);

  const filters = ['All Statuses', 'Pending', 'Assigned', 'Completed', 'Cancelled'];
  const sortOptions = [
    { value: 'rating', label: 'Highest Rating' },
    { value: 'name', label: 'Name (A-Z)' },
    { value: 'category', label: 'Category' },
    { value: 'distance', label: 'Nearest' },
  ];

  // Load workers when assign modal opens or search/category changes
  useEffect(() => {
    if (showAssignModal) {
      loadWorkers();
    }
  }, [showAssignModal, workerSearch, selectedCategory]);

  const loadWorkers = async () => {
    try {
      setLoadingWorkers(true);
      // Get category ID from selected category name
      let categoryId = '';
      if (selectedCategory !== 'All Categories') {
        const category = categories.find(cat => cat.name === selectedCategory);
        if (category) {
          categoryId = category.id;
        }
      }
      
      // Get request location for distance calculation
      const requestLocation = selectedRequest?.location || '';
      
      const response = await api.getAvailableWorkers(workerSearch, categoryId, requestLocation);
      if (response.success) {
        setAvailableWorkers(response.workers || []);
      }
      setLoadingWorkers(false);
    } catch (error) {
      console.error('Error loading workers:', error);
      setLoadingWorkers(false);
    }
  };

  // Memoized filtered requests with enhanced search
  const filteredRequests = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return allRequests.filter(req => {
      const matchesSearch = !query || 
        req.service?.toLowerCase().includes(query) ||
        req.customer?.toLowerCase().includes(query) ||
        req.location?.toLowerCase().includes(query) ||
        req.description?.toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'All Statuses' || req.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [allRequests, searchQuery, statusFilter]);

  // Memoized filtered and sorted workers
  const filteredAndSortedWorkers = useMemo(() => {
    let workers = [...availableWorkers];
    
    // Apply search filter
    const query = workerSearch.toLowerCase().trim();
    if (query) {
      workers = workers.filter(worker =>
        worker.name?.toLowerCase().includes(query) ||
        worker.skills?.some(skill => skill.toLowerCase().includes(query))
      );
    }

    // Additional frontend filtering by category (if backend didn't filter)
    // This is a fallback - backend should handle category filtering
    if (selectedCategory !== 'All Categories') {
      const categoryName = selectedCategory.toLowerCase();
      workers = workers.filter(worker =>
        worker.skills?.some(skill => 
          skill.toLowerCase().includes(categoryName)
        ) || worker.category?.toLowerCase() === categoryName
      );
    }

    // Sort workers
    workers.sort((a, b) => {
      switch (sortBy) {
        case 'distance':
          // Sort by distance (nearest first)
          if (a.distance !== null && b.distance !== null) {
            return a.distance - b.distance;
          }
          if (a.distance !== null) return -1;
          if (b.distance !== null) return 1;
          // If no distance, fall back to rating
          return (b.rating || 0) - (a.rating || 0);
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'name':
          return (a.name || '').localeCompare(b.name || '');
        case 'category':
          // Sort by first skill alphabetically
          const aSkill = a.skills?.[0] || '';
          const bSkill = b.skills?.[0] || '';
          return aSkill.localeCompare(bSkill);
        default:
          return 0;
      }
    });

    return workers;
  }, [availableWorkers, workerSearch, selectedCategory, sortBy, selectedRequest]);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  const clearWorkerSearch = useCallback(() => {
    setWorkerSearch('');
  }, []);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  const resetFilters = () => {
    setWorkerSearch('');
    setSelectedCategory('All Categories');
    setSortBy('rating');
  };

  const handleAssignPress = (request) => {
    setSelectedRequest(request);
    // Auto-select the category based on request's category
    if (request.categoryName) {
      setSelectedCategory(request.categoryName);
    } else {
      setSelectedCategory('All Categories');
    }
    setWorkerSearch(''); // Reset search
    setSortBy('rating'); // Reset sort
    setShowAssignModal(true);
  };

  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setShowDetailsModal(true);
  };

  const handleAssignWorker = async (worker) => {
    const result = await assignWorker(selectedRequest.id, worker);
    if (result.success) {
      setShowAssignModal(false);
      setSelectedRequest(null);
      setWorkerSearch('');
    }
  };

  const renderRequest = ({ item }) => (
    <Card style={styles.requestCard}>
      <View style={styles.requestHeader}>
        <Text style={styles.serviceName}>{item.service}</Text>
        <StatusBadge status={item.status} />
      </View>
      
      <View style={styles.requestInfo}>
        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.infoText}>{item.customer}</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.infoText}>{item.location}</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.infoText}>{item.date} at {item.time}</Text>
        </View>
        <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
      </View>
      
      <View style={styles.actionButtons}>
        <Button
          title="View Details"
          variant="outline"
          size="small"
          icon={<Ionicons name="eye-outline" size={16} color={colors.textPrimary} />}
          onPress={() => handleViewDetails(item)}
          style={styles.viewButton}
        />
        {item.status === 'Pending' && (
          <Button
            title="Assign Worker"
            variant="success"
            size="small"
            icon={<MaterialCommunityIcons name="account-plus" size={16} color={colors.textWhite} />}
            onPress={() => handleAssignPress(item)}
            style={styles.assignButton}
          />
        )}
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      <View style={styles.header}>
        <Text style={styles.title}>Request Management</Text>
      </View>

      <View style={styles.filtersRow}>
        <TouchableOpacity 
          style={styles.filterDropdown}
          onPress={() => setShowFilterMenu(!showFilterMenu)}
        >
          <Ionicons name="filter" size={18} color={colors.textSecondary} />
          <Text style={styles.filterText}>{statusFilter}</Text>
          <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
        </TouchableOpacity>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search requests..."
            placeholderTextColor={colors.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
              <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {showFilterMenu && (
        <View style={styles.filterMenu}>
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[styles.filterOption, statusFilter === filter && styles.filterOptionActive]}
              onPress={() => {
                setStatusFilter(filter);
                setShowFilterMenu(false);
              }}
            >
              <Text style={[
                styles.filterOptionText,
                statusFilter === filter && styles.filterOptionTextActive
              ]}>
                {filter}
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
      />

      {/* Assign Worker Modal */}
      <Modal
        visible={showAssignModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAssignModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Assign Worker</Text>
              <TouchableOpacity onPress={() => setShowAssignModal(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.modalScrollView}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalScrollContent}
            >
              {selectedRequest && (
                <Card style={styles.requestDetails} variant="highlighted">
                  <View style={styles.requestDetailsHeader}>
                    <Text style={styles.requestDetailsTitle}>{selectedRequest.service}</Text>
                    <StatusBadge status={selectedRequest.status} />
                  </View>
                  <Text style={styles.detailText}>Customer: {selectedRequest.customer}</Text>
                  <Text style={styles.detailText}>Date & Time: {selectedRequest.date} at {selectedRequest.time}</Text>
                  <Text style={styles.detailText}>Location: {selectedRequest.location}</Text>
                  <Text style={styles.detailLabel}>Description:</Text>
                  <Text style={styles.detailDescription}>{selectedRequest.description}</Text>
                </Card>
              )}

              {/* Search and Filter Section */}
              <View style={styles.workerFiltersContainer}>
                {/* Selected Category Banner */}
                {selectedCategory !== 'All Categories' && (
                  <Card style={styles.selectedCategoryBanner} variant="highlighted">
                    <View style={styles.selectedCategoryContent}>
                      <MaterialCommunityIcons name="filter-check" size={24} color={colors.primary} />
                      <View style={styles.selectedCategoryText}>
                        <Text style={styles.selectedCategoryLabel}>Showing workers for:</Text>
                        <Text style={styles.selectedCategoryName}>{selectedCategory}</Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => handleCategoryChange('All Categories')}
                        style={styles.clearCategoryButton}
                      >
                        <Ionicons name="close-circle" size={24} color={colors.textSecondary} />
                      </TouchableOpacity>
                    </View>
                  </Card>
                )}

                <View style={styles.workerSearchBar}>
                  <Ionicons name="search" size={18} color={colors.textSecondary} />
                  <TextInput
                    style={styles.workerSearchInput}
                    placeholder="Search workers by skill or name..."
                    placeholderTextColor={colors.textLight}
                    value={workerSearch}
                    onChangeText={setWorkerSearch}
                  />
                  {workerSearch.length > 0 && (
                    <TouchableOpacity onPress={clearWorkerSearch} style={styles.clearButton}>
                      <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
                    </TouchableOpacity>
                  )}
                </View>

                {/* Category Filter */}
                <View style={styles.filterRow}>
                  <Text style={styles.filterLabel}>Select Category:</Text>
                  <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoryFilterContainer}
                  >
                    <TouchableOpacity
                      style={[
                        styles.categoryFilterChip,
                        selectedCategory === 'All Categories' && styles.categoryFilterChipActive
                      ]}
                      onPress={() => handleCategoryChange('All Categories')}
                    >
                      <Text style={[
                        styles.categoryFilterText,
                        selectedCategory === 'All Categories' && styles.categoryFilterTextActive
                      ]}>
                        All
                      </Text>
                    </TouchableOpacity>
                    {categories.map((category) => (
                      <TouchableOpacity
                        key={category.id}
                        style={[
                          styles.categoryFilterChip,
                          selectedCategory === category.name && styles.categoryFilterChipActive
                        ]}
                        onPress={() => handleCategoryChange(category.name)}
                      >
                        <Text style={[
                          styles.categoryFilterText,
                          selectedCategory === category.name && styles.categoryFilterTextActive
                        ]}>
                          {category.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Sort Options */}
                <View style={styles.filterRow}>
                  <Text style={styles.filterLabel}>Sort by:</Text>
                  <View style={styles.sortContainer}>
                    {sortOptions.map((option) => (
                      <TouchableOpacity
                        key={option.value}
                        style={[
                          styles.sortOption,
                          sortBy === option.value && styles.sortOptionActive
                        ]}
                        onPress={() => setSortBy(option.value)}
                      >
                        <Text style={[
                          styles.sortOptionText,
                          sortBy === option.value && styles.sortOptionTextActive
                        ]}>
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                    <TouchableOpacity
                      style={[
                        styles.sortOption,
                        sortBy === 'distance' && styles.sortOptionActive
                      ]}
                      onPress={() => setSortBy('distance')}
                    >
                      <Text style={[
                        styles.sortOptionText,
                        sortBy === 'distance' && styles.sortOptionTextActive
                      ]}>
                        Nearest
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Results Count */}
                <Text style={styles.resultsCount}>
                  {filteredAndSortedWorkers.length} worker{filteredAndSortedWorkers.length !== 1 ? 's' : ''} found
                  {selectedCategory !== 'All Categories' && ` in ${selectedCategory}`}
                </Text>
              </View>

              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.workersRow}
                style={styles.workersScrollView}
              >
                {loadingWorkers ? (
                  <View style={styles.noWorkersContainer}>
                    <Text style={styles.noWorkersText}>Loading workers...</Text>
                  </View>
                ) : filteredAndSortedWorkers.length > 0 ? (
                  filteredAndSortedWorkers.map((worker) => (
                    <WorkerCard
                      key={worker.id}
                      worker={worker}
                      onAssign={() => handleAssignWorker(worker)}
                    />
                  ))
                ) : (
                  <View style={styles.noWorkersContainer}>
                    <Ionicons name="person-outline" size={48} color={colors.textLight} />
                    <Text style={styles.noWorkersText}>No workers found</Text>
                    <Text style={styles.noWorkersSubtext}>
                      Try adjusting your search or category filter
                    </Text>
                  </View>
                )}
              </ScrollView>
            </ScrollView>

            <View style={styles.modalActions}>
              <Button
                title="Reset Filters"
                variant="outline"
                size="small"
                onPress={resetFilters}
                style={styles.resetButton}
              />
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => {
                  setShowAssignModal(false);
                  resetFilters();
                }}
                style={styles.cancelButton}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* View Details Modal */}
      <Modal
        visible={showDetailsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDetailsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Request Details</Text>
              <TouchableOpacity onPress={() => setShowDetailsModal(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {selectedRequest && (
              <ScrollView 
                style={styles.modalScrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.modalScrollContent}
              >
                <Card style={styles.requestDetails} variant="highlighted">
                  <View style={styles.requestDetailsHeader}>
                    <Text style={styles.requestDetailsTitle}>{selectedRequest.service}</Text>
                    <StatusBadge status={selectedRequest.status} />
                  </View>
                  
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Customer:</Text>
                    <Text style={styles.detailValue}>{selectedRequest.customer}</Text>
                  </View>
                  
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Date & Time:</Text>
                    <Text style={styles.detailValue}>{selectedRequest.date} at {selectedRequest.time}</Text>
                  </View>
                  
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Location:</Text>
                    <Text style={styles.detailValue}>{selectedRequest.location}</Text>
                  </View>
                  
                  {selectedRequest.workerName && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailLabel}>Assigned Worker:</Text>
                      <Text style={styles.detailValue}>{selectedRequest.workerName}</Text>
                    </View>
                  )}
                  
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Description:</Text>
                    <Text style={styles.detailValue}>{selectedRequest.description}</Text>
                  </View>
                </Card>

                {selectedRequest.status === 'Pending' && (
                  <Button
                    title="Assign Worker"
                    variant="success"
                    icon={<MaterialCommunityIcons name="account-plus" size={20} color={colors.textWhite} />}
                    onPress={() => {
                      setShowDetailsModal(false);
                      setShowAssignModal(true);
                    }}
                    style={styles.assignFromDetailsButton}
                  />
                )}
              </ScrollView>
            )}

            <Button
              title="Close"
              variant="outline"
              onPress={() => setShowDetailsModal(false)}
              style={styles.closeButton}
            />
          </View>
        </View>
      </Modal>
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
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  filtersRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  filterDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  filterText: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: spacing.sm,
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: spacing.sm,
  },
  clearButton: {
    padding: spacing.xs,
    marginLeft: spacing.xs,
  },
  filterMenu: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    ...shadows.md,
  },
  filterOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  filterOptionActive: {
    backgroundColor: colors.primaryLight,
  },
  filterOptionText: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  filterOptionTextActive: {
    color: colors.primary,
    fontWeight: '500',
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl + 80, // Extra padding to avoid tab bar overlap
  },
  requestCard: {
    marginBottom: spacing.md,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  serviceName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
  },
  requestInfo: {
    marginBottom: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  infoText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
  },
  description: {
    fontSize: 14,
    color: colors.textLight,
    marginTop: spacing.sm,
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  viewButton: {
    flex: 1,
  },
  assignButton: {
    flex: 1,
  },
  detailSection: {
    marginBottom: spacing.md,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  detailValue: {
    fontSize: 16,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  assignFromDetailsButton: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  closeButton: {
    marginTop: spacing.sm,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    maxHeight: '90%',
    width: '100%',
    flex: 1,
  },
  modalScrollView: {
    flex: 1,
    marginBottom: spacing.md,
  },
  modalScrollContent: {
    paddingBottom: spacing.sm,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  requestDetails: {
    marginBottom: spacing.md,
  },
  requestDetailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  requestDetailsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  detailText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  detailDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  workerFiltersContainer: {
    marginBottom: spacing.md,
  },
  workerSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.borderLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  workerSearchInput: {
    flex: 1,
    marginLeft: spacing.sm,
    fontSize: 14,
    color: colors.textPrimary,
  },
  filterRow: {
    marginBottom: spacing.md,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  categoryFilterContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  categoryFilterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.borderLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryFilterChipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  categoryFilterText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  categoryFilterTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  sortContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  sortOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    backgroundColor: colors.borderLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sortOptionActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  sortOptionText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  sortOptionTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  resultsCount: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    fontStyle: 'italic',
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  resetButton: {
    flex: 1,
  },
  workersRow: {
    paddingVertical: spacing.sm,
    paddingRight: spacing.md,
  },
  workersScrollView: {
    marginBottom: spacing.sm,
  },
  noWorkersContainer: {
    width: 300,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  noWorkersText: {
    fontSize: 14,
    color: colors.textLight,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  noWorkersSubtext: {
    fontSize: 12,
    color: colors.textLight,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  cancelButton: {
    flex: 1,
  },
  selectedCategoryBanner: {
    marginBottom: spacing.md,
    backgroundColor: colors.primaryLight,
  },
  selectedCategoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  selectedCategoryText: {
    flex: 1,
  },
  selectedCategoryLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  selectedCategoryName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  clearCategoryButton: {
    padding: spacing.xs,
  },
});

export default RequestManagementScreen;

