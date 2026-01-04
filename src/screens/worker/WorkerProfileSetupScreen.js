import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '../../theme/colors';
import { Button, Input, Card } from '../../components';
import { useApp } from '../../context/AppContext';
import api from '../../services/api';

const WorkerProfileSetupScreen = ({ navigation }) => {
  const { currentUser, updateProfile, loadUserData } = useApp();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Step 1: Basic Info
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [experience, setExperience] = useState('');
  const [location, setLocation] = useState('');
  const [portfolioLink, setPortfolioLink] = useState('');
  const [avatarUri, setAvatarUri] = useState(currentUser?.avatar || '');
  
  // Step 2: Skills
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [showSkillModal, setShowSkillModal] = useState(false);
  
  // Step 3: Documents
  const [documents, setDocuments] = useState([]);
  
  // Available skills
  const availableSkills = [
    'Plumbing', 'Electrical Wiring', 'Carpentry', 'HVAC Repair', 
    'Tile Installation', 'Painting', 'Drywall Repair', 'Appliance Repair',
    'Home Renovation', 'Gardening', 'Tailoring', 'Digital Services',
    'Tutoring', 'Pipe Fitting', 'Woodwork', 'Furniture Repair',
    'Alterations', 'Dress Making', 'General Maintenance'
  ];
  
  const [errors, setErrors] = useState({});

  const validateStep1 = () => {
    const newErrors = {};
    
    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }
    
    if (!experience.trim()) {
      newErrors.experience = 'Experience description is required';
    }
    
    if (!location.trim()) {
      newErrors.location = 'Location is required';
    }
    
    if (portfolioLink.trim() && !isValidUrl(portfolioLink.trim())) {
      newErrors.portfolioLink = 'Please enter a valid URL';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (string) => {
    try {
      const url = new URL(string);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
      return false;
    }
  };

  const validateStep2 = () => {
    if (selectedSkills.length === 0) {
      Alert.alert('Skills Required', 'Please select at least one skill');
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    if (documents.length === 0) {
      Alert.alert(
        'Documents Required',
        'Please upload at least one document (ID, Certificate, or License)',
        [
          { text: 'OK' }
        ]
      );
      return false;
    }
    return true;
  };

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'We need camera roll permissions to set your profile picture.');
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
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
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
        const newDoc = {
          id: Date.now().toString(),
          name: file.name || docType,
          type: docType,
          uri: file.uri,
          size: file.size,
        };
        setDocuments([...documents, newDoc]);
        Alert.alert('Success', 'Document added. Upload it when you submit your profile.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const removeDocument = (docId) => {
    setDocuments(documents.filter(doc => doc.id !== docId));
  };

  const toggleSkill = (skill) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter(s => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const handleNext = () => {
    if (step === 1) {
      if (validateStep1()) {
        setStep(2);
      }
    } else if (step === 2) {
      if (validateStep2()) {
        setStep(3);
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep3()) {
      return;
    }

    setLoading(true);
    try {
      // Update profile with all information
      const profileData = {
        name: name.trim(),
        phone: phone.trim(),
        experience: experience.trim(),
        location: location.trim(),
        portfolioLink: portfolioLink.trim() || null,
        avatar: avatarUri,
        skills: selectedSkills,
        profileComplete: true, // Mark profile as complete
      };

      const updateResult = await updateProfile(profileData);
      
      if (!updateResult.success) {
        Alert.alert('Error', updateResult.error || 'Failed to update profile');
        setLoading(false);
        return;
      }

      // Upload documents
      let uploadedCount = 0;
      for (const doc of documents) {
        try {
          const docResponse = await api.uploadDocument(currentUser.id, {
            documentName: doc.name,
            documentType: doc.type.toLowerCase().replace(' ', '_'),
            fileUrl: doc.uri,
          });
          if (docResponse.success) {
            uploadedCount++;
          }
        } catch (error) {
          console.error('Error uploading document:', error);
        }
      }

      setLoading(false);

      Alert.alert(
        'Profile Submitted!',
        `Your profile has been submitted successfully! ${uploadedCount} document(s) uploaded. Please wait for admin approval.`,
        [
          {
            text: 'OK',
            onPress: async () => {
              // Reload user data to get updated status
              await loadUserData();
              // Navigate to profile screen - it will show pending status
              navigation.navigate('WorkerProfile');
            },
          },
        ]
      );
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Failed to submit profile. Please try again.');
    }
  };

  const renderStep1 = () => (
    <View>
      <Text style={styles.stepTitle}>Basic Information</Text>
      <Text style={styles.stepDescription}>
        Let's start with your basic information and contact details
      </Text>

      <Card style={styles.avatarCard}>
        <TouchableOpacity onPress={handlePickImage} style={styles.avatarContainer}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="camera" size={32} color={colors.textSecondary} />
            </View>
          )}
          <View style={styles.editAvatarButton}>
            <Ionicons name="camera" size={16} color={colors.textWhite} />
          </View>
        </TouchableOpacity>
        <Text style={styles.avatarHint}>Tap to add profile picture</Text>
      </Card>

      <Input
        label="Full Name *"
        value={name}
        onChangeText={(text) => {
          setName(text);
          if (errors.name) setErrors({ ...errors, name: '' });
        }}
        placeholder="Enter your full name"
        icon="person-outline"
        error={errors.name}
      />

      <Input
        label="Phone Number *"
        value={phone}
        onChangeText={(text) => {
          setPhone(text);
          if (errors.phone) setErrors({ ...errors, phone: '' });
        }}
        placeholder="Enter your phone number"
        icon="call-outline"
        keyboardType="phone-pad"
        error={errors.phone}
      />

      <Input
        label="Location/Address *"
        value={location}
        onChangeText={(text) => {
          setLocation(text);
          if (errors.location) setErrors({ ...errors, location: '' });
        }}
        placeholder="Enter your location or address"
        icon="location-outline"
        error={errors.location}
      />

      <Input
        label="Experience *"
        value={experience}
        onChangeText={(text) => {
          setExperience(text);
          if (errors.experience) setErrors({ ...errors, experience: '' });
        }}
        placeholder="Describe your experience and background"
        icon="briefcase-outline"
        multiline
        numberOfLines={4}
        error={errors.experience}
      />

      <Input
        label="Portfolio Link (Optional)"
        value={portfolioLink}
        onChangeText={(text) => {
          setPortfolioLink(text);
          if (errors.portfolioLink) setErrors({ ...errors, portfolioLink: '' });
        }}
        placeholder="https://your-portfolio.com"
        icon="link-outline"
        keyboardType="url"
        autoCapitalize="none"
        error={errors.portfolioLink}
      />
      <Text style={styles.hintText}>
        Share your portfolio, website, or work samples for customers to view
      </Text>
    </View>
  );

  const renderStep2 = () => (
    <View>
      <Text style={styles.stepTitle}>Select Your Skills</Text>
      <Text style={styles.stepDescription}>
        Choose the skills you offer. Select at least one skill.
      </Text>

      <View style={styles.skillsGrid}>
        {availableSkills.map((skill) => (
          <TouchableOpacity
            key={skill}
            style={[
              styles.skillChip,
              selectedSkills.includes(skill) && styles.skillChipSelected
            ]}
            onPress={() => toggleSkill(skill)}
          >
            <Text style={[
              styles.skillChipText,
              selectedSkills.includes(skill) && styles.skillChipTextSelected
            ]}>
              {skill}
            </Text>
            {selectedSkills.includes(skill) && (
              <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {selectedSkills.length > 0 && (
        <View style={styles.selectedSkillsContainer}>
          <Text style={styles.selectedSkillsTitle}>Selected Skills ({selectedSkills.length}):</Text>
          <View style={styles.selectedSkillsList}>
            {selectedSkills.map((skill) => (
              <View key={skill} style={styles.selectedSkillTag}>
                <Text style={styles.selectedSkillText}>{skill}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );

  const renderStep3 = () => (
    <View>
      <Text style={styles.stepTitle}>Upload Documents</Text>
      <Text style={styles.stepDescription}>
        Upload your important documents for verification. At least one document is required.
      </Text>

      <View style={styles.documentsList}>
        {documents.length > 0 ? (
          documents.map((doc) => (
            <Card key={doc.id} style={styles.documentCard}>
              <View style={styles.documentInfo}>
                <MaterialCommunityIcons 
                  name="file-document" 
                  size={32} 
                  color={colors.primary} 
                />
                <View style={styles.documentDetails}>
                  <Text style={styles.documentName}>{doc.name}</Text>
                  <Text style={styles.documentType}>{doc.type}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => removeDocument(doc.id)}
                  style={styles.removeDocButton}
                >
                  <Ionicons name="close-circle" size={24} color={colors.cancelled} />
                </TouchableOpacity>
              </View>
            </Card>
          ))
        ) : (
          <Text style={styles.noDocumentsText}>No documents added yet</Text>
        )}
      </View>

      <Button
        title="Add Document"
        variant="outline"
        icon={<MaterialCommunityIcons name="upload" size={20} color={colors.primary} />}
        onPress={() => {
          Alert.alert(
            'Select Document Type',
            'Choose the type of document to upload',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'ID Card', onPress: () => handleUploadDocument('ID Card') },
              { text: 'Certificate', onPress: () => handleUploadDocument('Certificate') },
              { text: 'License', onPress: () => handleUploadDocument('License') },
              { text: 'CV/Resume', onPress: () => handleUploadDocument('CV') },
              { text: 'Other', onPress: () => handleUploadDocument('Other Document') },
            ]
          );
        }}
        style={styles.addDocButton}
      />

      <Card style={styles.infoCard}>
        <Ionicons name="information-circle" size={24} color={colors.primary} />
        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>Why do we need documents?</Text>
          <Text style={styles.infoText}>
            Documents help us verify your identity and qualifications, ensuring customers can trust the services you provide.
          </Text>
        </View>
      </Card>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      <View style={styles.header}>
        <Text style={styles.title}>Complete Your Profile</Text>
        <Text style={styles.subtitle}>Step {step} of 3</Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: `${(step / 3) * 100}%` }]} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </ScrollView>

      <View style={styles.footer}>
        {step > 1 && (
          <Button
            title="Back"
            variant="outline"
            onPress={handleBack}
            style={styles.backButton}
          />
        )}
        {step < 3 ? (
          <Button
            title="Next"
            onPress={handleNext}
            style={styles.nextButton}
          />
        ) : (
          <Button
            title={loading ? 'Submitting...' : 'Submit Profile'}
            onPress={handleSubmit}
            loading={loading}
            style={styles.submitButton}
          />
        )}
      </View>
    </KeyboardAvoidingView>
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
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  progressContainer: {
    height: 4,
    backgroundColor: colors.borderLight,
    width: '100%',
  },
  progressBar: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  stepTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  stepDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
    lineHeight: 20,
  },
  avatarCard: {
    alignItems: 'center',
    marginBottom: spacing.lg,
    padding: spacing.lg,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: spacing.sm,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: colors.primaryLight,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.primaryLight,
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary,
    borderRadius: 20,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.white,
  },
  avatarHint: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  hintText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    fontStyle: 'italic',
  },
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  skillChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.borderLight,
    borderWidth: 2,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  skillChipSelected: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  skillChipText: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  skillChipTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  selectedSkillsContainer: {
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.md,
  },
  selectedSkillsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  selectedSkillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  selectedSkillTag: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  selectedSkillText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '500',
  },
  documentsList: {
    marginBottom: spacing.lg,
  },
  documentCard: {
    marginBottom: spacing.md,
  },
  documentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  documentDetails: {
    flex: 1,
    marginLeft: spacing.md,
  },
  documentName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  documentType: {
    fontSize: 12,
    color: colors.textSecondary,
    textTransform: 'capitalize',
  },
  removeDocButton: {
    padding: spacing.xs,
  },
  noDocumentsText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    padding: spacing.xl,
    fontStyle: 'italic',
  },
  addDocButton: {
    marginBottom: spacing.lg,
  },
  infoCard: {
    flexDirection: 'row',
    padding: spacing.md,
    backgroundColor: colors.primaryLight,
    marginBottom: spacing.md,
  },
  infoContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  infoText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    gap: spacing.md,
  },
  backButton: {
    flex: 1,
  },
  nextButton: {
    flex: 1,
  },
  submitButton: {
    flex: 1,
  },
});

export default WorkerProfileSetupScreen;

