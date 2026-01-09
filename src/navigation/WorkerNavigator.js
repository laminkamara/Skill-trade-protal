import React, { useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';

// Worker Screens
import WorkerDashboardScreen from '../screens/worker/WorkerDashboardScreen';
import WorkerJobsScreen from '../screens/worker/WorkerJobsScreen';
import WorkerChatScreen from '../screens/worker/WorkerChatScreen';
import WorkerProfileScreen from '../screens/worker/WorkerProfileScreen';
import WorkerProfileSetupScreen from '../screens/worker/WorkerProfileSetupScreen';
import WorkerMessagesScreen from '../screens/worker/WorkerMessagesScreen';
import ChangePasswordScreen from '../screens/customer/ChangePasswordScreen';
import PrivacySettingsScreen from '../screens/customer/PrivacySettingsScreen';
import TermsScreen from '../screens/customer/TermsScreen';
import AboutScreen from '../screens/customer/AboutScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const JobsStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="JobsList" component={WorkerJobsScreen} />
  </Stack.Navigator>
);

const MessagesStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="WorkerMessagesList" component={WorkerMessagesScreen} />
    <Stack.Screen name="WorkerChat" component={WorkerChatScreen} />
  </Stack.Navigator>
);

const ProfileStack = () => {
  const { currentUser } = useApp();
  const isProfileComplete = currentUser?.profileComplete !== false;

  return (
    <Stack.Navigator 
      screenOptions={{ headerShown: false }}
      initialRouteName={!isProfileComplete ? 'WorkerProfileSetup' : 'WorkerProfile'}
    >
      <Stack.Screen 
        name="WorkerProfileSetup" 
        component={WorkerProfileSetupScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen name="WorkerProfile" component={WorkerProfileScreen} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      <Stack.Screen name="PrivacySettings" component={PrivacySettingsScreen} />
      <Stack.Screen name="Terms" component={TermsScreen} />
      <Stack.Screen name="About" component={AboutScreen} />
    </Stack.Navigator>
  );
};

const WorkerNavigator = () => {

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          
          if (route.name === 'Dashboard') {
            return <MaterialCommunityIcons 
              name={focused ? 'view-dashboard' : 'view-dashboard-variant-outline'} 
              size={size} 
              color={color} 
            />;
          } else if (route.name === 'Jobs') {
            return <MaterialCommunityIcons 
              name={focused ? 'briefcase' : 'briefcase-outline'} 
              size={size} 
              color={color} 
            />;
          } else if (route.name === 'Messages') {
            iconName = focused ? 'chatbubble' : 'chatbubble-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }
          
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.borderLight,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={WorkerDashboardScreen} />
      <Tab.Screen name="Jobs" component={JobsStack} />
      <Tab.Screen name="Messages" component={MessagesStack} />
      <Tab.Screen name="Profile" component={ProfileStack} />
    </Tab.Navigator>
  );
};

export default WorkerNavigator;

