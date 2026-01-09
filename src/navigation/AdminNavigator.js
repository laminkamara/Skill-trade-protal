import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

// Admin Screens
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import RequestManagementScreen from '../screens/admin/RequestManagementScreen';
import UserManagementScreen from '../screens/admin/UserManagementScreen';
import CategoryManagementScreen from '../screens/admin/CategoryManagementScreen';
import AdminProfileScreen from '../screens/admin/AdminProfileScreen';
import ChangePasswordScreen from '../screens/customer/ChangePasswordScreen';
import PrivacySettingsScreen from '../screens/customer/PrivacySettingsScreen';
import TermsScreen from '../screens/customer/TermsScreen';
import AboutScreen from '../screens/customer/AboutScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const ProfileStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="AdminProfile" component={AdminProfileScreen} />
    <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
    <Stack.Screen name="PrivacySettings" component={PrivacySettingsScreen} />
    <Stack.Screen name="Terms" component={TermsScreen} />
    <Stack.Screen name="About" component={AboutScreen} />
  </Stack.Navigator>
);

const AdminNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          if (route.name === 'AdminDashboard') {
            return <MaterialCommunityIcons 
              name={focused ? 'view-dashboard' : 'view-dashboard-variant-outline'} 
              size={size} 
              color={color} 
            />;
          } else if (route.name === 'RequestManagement') {
            return <MaterialCommunityIcons 
              name={focused ? 'clipboard-list' : 'clipboard-list-outline'} 
              size={size} 
              color={color} 
            />;
          } else if (route.name === 'UserManagement') {
            return <MaterialCommunityIcons 
              name={focused ? 'account-group' : 'account-group-outline'} 
              size={size} 
              color={color} 
            />;
          } else if (route.name === 'CategoryManagement') {
            return <MaterialCommunityIcons 
              name={focused ? 'shape' : 'shape-outline'} 
              size={size} 
              color={color} 
            />;
          } else if (route.name === 'Profile') {
            return <Ionicons 
              name={focused ? 'person' : 'person-outline'} 
              size={size} 
              color={color} 
            />;
          }
          
          return <Ionicons name="help-outline" size={size} color={color} />;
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
      <Tab.Screen 
        name="AdminDashboard" 
        component={AdminDashboardScreen}
        options={{ tabBarLabel: 'Dashboard' }}
      />
      <Tab.Screen 
        name="RequestManagement" 
        component={RequestManagementScreen}
        options={{ tabBarLabel: 'Requests' }}
      />
      <Tab.Screen 
        name="UserManagement" 
        component={UserManagementScreen}
        options={{ tabBarLabel: 'Users' }}
      />
      <Tab.Screen 
        name="CategoryManagement" 
        component={CategoryManagementScreen}
        options={{ tabBarLabel: 'Categories' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileStack}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

export default AdminNavigator;

