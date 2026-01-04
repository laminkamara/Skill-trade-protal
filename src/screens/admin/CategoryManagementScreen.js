import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  StatusBar,
  Modal,
  TextInput,
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '../../theme/colors';
import { Card, Button, Input } from '../../components';
import { useApp } from '../../context/AppContext';
import api from '../../services/api';

const CategoryManagementScreen = () => {
  const { categories, loadCategories } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [categoryName, setCategoryName] = useState('');
  const [categoryIcon, setCategoryIcon] = useState('');

  // Available icons for categories (all valid MaterialCommunityIcons)
  const availableIcons = [
    'wrench', 'hammer', 'toolbox', 'screwdriver', 'format-paint', 'brush',
    'lightbulb', 'pipe', 'water-pump', 'air-conditioner', 'car-wrench',
    'home', 'office-building', 'city', 'warehouse', 'garage',
    'leaf', 'tree', 'flower', 'grass', 'sprout',
    'content-cut', 'needle', 'hanger', 'tshirt-crew',
    'laptop', 'monitor', 'cellphone', 'tablet', 'printer',
    'book-open-variant', 'school', 'account-tie', 'account-tie-hat',
    'chef-hat', 'silverware-fork-knife', 'food', 'coffee',
    'car', 'bike', 'motorbike', 'truck', 'bus',
    'medical-bag', 'hospital', 'stethoscope', 'pill',
    'camera', 'video', 'music', 'gamepad-variant',
    'plumber', 'electrician', 'carpenter', 'painter', 'gardener',
    'tailor', 'tutor', 'chef', 'mechanic', 'cleaner',
    'hammer-wrench', 'toolbox-outline', 'wrench-outline',
  ];

  useEffect(() => {
    loadCategories();
  }, []);

  const handleAddCategory = async () => {
    if (!categoryName.trim()) {
      setError('Category name is required');
      return;
    }
    if (!categoryIcon.trim()) {
      setError('Please select an icon');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await api.createCategory({
        name: categoryName.trim(),
        icon: categoryIcon.trim(),
      });

      if (response.success) {
        Alert.alert('Success', 'Category created successfully!');
        setShowAddModal(false);
        setCategoryName('');
        setCategoryIcon('');
        await loadCategories();
      } else {
        setError(response.error || 'Failed to create category');
      }
    } catch (error) {
      setError(error.message || 'Failed to create category');
    } finally {
      setLoading(false);
    }
  };

  const handleEditCategory = async () => {
    if (!categoryName.trim()) {
      setError('Category name is required');
      return;
    }
    if (!categoryIcon.trim()) {
      setError('Please select an icon');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await api.updateCategory(selectedCategory.id, {
        name: categoryName.trim(),
        icon: categoryIcon.trim(),
      });

      if (response.success) {
        Alert.alert('Success', 'Category updated successfully!');
        setShowEditModal(false);
        setSelectedCategory(null);
        setCategoryName('');
        setCategoryIcon('');
        await loadCategories();
      } else {
        setError(response.error || 'Failed to update category');
      }
    } catch (error) {
      setError(error.message || 'Failed to update category');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = (category) => {
    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${category.name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await api.deleteCategory(category.id);
              if (response.success) {
                Alert.alert('Success', 'Category deleted successfully!');
                await loadCategories();
              } else {
                Alert.alert('Error', response.error || 'Failed to delete category');
              }
            } catch (error) {
              Alert.alert('Error', error.message || 'Failed to delete category');
            }
          },
        },
      ]
    );
  };

  const openEditModal = (category) => {
    setSelectedCategory(category);
    setCategoryName(category.name);
    setCategoryIcon(category.icon);
    setError('');
    setShowEditModal(true);
  };

  const closeModals = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setSelectedCategory(null);
    setCategoryName('');
    setCategoryIcon('');
    setError('');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoContainer}>
            <MaterialCommunityIcons name="shape-outline" size={20} color={colors.primary} />
          </View>
          <Text style={styles.headerTitle}>Category Management</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            setCategoryName('');
            setCategoryIcon('');
            setError('');
            setShowAddModal(true);
          }}
        >
          <Ionicons name="add" size={24} color={colors.white} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Service Categories</Text>
        <Text style={styles.pageSubtitle}>
          Manage service categories that customers can select when creating requests
        </Text>

        {categories && categories.length > 0 ? (
          <View style={styles.categoriesList}>
            {categories.map((category) => (
              <Card key={category.id} style={styles.categoryCard}>
                <View style={styles.categoryContent}>
                  <View style={styles.categoryIconContainer}>
                    <MaterialCommunityIcons
                      name={category.icon || 'shape'}
                      size={32}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryName}>{category.name}</Text>
                    <Text style={styles.categoryId}>ID: {category.id}</Text>
                  </View>
                  <View style={styles.categoryActions}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => openEditModal(category)}
                    >
                      <Ionicons name="create-outline" size={20} color={colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.deleteButton]}
                      onPress={() => handleDeleteCategory(category)}
                    >
                      <Ionicons name="trash-outline" size={20} color={colors.danger || '#F44336'} />
                    </TouchableOpacity>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        ) : (
          <Card style={styles.emptyCard}>
            <MaterialCommunityIcons name="shape-outline" size={48} color={colors.textLight} />
            <Text style={styles.emptyText}>No categories found</Text>
            <Text style={styles.emptySubtext}>Add your first category to get started</Text>
          </Card>
        )}
      </ScrollView>

      {/* Add Category Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={closeModals}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Category</Text>
              <TouchableOpacity onPress={closeModals}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Input
                label="Category Name *"
                value={categoryName}
                onChangeText={(text) => {
                  setCategoryName(text);
                  if (error) setError('');
                }}
                placeholder="e.g., Plumbing, Electrical, Carpentry"
                icon="text-outline"
                error={error && !categoryIcon ? error : ''}
              />

              <View style={styles.iconSection}>
                <Text style={styles.iconLabel}>Select Icon *</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.iconScrollView}
                >
                  <View style={styles.iconGrid}>
                    {availableIcons.map((icon) => (
                      <TouchableOpacity
                        key={icon}
                        style={[
                          styles.iconOption,
                          categoryIcon === icon && styles.iconOptionSelected,
                        ]}
                        onPress={() => {
                          setCategoryIcon(icon);
                          if (error) setError('');
                        }}
                      >
                        <MaterialCommunityIcons
                          name={icon}
                          size={24}
                          color={categoryIcon === icon ? colors.white : colors.textPrimary}
                        />
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
                {error && categoryIcon && (
                  <Text style={styles.errorText}>{error}</Text>
                )}
              </View>

              {error && (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <View style={styles.modalActions}>
                <Button
                  title="Cancel"
                  variant="outline"
                  onPress={closeModals}
                  style={styles.modalButton}
                />
                <Button
                  title="Add Category"
                  onPress={handleAddCategory}
                  loading={loading}
                  style={styles.modalButton}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Edit Category Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        transparent={true}
        onRequestClose={closeModals}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Category</Text>
              <TouchableOpacity onPress={closeModals}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Input
                label="Category Name *"
                value={categoryName}
                onChangeText={(text) => {
                  setCategoryName(text);
                  if (error) setError('');
                }}
                placeholder="e.g., Plumbing, Electrical, Carpentry"
                icon="text-outline"
                error={error && !categoryIcon ? error : ''}
              />

              <View style={styles.iconSection}>
                <Text style={styles.iconLabel}>Select Icon *</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.iconScrollView}
                >
                  <View style={styles.iconGrid}>
                    {availableIcons.map((icon) => (
                      <TouchableOpacity
                        key={icon}
                        style={[
                          styles.iconOption,
                          categoryIcon === icon && styles.iconOptionSelected,
                        ]}
                        onPress={() => {
                          setCategoryIcon(icon);
                          if (error) setError('');
                        }}
                      >
                        <MaterialCommunityIcons
                          name={icon}
                          size={24}
                          color={categoryIcon === icon ? colors.white : colors.textPrimary}
                        />
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
                {error && categoryIcon && (
                  <Text style={styles.errorText}>{error}</Text>
                )}
              </View>

              {error && (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <View style={styles.modalActions}>
                <Button
                  title="Cancel"
                  variant="outline"
                  onPress={closeModals}
                  style={styles.modalButton}
                />
                <Button
                  title="Update Category"
                  onPress={handleEditCategory}
                  loading={loading}
                  style={styles.modalButton}
                />
              </View>
            </ScrollView>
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
  addButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  scrollContent: {
    paddingBottom: spacing.xxl + 80,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  pageSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  categoriesList: {
    gap: spacing.md,
  },
  categoryCard: {
    marginBottom: spacing.sm,
  },
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIconContainer: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs / 2,
  },
  categoryId: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  categoryActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButton: {
    backgroundColor: '#FFEBEE',
  },
  emptyCard: {
    alignItems: 'center',
    padding: spacing.xxl,
    marginTop: spacing.xl,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: spacing.md,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: '90%',
    ...shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalBody: {
    padding: spacing.lg,
  },
  iconSection: {
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  iconLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  iconScrollView: {
    marginVertical: spacing.sm,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  iconOption: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
  },
  iconOptionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  errorContainer: {
    marginTop: spacing.sm,
    marginBottom: spacing.md,
    padding: spacing.sm,
    backgroundColor: '#FFEBEE',
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: '#F44336',
  },
  errorText: {
    color: '#C62828',
    fontSize: 14,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  modalButton: {
    flex: 1,
  },
});

export default CategoryManagementScreen;

