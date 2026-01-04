import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  StatusBar,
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
    // Fallback to solid color
    return (
      <View style={[style, { backgroundColor: colors[0] }]}>
        {children}
      </View>
    );
  }
};

const { width } = Dimensions.get('window');

const LandingScreen = ({ navigation }) => {
  const features = [
    {
      icon: 'account-search',
      title: 'Find Skilled Workers',
      description: 'Connect with verified professionals for all your service needs',
      color: '#5B6CFF',
    },
    {
      icon: 'briefcase-check',
      title: 'Easy Job Management',
      description: 'Streamline your work with simple job assignment and tracking',
      color: '#10B981',
    },
    {
      icon: 'shield-check',
      title: 'Verified Professionals',
      description: 'Work with trusted, verified service providers',
      color: '#F59E0B',
    },
    {
      icon: 'message-text',
      title: 'Real-time Communication',
      description: 'Stay connected with instant messaging and updates',
      color: '#3B82F6',
    },
    {
      icon: 'star-circle',
      title: 'Rating System',
      description: 'Rate and review services to maintain quality standards',
      color: '#EC4899',
    },
    {
      icon: 'clock-fast',
      title: 'Quick Response',
      description: 'Get fast responses and quick service delivery',
      color: '#8B5CF6',
    },
  ];

  const stats = [
    { number: '2,450+', label: 'Active Users' },
    { number: '1,200+', label: 'Completed Jobs' },
    { number: '4.8★', label: 'Average Rating' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section with Gradient */}
        <GradientView
          colors={['#5B6CFF', '#4555E5', '#3B48D9']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroSection}
        >
          <View style={styles.heroContent}>
            <View style={styles.logoContainer}>
              <MaterialCommunityIcons name="briefcase-variant" size={64} color={colors.white} />
            </View>
            <Text style={styles.heroTitle}>Skill Trade Portal</Text>
            <Text style={styles.heroTagline}>
              Your Gateway to Professional Services
            </Text>
            <Text style={styles.heroDescription}>
              Connect with skilled professionals or grow your service business. 
              Join thousands of satisfied customers and workers.
            </Text>
          </View>
        </GradientView>

        {/* Stats Section */}
        <View style={styles.statsSection}>
          {stats.map((stat, index) => (
            <View key={index} style={styles.statItem}>
              <Text style={styles.statNumber}>{stat.number}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Features Section */}
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>Why Choose Skill Trade Portal?</Text>
          <Text style={styles.sectionSubtitle}>
            Everything you need to connect, communicate, and complete services
          </Text>
          <View style={styles.featuresGrid}>
            {features.map((feature, index) => (
              <View key={index} style={styles.featureCard}>
                <View style={[styles.featureIconContainer, { backgroundColor: `${feature.color}15` }]}>
                  <MaterialCommunityIcons 
                    name={feature.icon} 
                    size={32} 
                    color={feature.color} 
                  />
                </View>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>{feature.description}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* How It Works Section */}
        <View style={styles.howItWorksSection}>
          <Text style={styles.sectionTitle}>How It Works</Text>
          <View style={styles.stepsContainer}>
            <View style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Create Your Account</Text>
                <Text style={styles.stepDescription}>
                  Sign up as a customer or worker in just a few simple steps
                </Text>
              </View>
            </View>

            <View style={styles.stepDivider}>
              <View style={styles.stepLine} />
            </View>

            <View style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Post or Browse</Text>
                <Text style={styles.stepDescription}>
                  Customers post service requests, workers browse available jobs
                </Text>
              </View>
            </View>

            <View style={styles.stepDivider}>
              <View style={styles.stepLine} />
            </View>

            <View style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Get Connected</Text>
                <Text style={styles.stepDescription}>
                  Admin assigns workers to requests, you communicate via chat
                </Text>
              </View>
            </View>

            <View style={styles.stepDivider}>
              <View style={styles.stepLine} />
            </View>

            <View style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>4</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Complete & Rate</Text>
                <Text style={styles.stepDescription}>
                  Complete the service, rate your experience, and build trust
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* CTA Section */}
        <View style={styles.ctaSection}>
          <GradientView
            colors={['#5B6CFF', '#4555E5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaCard}
          >
            <MaterialCommunityIcons name="rocket-launch" size={48} color={colors.white} />
            <Text style={styles.ctaTitle}>Ready to Get Started?</Text>
            <Text style={styles.ctaSubtitle}>
              Join our community today and experience seamless service connections
            </Text>
            <View style={styles.ctaButtons}>
              <TouchableOpacity
                style={[styles.ctaRoleButton, styles.customerRoleButton]}
                onPress={() => navigation.navigate('Signup', { initialRole: 'customer' })}
                activeOpacity={0.8}
              >
                <Ionicons name="person" size={24} color={colors.white} />
                <Text style={styles.ctaRoleButtonText}>I Need Services</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.ctaRoleButton, styles.workerRoleButton]}
                onPress={() => navigation.navigate('Signup', { initialRole: 'worker' })}
                activeOpacity={0.8}
              >
                <MaterialCommunityIcons name="hammer-wrench" size={24} color={colors.white} />
                <Text style={styles.ctaRoleButtonText}>I Provide Services</Text>
              </TouchableOpacity>
            </View>
          </GradientView>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerContent}>
            <MaterialCommunityIcons name="briefcase-variant" size={32} color={colors.primary} />
            <Text style={styles.footerTitle}>Skill Trade Portal</Text>
            <Text style={styles.footerText}>
              Connecting skilled professionals with customers who need quality services
            </Text>
            <View style={styles.footerLinks}>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.footerLink}>Sign In</Text>
              </TouchableOpacity>
              <Text style={styles.footerDivider}>•</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                <Text style={styles.footerLink}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.copyright}>
            © 2024 Skill Trade Portal. All rights reserved.
          </Text>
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
  heroSection: {
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + spacing.xl : spacing.xxl + spacing.xl,
    paddingBottom: spacing.xxl,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: borderRadius.xl * 2,
    borderBottomRightRadius: borderRadius.xl * 2,
  },
  heroContent: {
    alignItems: 'center',
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: borderRadius.xl,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    ...shadows.lg,
  },
  heroTitle: {
    fontSize: 42,
    fontWeight: '800',
    color: colors.white,
    marginBottom: spacing.md,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  heroTagline: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.white,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  heroDescription: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  statsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: -spacing.xl,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.xl,
    ...shadows.md,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  featuresSection: {
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.white,
  },
  sectionTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  sectionSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureCard: {
    width: (width - spacing.lg * 3) / 2,
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    alignItems: 'center',
    ...shadows.sm,
  },
  featureIconContainer: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  howItWorksSection: {
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.background,
  },
  stepsContainer: {
    marginTop: spacing.xl,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  stepNumber: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    ...shadows.md,
  },
  stepNumberText: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.white,
  },
  stepContent: {
    flex: 1,
    paddingTop: spacing.xs,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  stepDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  stepDivider: {
    alignItems: 'center',
    marginVertical: spacing.sm,
    marginLeft: spacing.md + 24,
  },
  stepLine: {
    width: 2,
    height: 24,
    backgroundColor: colors.border,
  },
  ctaSection: {
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.background,
  },
  ctaCard: {
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadows.lg,
  },
  ctaTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.white,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  ctaSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.md,
    lineHeight: 24,
  },
  ctaButtons: {
    width: '100%',
    maxWidth: 400,
    flexDirection: 'row',
    gap: spacing.md,
  },
  ctaRoleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    gap: spacing.sm,
  },
  customerRoleButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  workerRoleButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  ctaRoleButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
  footer: {
    backgroundColor: colors.white,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerContent: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  footerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  footerText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    lineHeight: 20,
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  footerLink: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
    paddingHorizontal: spacing.sm,
  },
  footerDivider: {
    fontSize: 14,
    color: colors.textLight,
  },
  copyright: {
    fontSize: 12,
    color: colors.textLight,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});

export default LandingScreen;
