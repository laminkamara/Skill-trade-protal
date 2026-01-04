import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert, StatusBar, Modal } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '../../theme/colors';
import { Card, SkillTag, StarRating, Button, Input } from '../../components';
import { useApp } from '../../context/AppContext';
import api from '../../services/api';

const WorkerProfileScreen = ({ navigation }) => {
  const { logout, currentUser, updateProfile, categories } = useApp();
  const workerData = currentUser;
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(workerData?.name || '');
  const [editedPhone, setEditedPhone] = useState(workerData?.phone || '');
  const [editedEmail, setEditedEmail] = useState(workerData?.email || '');
  const [editedExperience, setEditedExperience] = useState(workerData?.experience || '');
  const [selectedSkills, setSelectedSkills] = useState(workerData?.skills || []);
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [avatarUri, setAvatarUri] = useState(workerData?.avatar || 'https://randomuser.me/api/portraits/men/32.jpg');
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [loadingDocuments, setLoadingDocuments] = useState(false);

  // Available skills based on categories
  const availableSkills = [
    'Plumbing', 'Electrical Wiring', 'Carpentry', 'HVAC Repair', 
    'Tile Installation', 'Painting', 'Drywall Repair', 'Appliance Repair',
    'Home Renovation', 'Gardening', 'Tailoring', 'Digital Services',
    'Tutoring', 'Pipe Fitting', 'Woodwork', 'Furniture Repair',
    'Alterations', 'Dress Making', 'General Maintenance'
  ];

  // Load reviews and documents on mount
  useEffect(() => {
    if (workerData?.id) {
      loadReviews();
      loadDocuments();
    }
  }, [workerData?.id]);

  const loadReviews = async () => {
    try {
      setLoadingReviews(true);
      const response = await api.getWorkerReviews(workerData.id);
      if (response.success) {
        setReviews(response.reviews || []);
      }
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      setLoadingReviews(false);
    }
  };

  const loadDocuments = async () => {
    try {
      setLoadingDocuments(true);
      const response = await api.getWorkerDocuments(workerData.id);
      if (response.success) {
        setDocuments(response.documents || []);
      }
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setLoadingDocuments(false);
    }
  };

  const handleUploadDocument = async (docType) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const file = result.assets[0];
        setLoading(true);
        
        // Upload to backend
        const response = await api.uploadDocument(workerData.id, {
          documentName: file.name || docType,
          documentType: docType.toLowerCase().replace(' ', '_'),
          fileUrl: file.uri, // In production, upload to cloud storage first
        });

        if (response.success) {
          Alert.alert('Success', `${file.name || docType} uploaded successfully!`);
          // Reload documents
          await loadDocuments();
        } else {
          Alert.alert('Error', response.error || 'Failed to upload document');
        }
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Failed to upload document. Please try again.');
    }
  };

  const toggleSkill = (skill) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter(s => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const result = await updateProfile({
        name: editedName.trim(),
        phone: editedPhone.trim(),
        email: editedEmail.trim(),
        experience: editedExperience.trim(),
        portfolioLink: editedPortfolioLink.trim() || null,
        avatar: avatarUri,
        skills: selectedSkills,
      });

      setLoading(false);
      if (result.success) {
        setIsEditing(false);
        Alert.alert('Success', 'Profile updated successfully!');
      } else {
        Alert.alert('Error', result.error || 'Failed to update profile');
      }
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleCancel = () => {
    setEditedName(workerData?.name || '');
    setEditedPhone(workerData?.phone || '');
    setEditedEmail(workerData?.email || '');
    setEditedExperience(workerData?.experience || '');
    setEditedPortfolioLink(workerData?.portfolioLink || '');
    setSelectedSkills(workerData?.skills || []);
    setAvatarUri(workerData?.avatar || 'https://randomuser.me/api/portraits/men/32.jpg');
    setIsEditing(false);
  };

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'We need camera roll permissions to change your profile picture.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setAvatarUri(result.assets[0].uri);
        updateProfile({ avatar: result.assets[0].uri });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: () => {
            logout();
            navigation.reset({
              index: 0,
              routes: [{ name: 'Landing' }],
            });
          }
        },
      ]
    );
  };

  // Check if profile is complete and verification status
  const isProfileComplete = workerData?.profileComplete !== false;
  const isPending = workerData?.verification === 'Pending' || workerData?.status === 'Pending';

  // Redirect to setup if profile not complete
  useEffect(() => {
    if (!isProfileComplete) {
      navigation.navigate('WorkerProfileSetup');
    }
  }, [isProfileComplete, navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
        <View style={styles.headerActions}>
          {!isEditing ? (
            <>
              <TouchableOpacity 
                style={styles.editButton}
                onPress={() => setIsEditing(true)}
              >
                <Ionicons name="create-outline" size={24} color={colors.primary} />
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={handleCancel}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleSave}
                disabled={loading}
              >
                <Text style={styles.saveButtonText}>{loading ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Pending Approval Banner */}
        {isPending && (
          <Card style={styles.pendingBanner}>
            <View style={styles.pendingBannerContent}>
              <MaterialCommunityIcons name="clock-outline" size={32} color={colors.pending} />
              <View style={styles.pendingBannerText}>
                <Text style={styles.pendingBannerTitle}>Profile Under Review</Text>
                <Text style={styles.pendingBannerMessage}>
                  Your profile has been submitted and is awaiting admin approval. 
                  You'll be able to receive job assignments once approved.
                </Text>
              </View>
            </View>
          </Card>
        )}

        <Card style={styles.profileCard}>
          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>Worker</Text>
          </View>
          {isPending && (
            <View style={styles.pendingBadgeContainer}>
              <View style={styles.pendingBadge}>
                <Text style={styles.pendingBadgeText}>Pending Approval</Text>
              </View>
            </View>
          )}
          <TouchableOpacity onPress={handlePickImage} activeOpacity={0.8}>
            <Image
              source={{ uri: avatarUri }}
              style={styles.avatar}
            />
            <View style={styles.editAvatarButton}>
              <Ionicons name="camera" size={16} color={colors.textWhite} />
            </View>
          </TouchableOpacity>
          {isEditing ? (
            <Input
              value={editedName}
              onChangeText={setEditedName}
              placeholder="Enter your name"
              style={styles.editInput}
            />
          ) : (
            <Text style={styles.userName}>{workerData.name}</Text>
          )}
        </Card>

        {isEditing && (
          <Card style={styles.infoCard}>
            <Text style={styles.sectionTitle}>Contact Information</Text>
            <Input
              label="Email Address"
              value={editedEmail}
              onChangeText={setEditedEmail}
              placeholder="Enter your email"
              icon="mail-outline"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.editInput}
            />
            <Input
              label="Phone Number"
              value={editedPhone}
              onChangeText={setEditedPhone}
              placeholder="Enter your phone number"
              icon="call-outline"
              keyboardType="phone-pad"
              style={styles.editInput}
            />
          </Card>
        )}

        <Card style={styles.skillsCard}>
          <View style={styles.skillsHeader}>
            <Text style={styles.sectionTitle}>Skills</Text>
            {isEditing && (
              <TouchableOpacity 
                onPress={() => setShowSkillModal(true)}
                style={styles.addSkillButton}
              >
                <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
                <Text style={styles.addSkillText}>Add Skills</Text>
              </TouchableOpacity>
            )}
          </View>
          <View style={styles.skillsContainer}>
            {(isEditing ? selectedSkills : (workerData.skills || [])).map((skill, index) => (
              <SkillTag key={index} skill={skill} />
            ))}
            {(!isEditing && (!workerData.skills || workerData.skills.length === 0)) && (
              <Text style={styles.noSkillsText}>No skills added yet</Text>
            )}
          </View>
        </Card>

        <Card style={styles.experienceCard}>
          <Text style={styles.sectionTitle}>Experience</Text>
          {isEditing ? (
            <Input
              value={editedExperience}
              onChangeText={setEditedExperience}
              placeholder="Describe your experience"
              multiline
              numberOfLines={4}
              style={styles.editInput}
            />
          ) : (
            <Text style={styles.experienceText}>{workerData.experience || 'No experience added yet'}</Text>
          )}
        </Card>

        {/* Portfolio Link */}
        <Card style={styles.portfolioCard}>
          <Text style={styles.sectionTitle}>Portfolio Link</Text>
          {isEditing ? (
            <Input
              value={editedPortfolioLink}
              onChangeText={setEditedPortfolioLink}
              placeholder="https://your-portfolio.com (optional)"
              icon="link-outline"
              keyboardType="url"
              autoCapitalize="none"
              style={styles.editInput}
            />
          ) : workerData.portfolioLink ? (
            <TouchableOpacity
              style={styles.portfolioLink}
              onPress={() => {
                // In a real app, this would open the URL
                Alert.alert('Portfolio Link', `Portfolio: ${workerData.portfolioLink}\n\nIn a real app, this would open in a browser.`);
              }}
            >
              <Ionicons name="link-outline" size={20} color={colors.primary} />
              <Text style={styles.portfolioLinkText} numberOfLines={1}>
                {workerData.portfolioLink}
              </Text>
              <Ionicons name="open-outline" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          ) : (
            <Text style={styles.noPortfolioText}>No portfolio link added</Text>
          )}
        </Card>

        <Card style={styles.ratingsCard}>
          <Text style={styles.sectionTitle}>Ratings & Reviews</Text>
          
          <View style={styles.ratingOverview}>
            <StarRating rating={workerData.rating} size={20} />
            <Text style={styles.ratingValue}>{workerData.rating}</Text>
            <Text style={styles.reviewCount}>({workerData.reviewCount || 0} reviews)</Text>
          </View>

          {loadingReviews ? (
            <Text style={styles.loadingText}>Loading reviews...</Text>
          ) : reviews.length > 0 ? (
            reviews.map((review) => (
              <View key={review.id} style={styles.reviewItem}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewerInfo}>
                    <Image 
                      source={{ uri: review.reviewerAvatar || 'https://randomuser.me/api/portraits/women/44.jpg' }} 
                      style={styles.reviewerAvatar} 
                    />
                    <View>
                      <Text style={styles.reviewerName}>{review.reviewerName}</Text>
                      <Text style={styles.serviceType}>{review.serviceType}</Text>
                    </View>
                  </View>
                  <View style={styles.reviewRating}>
                    <StarRating rating={review.rating} size={14} />
                    <Text style={styles.reviewRatingValue}>{review.rating}</Text>
                  </View>
                </View>
                {review.comment && (
                  <Text style={styles.reviewComment}>{review.comment}</Text>
                )}
                <Text style={styles.reviewDate}>{review.date}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.noReviewsText}>No reviews yet. Complete jobs to receive reviews!</Text>
          )}
        </Card>

        <Card style={styles.documentsCard}>
          <Text style={styles.sectionTitle}>Important Documents</Text>
          <Text style={styles.documentsSubtitle}>
            Upload your important documents for verification
          </Text>
          
          <View style={styles.documentsList}>
            {loadingDocuments ? (
              <Text style={styles.loadingText}>Loading documents...</Text>
            ) : documents.length > 0 ? (
              documents.map((doc) => (
                <View key={doc.id} style={styles.documentItem}>
                  <View style={styles.documentInfo}>
                    <MaterialCommunityIcons 
                      name="file-document-outline" 
                      size={24} 
                      color={colors.primary} 
                    />
                    <View style={styles.documentDetails}>
                      <Text style={styles.documentName}>{doc.name}</Text>
                      <Text style={styles.documentType}>{doc.type}</Text>
                      <Text style={styles.documentDate}>Uploaded: {doc.date}</Text>
                    </View>
                  </View>
                  <View style={styles.uploadedBadge}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.verified} />
                  </View>
                </View>
              ))
            ) : (
              <Text style={styles.noDocumentsText}>No documents uploaded yet</Text>
            )}
          </View>

          <Button
            title="Upload Document"
            variant="outline"
            icon={<MaterialCommunityIcons name="upload" size={20} color={colors.primary} />}
            onPress={async () => {
              Alert.alert(
                'Select Document Type',
                'Choose the type of document to upload',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'CV/Resume', onPress: () => handleUploadDocument('CV') },
                  { text: 'Certificate', onPress: () => handleUploadDocument('Certificate') },
                  { text: 'ID Card', onPress: () => handleUploadDocument('ID Card') },
                  { text: 'License', onPress: () => handleUploadDocument('License') },
                  { text: 'Other', onPress: () => handleUploadDocument('Other Document') },
                ]
              );
            }}
            style={styles.uploadButton}
            disabled={loading}
          />
        </Card>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={colors.cancelled} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Skill Selection Modal */}
      <Modal
        visible={showSkillModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSkillModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Your Skills</Text>
              <TouchableOpacity onPress={() => setShowSkillModal(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.skillsModalList}>
              {availableSkills.map((skill) => (
                <TouchableOpacity
                  key={skill}
                  style={[
                    styles.skillOption,
                    selectedSkills.includes(skill) && styles.skillOptionSelected
                  ]}
                  onPress={() => toggleSkill(skill)}
                >
                  <Text style={[
                    styles.skillOptionText,
                    selectedSkills.includes(skill) && styles.skillOptionTextSelected
                  ]}>
                    {skill}
                  </Text>
                  {selectedSkills.includes(skill) && (
                    <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.modalFooter}>
              <Button
                title="Done"
                onPress={() => setShowSkillModal(false)}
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  editButton: {
    padding: spacing.sm,
  },
  cancelButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  cancelButtonText: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: '500',
  },
  saveButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
  },
  saveButtonText: {
    color: colors.textWhite,
    fontSize: 16,
    fontWeight: '600',
  },
  editInput: {
    marginBottom: spacing.sm,
  },
  infoCard: {
    marginBottom: spacing.md,
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary,
    borderRadius: 15,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  scrollContent: {
    paddingBottom: spacing.xxl + 80, // Extra padding to avoid tab bar overlap
  },
  profileCard: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  badgeContainer: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    marginBottom: spacing.sm,
  },
  badgeText: {
    color: colors.textWhite,
    fontSize: 12,
    fontWeight: '600',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: colors.primaryLight,
    marginBottom: spacing.sm,
  },
  userName: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  skillsCard: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  experienceCard: {
    marginBottom: spacing.md,
  },
  experienceText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  ratingsCard: {
    marginBottom: spacing.md,
  },
  ratingOverview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  ratingValue: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginLeft: spacing.sm,
  },
  reviewCount: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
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
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  reviewerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: spacing.sm,
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  reviewRating: {
    flexDirection: 'row',
    alignItems: 'center',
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
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.xl,
    gap: spacing.sm,
    ...shadows.sm,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.cancelled,
  },
  documentsCard: {
    marginBottom: spacing.md,
  },
  documentsSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  documentsList: {
    marginBottom: spacing.md,
  },
  documentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.borderLight,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
  },
  documentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  documentDetails: {
    marginLeft: spacing.md,
    flex: 1,
  },
  documentName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  documentDate: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  uploadedBadge: {
    marginLeft: spacing.sm,
  },
  uploadButton: {
    marginTop: spacing.sm,
  },
  skillsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  addSkillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  addSkillText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  noSkillsText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  loadingText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    padding: spacing.md,
  },
  noReviewsText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    padding: spacing.md,
    fontStyle: 'italic',
  },
  serviceType: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  noDocumentsText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    padding: spacing.md,
    fontStyle: 'italic',
  },
  documentType: {
    fontSize: 12,
    color: colors.textSecondary,
    textTransform: 'capitalize',
    marginBottom: spacing.xs,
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
    maxHeight: '80%',
    paddingBottom: spacing.lg,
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
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  skillsModalList: {
    maxHeight: 400,
    padding: spacing.lg,
  },
  skillOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.borderLight,
    borderRadius: borderRadius.md,
  },
  skillOptionSelected: {
    backgroundColor: colors.primaryLight,
  },
  skillOptionText: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  skillOptionTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  modalFooter: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  modalButton: {
    width: '100%',
  },
  pendingBanner: {
    marginBottom: spacing.md,
    backgroundColor: colors.pendingBg,
    borderLeftWidth: 4,
    borderLeftColor: colors.pending,
    padding: spacing.md,
  },
  pendingBannerContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  pendingBannerText: {
    flex: 1,
    marginLeft: spacing.md,
  },
  pendingBannerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  pendingBannerMessage: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  pendingBadgeContainer: {
    marginTop: spacing.sm,
    alignItems: 'center',
  },
  pendingBadge: {
    backgroundColor: colors.pending,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  pendingBadgeText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  portfolioCard: {
    marginBottom: spacing.md,
  },
  portfolioLink: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  portfolioLinkText: {
    flex: 1,
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  noPortfolioText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: 'italic',
    padding: spacing.md,
  },
});

export default WorkerProfileScreen;

