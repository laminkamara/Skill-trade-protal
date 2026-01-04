import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { colors, spacing, borderRadius } from '../../theme/colors';
import { Header, Button, Input, StarRating, Card } from '../../components';
import { useApp } from '../../context/AppContext';

const RateServiceScreen = ({ navigation, route }) => {
  const { request } = route.params || {};
  const { submitRating } = useApp();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert('Rating Required', 'Please select a star rating.');
      return;
    }

    setLoading(true);
    try {
      const result = await submitRating(request.id, rating, comment);
      setLoading(false);
      if (result.success) {
        Alert.alert(
          'Thank You!',
          'Your rating has been submitted successfully.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert('Error', result.error || 'Failed to submit rating');
      }
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Failed to submit rating');
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Rate Service"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={styles.serviceCard} variant="highlighted">
          <Text style={styles.sectionTitle}>Service Details</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Service Type</Text>
            <Text style={styles.detailValue}>{request?.serviceType || 'Plumbing Repair'}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date Completed</Text>
            <Text style={styles.detailValue}>{request?.date || 'October 26, 2023'}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Assigned Worker</Text>
            <Text style={styles.detailValue}>
              {request?.workerName || 'Alex Johnson'} 
              <Text style={styles.workerRole}> (Plumber)</Text>
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Status</Text>
            <Text style={styles.completedStatus}>Completed</Text>
          </View>
        </Card>

        <Card style={styles.ratingCard}>
          <View style={styles.ratingSection}>
            <Text style={styles.ratingLabel}>Your Rating:</Text>
            <StarRating
              rating={rating}
              editable
              onRatingChange={setRating}
              size={32}
            />
          </View>
        </Card>

        <Card style={styles.commentCard}>
          <Text style={styles.commentLabel}>Comments</Text>
          <Input
            value={comment}
            onChangeText={setComment}
            placeholder="Tell us more about your experience..."
            multiline
            numberOfLines={4}
            style={styles.commentInput}
          />
        </Card>

        <Button
          title="Submit Rating"
          onPress={handleSubmit}
          loading={loading}
          style={styles.submitButton}
        />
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
  serviceCard: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  detailRow: {
    marginBottom: spacing.sm,
  },
  detailLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  workerRole: {
    fontWeight: '400',
    color: colors.textSecondary,
  },
  completedStatus: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.completed,
  },
  ratingCard: {
    marginBottom: spacing.md,
  },
  ratingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ratingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  commentCard: {
    marginBottom: spacing.lg,
  },
  commentLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  commentInput: {
    marginBottom: 0,
  },
  submitButton: {
    marginBottom: spacing.xl,
  },
});

export default RateServiceScreen;

