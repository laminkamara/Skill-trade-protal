import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '../theme/colors';

const StarRating = ({ 
  rating = 0, 
  maxStars = 5, 
  size = 24, 
  editable = false, 
  onRatingChange,
  showLabel = false,
}) => {
  // Ensure rating is a valid number
  const validRating = rating != null && typeof rating === 'number' && !isNaN(rating) 
    ? Math.max(0, Math.min(maxStars, rating)) 
    : 0;

  const renderStar = (index) => {
    const filled = index < validRating;
    const halfFilled = index === Math.floor(validRating) && validRating % 1 !== 0;

    const starIcon = filled ? 'star' : halfFilled ? 'star-half' : 'star-outline';
    const starColor = filled || halfFilled ? colors.star : colors.starEmpty;

    if (editable) {
      return (
        <TouchableOpacity
          key={index}
          onPress={() => onRatingChange && onRatingChange(index + 1)}
          style={styles.star}
        >
          <Ionicons name={starIcon} size={size} color={starColor} />
        </TouchableOpacity>
      );
    }

    return (
      <View key={index} style={styles.star}>
        <Ionicons name={starIcon} size={size} color={starColor} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.starsContainer}>
        {Array.from({ length: maxStars }, (_, index) => renderStar(index))}
      </View>
      {showLabel && (
        <Text style={styles.label}>
          {rating != null && typeof rating === 'number' && !isNaN(rating) 
            ? rating.toFixed(1) 
            : 'N/A'}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starsContainer: {
    flexDirection: 'row',
  },
  star: {
    marginHorizontal: 2,
  },
  label: {
    marginLeft: spacing.sm,
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});

export default StarRating;

