import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';

// Customer Screens
import CustomerHomeScreen from '../screens/customer/CustomerHomeScreen';
import NewRequestScreen from '../screens/customer/NewRequestScreen';
import MyRequestsScreen from '../screens/customer/MyRequestsScreen';
import CustomerChatScreen from '../screens/customer/CustomerChatScreen';
import RateServiceScreen from '../screens/customer/RateServiceScreen';
import CustomerProfileScreen from '../screens/customer/CustomerProfileScreen';
import CustomerProfileSetupScreen from '../screens/customer/CustomerProfileSetupScreen';
import MessagesListScreen from '../screens/customer/MessagesListScreen';
import ChangePasswordScreen from '../screens/customer/ChangePasswordScreen';
import PrivacySettingsScreen from '../screens/customer/PrivacySettingsScreen';
import TermsScreen from '../screens/customer/TermsScreen';
import AboutScreen from '../screens/customer/AboutScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const HomeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="CustomerHome" component={CustomerHomeScreen} />
    <Stack.Screen name="NewRequest" component={NewRequestScreen} />
  </Stack.Navigator>
);

const RequestsStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MyRequests" component={MyRequestsScreen} />
    <Stack.Screen name="RateService" component={RateServiceScreen} />
  </Stack.Navigator>
);

const MessagesStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MessagesList" component={MessagesListScreen} />
    <Stack.Screen name="Chat" component={CustomerChatScreen} />
  </Stack.Navigator>
);

const ProfileStack = () => {
  const { currentUser } = useApp();
  const isProfileComplete = currentUser?.profileComplete !== false;

  return (
    <Stack.Navigator 
      screenOptions={{ headerShown: false }}
      initialRouteName={!isProfileComplete ? 'CustomerProfileSetup' : 'CustomerProfile'}
    >
      <Stack.Screen 
        name="CustomerProfileSetup" 
        component={CustomerProfileSetupScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen name="CustomerProfile" component={CustomerProfileScreen} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      <Stack.Screen name="PrivacySettings" component={PrivacySettingsScreen} />
      <Stack.Screen name="Terms" component={TermsScreen} />
      <Stack.Screen name="About" component={AboutScreen} />
    </Stack.Navigator>
  );
};

const CustomerNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          
          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Requests') {
            iconName = focused ? 'list' : 'list-outline';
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
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen name="Requests" component={RequestsStack} />
      <Tab.Screen name="Messages" component={MessagesStack} />
      <Tab.Screen name="Profile" component={ProfileStack} />
    </Tab.Navigator>
  );
};

export default CustomerNavigator;

