import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppProvider, useApp } from './src/context/AppContext';
import { SocketProvider } from './src/context/SocketContext';
import AppNavigator from './src/navigation/AppNavigator';
import { ErrorBoundary } from './src/components';

// Component to get currentUser from AppProvider and pass to SocketProvider
const AppWithSocket = () => {
  const { currentUser } = useApp();
  
  return (
    <SocketProvider userId={currentUser?.id}>
      <StatusBar style="dark" />
      <AppNavigator />
    </SocketProvider>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AppProvider>
          <AppWithSocket />
        </AppProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
