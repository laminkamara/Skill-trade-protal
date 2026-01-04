import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '../../theme/colors';
import { Header, Button, Input } from '../../components';
import { useApp } from '../../context/AppContext';

const NewRequestScreen = ({ navigation, route }) => {
  const { addRequest, categories, loadCategories } = useApp();
  const preselectedCategory = route.params?.category;

  const [selectedCategory, setSelectedCategory] = useState(preselectedCategory?.id || '');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  useEffect(() => {
    requestLocationPermission();
    loadCategories();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Location permission denied');
      }
    } catch (error) {
      console.error('Error requesting location permission:', error);
    }
  };

  const handleGetCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to get your current location.');
        setLocationLoading(false);
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = currentLocation.coords;

      // Reverse geocode to get address
      const geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (geocode && geocode.length > 0) {
        const address = geocode[0];
        const fullAddress = `${address.street || ''} ${address.streetNumber || ''}, ${address.city || ''}, ${address.region || ''} ${address.postalCode || ''}`.trim();
        setLocation(fullAddress || `${latitude}, ${longitude}`);
      } else {
        setLocation(`${latitude}, ${longitude}`);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to get current location. Please enter manually.');
    } finally {
      setLocationLoading(false);
    }
  };

  const selectedCategoryData = (categories || []).find(cat => cat.id === selectedCategory);

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDateForStorage = (date) => {
    return date.toISOString().split('T')[0];
  };

  const handleDateChange = (event, date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (date) {
      setSelectedDate(date);
    }
  };

  const handleTimeChange = (event, time) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (time) {
      setSelectedTime(time);
    }
  };

  const handleSubmit = () => {
    if (!selectedCategory || !location || !description) {
      Alert.alert('Missing Information', 'Please fill in all required fields.');
      return;
    }

    // Validate date is not in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDateOnly = new Date(selectedDate);
    selectedDateOnly.setHours(0, 0, 0, 0);
    
    if (selectedDateOnly < today) {
      Alert.alert('Invalid Date', 'Please select a future date.');
      return;
    }

    setLoading(true);
    
    const newRequest = {
      serviceType: selectedCategoryData?.name || 'Service Request',
      category: selectedCategory,
      date: formatDateForStorage(selectedDate),
      time: formatTime(selectedTime),
      location: location,
      description: description,
    };

    setTimeout(() => {
      addRequest(newRequest);
      setLoading(false);
      Alert.alert(
        'Request Submitted',
        'Your service request has been submitted. An admin will assign a skilled worker to your request.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    }, 1000);
  };

  return (
    <View style={styles.container}>
      <Header
        title="New Request"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          <Text style={styles.label}>Service Category</Text>
          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setShowCategoryPicker(!showCategoryPicker)}
          >
            <Ionicons name="briefcase-outline" size={20} color={colors.textSecondary} />
            <Text style={[
              styles.dropdownText,
              !selectedCategory && styles.placeholderText
            ]}>
              {selectedCategoryData?.name || 'Select a service category'}
            </Text>
            <Ionicons 
              name={showCategoryPicker ? "chevron-up" : "chevron-down"} 
              size={20} 
              color={colors.textSecondary} 
            />
          </TouchableOpacity>

          {showCategoryPicker && (
            <View style={styles.categoryList}>
              {(categories || []).map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryItem,
                    selectedCategory === category.id && styles.categoryItemSelected
                  ]}
                  onPress={() => {
                    setSelectedCategory(category.id);
                    setShowCategoryPicker(false);
                  }}
                >
                  <Text style={[
                    styles.categoryItemText,
                    selectedCategory === category.id && styles.categoryItemTextSelected
                  ]}>
                    {category.name}
                  </Text>
                  {selectedCategory === category.id && (
                    <Ionicons name="checkmark" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          <Text style={styles.label}>Date & Time</Text>
          <View style={styles.dateTimeRow}>
            <View style={styles.dateInput}>
              <TouchableOpacity 
                style={styles.pickerButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
                <Text style={styles.pickerText}>
                  {formatDate(selectedDate)}
                </Text>
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={selectedDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={handleDateChange}
                  minimumDate={new Date()}
                />
              )}
            </View>
            <View style={styles.timeInput}>
              <TouchableOpacity 
                style={styles.pickerButton}
                onPress={() => setShowTimePicker(true)}
              >
                <Ionicons name="time-outline" size={20} color={colors.textSecondary} />
                <Text style={styles.pickerText}>
                  {formatTime(selectedTime)}
                </Text>
              </TouchableOpacity>
              {showTimePicker && (
                <DateTimePicker
                  value={selectedTime}
                  mode="time"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={handleTimeChange}
                  is24Hour={false}
                />
              )}
            </View>
          </View>

          <View>
            <Text style={styles.label}>Location</Text>
            <View style={styles.locationContainer}>
              <Input
                value={location}
                onChangeText={setLocation}
                placeholder="Enter service location or use current location"
                icon="location-outline"
                style={styles.locationInput}
              />
              <TouchableOpacity
                style={[styles.locationButton, locationLoading && styles.locationButtonDisabled]}
                onPress={handleGetCurrentLocation}
                disabled={locationLoading}
              >
                {locationLoading ? (
                  <Text style={styles.locationButtonText}>Loading...</Text>
                ) : (
                  <>
                    <Ionicons name="locate" size={20} color={colors.primary} />
                    <Text style={styles.locationButtonText}>Use Current</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>

          <Input
            label="Description"
            value={description}
            onChangeText={setDescription}
            placeholder="Describe the service you need"
            multiline
            numberOfLines={4}
          />

          <View style={styles.noteContainer}>
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
            <Text style={styles.noteText}>
              A skilled worker will be assigned by admin.
            </Text>
          </View>

          <Button
            title="Submit Request"
            onPress={handleSubmit}
            loading={loading}
            style={styles.submitButton}
          />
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
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  form: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
  },
  dropdownText: {
    flex: 1,
    fontSize: 16,
    color: colors.textPrimary,
    marginLeft: spacing.sm,
  },
  placeholderText: {
    color: colors.textLight,
  },
  categoryList: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
    marginTop: -spacing.sm,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  categoryItemSelected: {
    backgroundColor: colors.primaryLight,
  },
  categoryItemText: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  categoryItemTextSelected: {
    color: colors.primary,
    fontWeight: '500',
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  dateInput: {
    flex: 2,
  },
  timeInput: {
    flex: 1,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  pickerText: {
    flex: 1,
    fontSize: 16,
    color: colors.textPrimary,
    marginLeft: spacing.sm,
  },
  noteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  noteText: {
    flex: 1,
    fontSize: 14,
    color: colors.primary,
    fontStyle: 'italic',
  },
  submitButton: {
    marginTop: spacing.sm,
  },
  locationContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  locationInput: {
    flex: 1,
    marginBottom: 0,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
    minHeight: 50,
  },
  locationButtonDisabled: {
    opacity: 0.5,
  },
  locationButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
});

export default NewRequestScreen;

