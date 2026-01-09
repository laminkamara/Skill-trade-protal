import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  StatusBar,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '../theme/colors';
import { Button } from '../components';

// Fallback component if LinearGradient fails
const GradientView = ({ colors, start, end, style, children }) => {
  try {
    return (
      <LinearGradient colors={colors} start={start} end={end} style={style}>
        {children}
      </LinearGradient>
    );
  } catch (error) {
    return (
      <View style={[style, { backgroundColor: colors[0] }]}>
        {children}
      </View>
    );
  }
};

const { width, height } = Dimensions.get('window');

const LandingScreen = ({ navigation }) => {
  const mainFeatures = [
    {
      title: 'Self-Service Solutions',
      description: 'Post requests, track jobs & manage services efficiently',
      icon: 'briefcase-check',
    },
  ];

  const benefits = [
    { 
      icon: 'shield-check', 
      text: 'Verified Professionals',
      description: 'All workers are background checked'
    },
    { 
      icon: 'message-text', 
      text: 'Real-time Communication',
      description: 'Instant messaging with workers'
    },
    { 
      icon: 'star-circle', 
      text: 'Quality Rating System',
      description: 'Maintain high service standards'
    },
    { 
      icon: 'clock-fast', 
      text: 'Quick Response Times',
      description: 'Fast service delivery guaranteed'
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section - Professional Blue Background */}
        <View style={styles.heroSection}>
          {/* Header with Logo */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <MaterialCommunityIcons name="briefcase-variant" size={28} color={colors.white} />
              <Text style={styles.logoText}>Skill Trade Portal</Text>
            </View>
          </View>

          {/* Main Hero Content */}
          <View style={styles.heroContent}>
            {/* Left Side - Content */}
            <View style={styles.heroLeft}>
              <Text style={styles.heroTitle}>
                Skill Trade{'\n'}Portal
              </Text>
              <Text style={styles.heroSubtitle}>
                Your trusted marketplace connecting skilled professionals with customers
              </Text>

              {/* Feature Cards */}
              <View style={styles.featuresContainer}>
                {mainFeatures.map((feature, index) => (
                  <View key={index} style={styles.featureCard}>
                    <View style={styles.checkmarkBox}>
                      <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                    </View>
                    <View style={styles.featureTextContainer}>
                      <Text style={styles.featureTitle}>{feature.title}</Text>
                      <Text style={styles.featureDescription}>{feature.description}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* Right Side - Professional Image with Success Screen */}
            <View style={styles.heroRight}>
              <View style={styles.heroImageContainer}>
                {/* Background blurred effect */}
                <View style={styles.heroImageBlurBackground} />
                
                {/* Main Image - Worker using smartphone */}
                <View style={styles.heroImageWrapper}>
                  <Image
                    source={{
                      uri: 'https://img.freepik.com/free-photo/pleased-points-down-young-african-american-builder-uniform-isolated-blue-background_141793-135041.jpg?t=st=1767919125~exp=1767922725~hmac=3f1d729d5cd06d505b327751a90db9139945c51ffb0509a8a8924477dde357d9'
                    }}
                    style={styles.heroImage}
                    resizeMode="cover"
                  />
                  
                  {/* Success Badge Overlay - Similar to reference image */}
                  <View style={styles.heroSuccessBadge}>
                    <View style={styles.heroSuccessContent}>
                      <View style={styles.heroSuccessIconContainer}>
                        <Ionicons name="checkmark-circle" size={40} color={colors.white} />
                      </View>
                      <Text style={styles.heroSuccessTitle}>Job Completed</Text>
                      <Text style={styles.heroSuccessSubtext}>Professional Service</Text>
                      <Text style={styles.heroSuccessDetails}>
                        Your job request has been successfully completed. Quality service delivered!
                      </Text>
                    </View>
                  </View>
                </View>
                
                {/* Floating stats badges */}
                <View style={styles.heroStatsBadge}>
                  <MaterialCommunityIcons name="star" size={20} color="#FBBF24" />
                  <Text style={styles.heroStatsText}>4.8★ Rating</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Trust Indicators */}
        <View style={styles.trustSection}>
          <View style={styles.trustItem}>
            <MaterialCommunityIcons name="shield-check" size={24} color={colors.primary} />
            <Text style={styles.trustText}>Verified Workers</Text>
          </View>
          <View style={styles.trustDivider} />
          <View style={styles.trustItem}>
            <MaterialCommunityIcons name="star" size={24} color={colors.primary} />
            <Text style={styles.trustText}>4.8★ Rating</Text>
          </View>
        </View>

        {/* Stats Section */}
        <View style={styles.statsSection}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>2,450+</Text>
            <Text style={styles.statLabel}>Active Users</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>1,200+</Text>
            <Text style={styles.statLabel}>Completed Jobs</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>4.8★</Text>
            <Text style={styles.statLabel}>Average Rating</Text>
          </View>
        </View>

        {/* Benefits Section */}
        <View style={styles.benefitsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Why Choose Skill Trade Portal?</Text>
            <Text style={styles.sectionSubtitle}>
              Everything you need for seamless service connections
            </Text>
          </View>

          {/* Professional Workers Showcase */}
          <View style={styles.showcaseRow}>
            <View style={styles.showcaseCard}>
              <Image
                source={{
                  uri: 'https://img.freepik.com/free-photo/thinking-young-african-american-builder-uniform-holding-gas-wrench-head-isolated-blue-background_141793-139593.jpg?t=st=1767920200~exp=1767923800~hmac=04a5b273ea81f6c467846d47a46580378cbfd431024ae83f9b100f3243282338'
                }}
                style={styles.showcaseImage}
                resizeMode="cover"
              />
              <View style={styles.showcaseOverlay}>
                <MaterialCommunityIcons name="account-tie" size={32} color={colors.white} />
                <Text style={styles.showcaseLabel}>Skilled Professionals</Text>
              </View>
            </View>
            <View style={styles.showcaseCard}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=600&q=80'
                }}
                style={styles.showcaseImage}
                resizeMode="cover"
              />
              <View style={styles.showcaseOverlay}>
                <MaterialCommunityIcons name="quality-high" size={32} color={colors.white} />
                <Text style={styles.showcaseLabel}>Quality Service</Text>
              </View>
            </View>
          </View>

          {/* Benefits Grid */}
          <View style={styles.benefitsGrid}>
            {benefits.map((benefit, index) => (
              <View key={index} style={styles.benefitCard}>
                <View style={styles.benefitIconWrapper}>
                  <MaterialCommunityIcons 
                    name={benefit.icon} 
                    size={32} 
                    color={colors.primary} 
                  />
                </View>
                <Text style={styles.benefitTitle}>{benefit.text}</Text>
                <Text style={styles.benefitDescription}>{benefit.description}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* How It Works Section */}
        <View style={styles.howItWorksSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>How It Works</Text>
            <Text style={styles.sectionSubtitle}>
              Simple steps to connect with professionals
            </Text>
          </View>

          {/* Steps */}
          <View style={styles.stepsGrid}>
            {[
              { 
                step: '1', 
                title: 'Create Account', 
                desc: 'Sign up as customer or worker in minutes',
                icon: 'account-plus'
              },
              { 
                step: '2', 
                title: 'Post or Browse', 
                desc: 'Request services or find available jobs',
                icon: 'briefcase-search'
              },
              { 
                step: '3', 
                title: 'Get Connected', 
                desc: 'Admin assigns verified workers to requests',
                icon: 'account-network'
              },
              { 
                step: '4', 
                title: 'Complete & Rate', 
                desc: 'Finish work, rate experience, build trust',
                icon: 'check-circle'
              },
            ].map((item, index) => (
              <View key={index} style={styles.stepCard}>
                <View style={styles.stepNumberBadge}>
                  <Text style={styles.stepNumberText}>{item.step}</Text>
                </View>
                <MaterialCommunityIcons 
                  name={item.icon} 
                  size={32} 
                  color={colors.primary} 
                  style={styles.stepIcon}
                />
                <Text style={styles.stepTitle}>{item.title}</Text>
                <Text style={styles.stepDescription}>{item.desc}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerContent}>
            <View style={styles.footerLogo}>
              <MaterialCommunityIcons name="briefcase-variant" size={28} color={colors.primary} />
              <Text style={styles.footerTitle}>Skill Trade Portal</Text>
            </View>
            <Text style={styles.footerTagline}>
              Professional Service Marketplace
            </Text>
            <Text style={styles.footerDescription}>
              Connecting skilled professionals with customers who need quality services across Africa
            </Text>
            <View style={styles.footerActions}>
              <TouchableOpacity 
                style={styles.footerButton}
                onPress={() => navigation.navigate('Signup')}
              >
                <Text style={styles.footerButtonText}>Get Started</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.footerLinkButton}
                onPress={() => navigation.navigate('Login')}
              >
                <Text style={styles.footerLinkText}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.footerBottom}>
            <Text style={styles.copyright}>
              © 2024 Skill Trade Portal. All rights reserved.
            </Text>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  // Hero Section
  heroSection: {
    backgroundColor: '#1E3A8A',
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + spacing.lg : spacing.xl + spacing.lg,
    paddingBottom: spacing.xl * 1.5,
    paddingHorizontal: spacing.lg,
    minHeight: width > 600 ? height * 0.85 : height * 0.75,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.white,
    marginLeft: spacing.sm,
    letterSpacing: 0.5,
  },
  heroContent: {
    flexDirection: width > 600 ? 'row' : 'column',
    justifyContent: 'space-between',
    alignItems: width > 600 ? 'center' : 'flex-start',
    gap: width > 600 ? spacing.xl * 1.5 : spacing.lg,
  },
  heroLeft: {
    flex: 1,
    maxWidth: width > 600 ? width * 0.48 : '100%',
    width: '100%',
  },
  heroTitle: {
    fontSize: width > 600 ? 48 : 36,
    fontWeight: '800',
    color: colors.white,
    marginBottom: spacing.md,
    lineHeight: width > 600 ? 56 : 44,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: width > 600 ? 18 : 16,
    color: 'rgba(255, 255, 255, 0.95)',
    marginBottom: spacing.xl,
    lineHeight: width > 600 ? 26 : 22,
    fontWeight: '400',
  },
  featuresContainer: {
    marginBottom: spacing.xl,
  },
  featureCard: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'flex-start',
    ...shadows.lg,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  checkmarkBox: {
    marginRight: spacing.md,
    marginTop: spacing.xs,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
    letterSpacing: -0.3,
  },
  featureDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  heroRight: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    width: width > 600 ? 'auto' : '100%',
    marginTop: width > 600 ? 0 : spacing.xl,
  },
  heroImageContainer: {
    position: 'relative',
    width: width > 600 ? width * 0.45 : width * 0.9,
    height: width > 600 ? width * 0.7 : width * 0.75,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroImageBlurBackground: {
    position: 'absolute',
    top: -20,
    right: -20,
    bottom: -20,
    left: -20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: borderRadius.xl * 1.5,
    opacity: 0.5,
    ...shadows.md,
  },
  heroImageWrapper: {
    width: '100%',
    height: '100%',
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    ...shadows.lg,
    position: 'relative',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroSuccessBadge: {
    position: 'absolute',
    bottom: spacing.md,
    left: spacing.md,
    right: spacing.md,
    backgroundColor: 'rgba(110, 231, 183, 0.6)',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.lg,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    backdropFilter: 'blur(10px)',
  },
  heroSuccessContent: {
    alignItems: 'center',
  },
  heroSuccessIconContainer: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  heroSuccessTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: spacing.xs / 2,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  heroSuccessSubtext: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: spacing.xs,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  heroSuccessDetails: {
    fontSize: 12,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 16,
    marginTop: spacing.xs,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  heroStatsBadge: {
    position: 'absolute',
    top: spacing.md,
    right: -spacing.sm,
    backgroundColor: colors.white,
    borderRadius: borderRadius.full,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    ...shadows.lg,
    borderWidth: 2,
    borderColor: colors.primaryLight,
  },
  heroStatsText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  // Trust Section
  trustSection: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: -spacing.xl,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    ...shadows.lg,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  trustItem: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  trustText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  trustDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.border,
  },
  // Stats Section
  statsSection: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 40,
    fontWeight: '900',
    color: colors.primary,
    marginBottom: spacing.xs,
    letterSpacing: -1,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 50,
    backgroundColor: colors.border,
  },
  // Benefits Section
  benefitsSection: {
    paddingVertical: spacing.xxl * 1.5,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.white,
  },
  sectionHeader: {
    marginBottom: spacing.xl * 1.5,
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: width > 600 ? 32 : 26,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  sectionSubtitle: {
    fontSize: width > 600 ? 16 : 14,
    color: colors.textSecondary,
    textAlign: 'center',
    fontWeight: '400',
    paddingHorizontal: spacing.md,
  },
  showcaseRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl * 1.5,
  },
  showcaseCard: {
    flex: 1,
    height: 220,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    ...shadows.md,
    position: 'relative',
  },
  showcaseImage: {
    width: '100%',
    height: '100%',
  },
  showcaseOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(30, 58, 138, 0.9)',
    padding: spacing.lg,
    alignItems: 'center',
  },
  showcaseLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  benefitsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  benefitCard: {
    width: (width - spacing.lg * 3) / 2,
    backgroundColor: colors.background,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  benefitIconWrapper: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  benefitTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  benefitDescription: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  // How It Works
  howItWorksSection: {
    paddingVertical: spacing.xxl * 1.5,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.background,
  },
  stepsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  stepCard: {
    width: (width - spacing.lg * 3) / 2,
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    ...shadows.sm,
    borderTopWidth: 3,
    borderTopColor: colors.primary,
  },
  stepNumberBadge: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  stepNumberText: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.white,
  },
  stepIcon: {
    marginBottom: spacing.sm,
  },
  stepTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  stepDescription: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  // Footer
  footer: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerContent: {
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  footerLogo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  footerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.textPrimary,
    marginLeft: spacing.sm,
    letterSpacing: 0.5,
  },
  footerTagline: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    fontWeight: '500',
  },
  footerDescription: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.md,
    lineHeight: 22,
  },
  footerActions: {
    flexDirection: 'row',
    gap: spacing.md,
    width: '100%',
    maxWidth: 400,
  },
  footerButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
  footerLinkButton: {
    flex: 1,
    backgroundColor: 'transparent',
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  footerLinkText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  footerBottom: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  copyright: {
    fontSize: 13,
    color: colors.textLight,
    textAlign: 'center',
  },
});

export default LandingScreen;
