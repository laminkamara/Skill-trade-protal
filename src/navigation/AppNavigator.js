import React, { useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoadingSpinner } from '../components';
import { useApp } from '../context/AppContext';

// Landing Screen
import LandingScreen from '../screens/LandingScreen';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import RoleSelectionScreen from '../screens/auth/RoleSelectionScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

// Navigators
import CustomerNavigator from './CustomerNavigator';
import WorkerNavigator from './WorkerNavigator';
import AdminNavigator from './AdminNavigator';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { loading, currentUser, userRole } = useApp();
  const navigationRef = useRef(null);

  // Determine initial route based on authentication state
  const getInitialRoute = () => {
    if (currentUser && userRole) {
      if (userRole === 'customer') return 'CustomerMain';
      if (userRole === 'worker') return 'WorkerMain';
      if (userRole === 'admin') return 'AdminMain';
    }
    return 'Landing';
  };

  // Navigate when user logs in
  useEffect(() => {
    if (!loading && currentUser && userRole && navigationRef.current) {
      const routeName = getInitialRoute();
      if (routeName !== 'Landing') {
        navigationRef.current.reset({
          index: 0,
          routes: [{ name: routeName }],
        });
      }
    }
  }, [currentUser, userRole, loading]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingSpinner message="Loading..." />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator 
        initialRouteName={getInitialRoute()}
        screenOptions={{ headerShown: false }}
      >
        {/* Landing Screen */}
        <Stack.Screen name="Landing" component={LandingScreen} />
        
        {/* Auth Screens */}
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        
        {/* Main App Navigators */}
        <Stack.Screen name="CustomerMain" component={CustomerNavigator} />
        <Stack.Screen name="WorkerMain" component={WorkerNavigator} />
        <Stack.Screen name="AdminMain" component={AdminNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default AppNavigator;

