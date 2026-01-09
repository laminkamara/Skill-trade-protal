import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, StatusBar, Alert, Modal, ScrollView, Linking, Platform } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { colors, spacing, borderRadius, shadows } from '../../theme/colors';
import { StatusBadge, Button, Card } from '../../components';
import { useApp } from '../../context/AppContext';
import api from '../../services/api';

const UserManagementScreen = ({ navigation }) => {
  const { allUsers, verifyWorker, rejectWorker, blockUser } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All Roles');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showDocumentsModal, setShowDocumentsModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [userToReject, setUserToReject] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [workerDocuments, setWorkerDocuments] = useState({});
  const [loadingDocuments, setLoadingDocuments] = useState(false);

  const roles = ['All Roles', 'Customer', 'Worker'];
  const statuses = ['All Statuses', 'Active', 'Pending', 'Blocked'];

  const filteredUsers = allUsers.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'All Roles' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'All Statuses' || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleApprove = async (user) => {
    Alert.alert(
      'Approve Worker',
      `Are you sure you want to approve ${user.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Approve', 
          onPress: async () => {
            const result = await verifyWorker(user.id);
            if (result.success) {
              Alert.alert('Success', 'Worker approved successfully!');
            } else {
              Alert.alert('Error', result.error || 'Failed to approve worker');
            }
          }
        },
      ]
    );
  };

  const handleReject = (user) => {
    setUserToReject(user);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const handleConfirmReject = async () => {
    if (!userToReject) return;

    const reason = rejectReason.trim() || 'No reason provided';
    const result = await rejectWorker(userToReject.id, reason);
    
    if (result.success) {
      Alert.alert('Success', 'Worker rejected successfully!');
      setShowRejectModal(false);
      setUserToReject(null);
      setRejectReason('');
    } else {
      Alert.alert('Error', result.error || 'Failed to reject worker');
    }
  };

  const handleBlockToggle = (user) => {
    const action = user.status === 'Blocked' ? 'unblock' : 'block';
    Alert.alert(
      `${action.charAt(0).toUpperCase() + action.slice(1)} User`,
      `Are you sure you want to ${action} ${user.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: action.charAt(0).toUpperCase() + action.slice(1), 
          style: action === 'block' ? 'destructive' : 'default',
          onPress: () => blockUser(user.id)
        },
      ]
    );
  };

  const handleViewDocuments = async (user) => {
    setSelectedUser(user);
    setShowDocumentsModal(true);
    
    // Load documents if not already loaded
    if (!workerDocuments[user.id]) {
      try {
        setLoadingDocuments(true);
        const response = await api.getWorkerDocuments(user.id);
        if (response.success) {
          setWorkerDocuments(prev => ({
            ...prev,
            [user.id]: response.documents || []
          }));
        }
        setLoadingDocuments(false);
      } catch (error) {
        console.error('Error loading documents:', error);
        setLoadingDocuments(false);
      }
    }
  };

  const handleViewDocument = async (doc) => {
    if (!doc.url) {
      Alert.alert('Error', 'Document URL is not available');
      return;
    }

    try {
      // Check if we can open the URL
      const canOpen = await Linking.canOpenURL(doc.url);
      if (canOpen) {
        await Linking.openURL(doc.url);
      } else {
        Alert.alert('Error', 'Cannot open this document. The URL may be invalid.');
      }
    } catch (error) {
      console.error('Error opening document:', error);
      Alert.alert('Error', 'Failed to open document. Please try again.');
    }
  };

  const handleDownloadDocument = async (doc) => {
    if (!doc.url) {
      Alert.alert('Error', 'Document URL is not available');
      return;
    }

    try {
      Alert.alert(
        'Download Document',
        `Download ${doc.name}?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Download', 
            onPress: async () => {
              try {
                // For web URLs, we can open them directly or download
                if (doc.url.startsWith('http://') || doc.url.startsWith('https://')) {
                  // Try to open in browser for viewing/downloading
                  const canOpen = await Linking.canOpenURL(doc.url);
                  if (canOpen) {
                    await Linking.openURL(doc.url);
                    Alert.alert('Success', 'Document opened. You can download it from your browser.');
                  } else {
                    Alert.alert('Error', 'Cannot open document URL');
                  }
                } else if (doc.url.startsWith('file://')) {
                  // For local files, use sharing
                  if (await Sharing.isAvailableAsync()) {
                    await Sharing.shareAsync(doc.url);
                  } else {
                    Alert.alert('Error', 'Sharing is not available on this device');
                  }
                } else {
                  // Try to open as URL anyway
                  await Linking.openURL(doc.url);
                }
              } catch (error) {
                console.error('Download error:', error);
                Alert.alert('Error', 'Failed to download document. Please try again.');
              }
            }
          },
        ]
      );
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert('Error', 'Failed to download document');
    }
  };

  const getUserDocuments = (userId) => {
    return workerDocuments[userId] || [];
  };

  const renderUser = ({ item }) => (
    <Card style={styles.userCard}>
      <View style={styles.userHeader}>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.name}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
        </View>
        <View style={styles.userRoleBadge}>
          <Text style={styles.userRole}>{item.role}</Text>
        </View>
      </View>
      
      <View style={styles.statusRow}>
        <StatusBadge status={item.status} />
        {item.role === 'Worker' && item.verification && (
          <StatusBadge status={item.verification} />
        )}
      </View>

      {/* Additional user info */}
      {item.role === 'Worker' && (
        <View style={styles.workerStats}>
          <Text style={styles.statText}>
            Rating: {item.rating != null && typeof item.rating === 'number' && !isNaN(item.rating) 
              ? parseFloat(item.rating).toFixed(1) 
              : 'N/A'}
          </Text>
          <Text style={styles.statText}>
            Reviews: {item.reviewCount || 0}
          </Text>
        </View>
      )}
      
      <View style={styles.actions}>
        {item.role === 'Worker' && (
          <>
            {/* View Documents button - Always visible for all workers */}
            <Button
              title="View Documents"
              variant="outline"
              size="small"
              icon={<MaterialCommunityIcons name="file-document-outline" size={16} color={colors.primary} />}
              onPress={() => handleViewDocuments(item)}
              style={styles.documentsButton}
            />
            {/* Approve/Reject buttons - Only for pending workers */}
            {item.verification === 'Pending' && (
              <>
                <Button
                  title="Approve"
                  variant="success"
                  size="small"
                  onPress={() => handleApprove(item)}
                  style={styles.approveButton}
                />
                <Button
                  title="Reject"
                  variant="danger"
                  size="small"
                  onPress={() => handleReject(item)}
                  style={styles.rejectButton}
                />
              </>
            )}
          </>
        )}
        <Button
          title={item.status === 'Blocked' ? 'Unblock' : 'Block'}
          variant={item.status === 'Blocked' ? 'secondary' : 'danger'}
          size="small"
          onPress={() => handleBlockToggle(item)}
          style={styles.blockButton}
        />
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      <View style={styles.header}>
        <Text style={styles.title}>User Management</Text>
      </View>

      <View style={styles.filtersRow}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search users by name or email..."
            placeholderTextColor={colors.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <View style={styles.dropdownsRow}>
        <TouchableOpacity 
          style={styles.filterDropdown}
          onPress={() => {
            setShowRoleMenu(!showRoleMenu);
            setShowStatusMenu(false);
          }}
        >
          <Text style={styles.filterText}>{roleFilter}</Text>
          <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.filterDropdown}
          onPress={() => {
            setShowStatusMenu(!showStatusMenu);
            setShowRoleMenu(false);
          }}
        >
          <Text style={styles.filterText}>{statusFilter}</Text>
          <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {showRoleMenu && (
        <View style={styles.filterMenu}>
          {roles.map((role) => (
            <TouchableOpacity
              key={role}
              style={[styles.filterOption, roleFilter === role && styles.filterOptionActive]}
              onPress={() => {
                setRoleFilter(role);
                setShowRoleMenu(false);
              }}
            >
              <Text style={[
                styles.filterOptionText,
                roleFilter === role && styles.filterOptionTextActive
              ]}>
                {role}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {showStatusMenu && (
        <View style={styles.filterMenu}>
          {statuses.map((status) => (
            <TouchableOpacity
              key={status}
              style={[styles.filterOption, statusFilter === status && styles.filterOptionActive]}
              onPress={() => {
                setStatusFilter(status);
                setShowStatusMenu(false);
              }}
            >
              <Text style={[
                styles.filterOptionText,
                statusFilter === status && styles.filterOptionTextActive
              ]}>
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <FlatList
        data={filteredUsers}
        renderItem={renderUser}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Documents Modal */}
      <Modal
        visible={showDocumentsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDocumentsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Documents - {selectedUser?.name}
              </Text>
              <TouchableOpacity onPress={() => setShowDocumentsModal(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.modalScrollView}
              showsVerticalScrollIndicator={false}
            >
              {loadingDocuments ? (
                <View style={styles.loadingContainer}>
                  <Text>Loading documents...</Text>
                </View>
              ) : selectedUser && getUserDocuments(selectedUser.id).length > 0 ? (
                getUserDocuments(selectedUser.id).map((doc) => (
                  <Card key={doc.id} style={styles.documentCard}>
                    <View style={styles.documentCardHeader}>
                      <View style={styles.documentIconContainer}>
                        <MaterialCommunityIcons 
                          name="file-document" 
                          size={32} 
                          color={colors.primary} 
                        />
                      </View>
                      <View style={styles.documentCardInfo}>
                        <Text style={styles.documentCardName}>{doc.name || doc.type || 'Document'}</Text>
                        <Text style={styles.documentCardType}>
                          Type: {doc.type || 'Document'}
                        </Text>
                        <Text style={styles.documentCardDate}>
                          Uploaded: {doc.date || doc.uploadedAt || 'N/A'}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={styles.downloadButton}
                        onPress={() => handleDownloadDocument(doc)}
                      >
                        <MaterialCommunityIcons 
                          name="download" 
                          size={24} 
                          color={colors.primary} 
                        />
                      </TouchableOpacity>
                    </View>
                    <View style={styles.documentActions}>
                      <Button
                        title="View"
                        variant="outline"
                        size="small"
                        onPress={() => handleViewDocument(doc)}
                        style={styles.viewDocButton}
                        icon={<Ionicons name="eye-outline" size={16} color={colors.primary} />}
                      />
                      <Button
                        title="Download"
                        variant="primary"
                        size="small"
                        onPress={() => handleDownloadDocument(doc)}
                        style={styles.downloadDocButton}
                        icon={<MaterialCommunityIcons name="download" size={16} color={colors.textWhite} />}
                      />
                    </View>
                  </Card>
                ))
              ) : (
                <View style={styles.noDocumentsContainer}>
                  <MaterialCommunityIcons 
                    name="file-document-outline" 
                    size={64} 
                    color={colors.textLight} 
                  />
                  <Text style={styles.noDocumentsText}>
                    No documents uploaded yet
                  </Text>
                </View>
              )}
            </ScrollView>

            <Button
              title="Close"
              variant="outline"
              onPress={() => setShowDocumentsModal(false)}
              style={styles.closeButton}
            />
          </View>
        </View>
      </Modal>

      {/* Reject Worker Modal */}
      <Modal
        visible={showRejectModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowRejectModal(false);
          setUserToReject(null);
          setRejectReason('');
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Reject Worker
              </Text>
              <TouchableOpacity onPress={() => {
                setShowRejectModal(false);
                setUserToReject(null);
                setRejectReason('');
              }}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={styles.rejectModalBody}>
              <Text style={styles.rejectModalText}>
                Enter reason for rejecting {userToReject?.name}:
              </Text>
              <TextInput
                style={styles.rejectReasonInput}
                placeholder="Enter rejection reason..."
                placeholderTextColor={colors.textLight}
                value={rejectReason}
                onChangeText={setRejectReason}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => {
                  setShowRejectModal(false);
                  setUserToReject(null);
                  setRejectReason('');
                }}
                style={styles.modalButton}
              />
              <Button
                title="Reject"
                variant="danger"
                onPress={handleConfirmReject}
                style={styles.modalButton}
              />
            </View>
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  searchBar: {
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
    paddingVertical: spacing.md,
  },
  dropdownsRow: {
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
  userCard: {
    marginBottom: spacing.md,
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  userEmail: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  userRoleBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    marginLeft: spacing.sm,
  },
  userRole: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  workerStats: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  statText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  verifyButton: {
    flex: 1,
  },
  blockButton: {
    flex: 1,
  },
  documentsButton: {
    flex: 1,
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
  modalScrollView: {
    flex: 1,
    marginBottom: spacing.md,
  },
  documentCard: {
    marginBottom: spacing.md,
  },
  documentCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  documentIconContainer: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  documentCardInfo: {
    flex: 1,
  },
  documentCardName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  documentCardType: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  documentCardDate: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  downloadButton: {
    padding: spacing.sm,
    marginLeft: spacing.sm,
  },
  documentActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  viewDocButton: {
    flex: 1,
  },
  downloadDocButton: {
    flex: 1,
  },
  noDocumentsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  noDocumentsText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  closeButton: {
    marginTop: spacing.sm,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxl,
  },
  rejectModalBody: {
    marginBottom: spacing.lg,
  },
  rejectModalText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  rejectReasonInput: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  modalButton: {
    flex: 1,
  },
  approveButton: {
    flex: 1,
  },
  rejectButton: {
    flex: 1,
  },
});

export default UserManagementScreen;

