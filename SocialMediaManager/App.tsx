import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PaperProvider } from 'react-native-paper';
import { StripeProvider } from '@stripe/stripe-react-native';

import { AppProvider } from './src/presentation/contexts/AppContext';
import { QueryProvider } from './src/presentation/contexts/QueryContext';
import AppNavigator from './src/presentation/navigation/AppNavigator';
import { API_ENDPOINTS } from './src/shared/constants';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StripeProvider publishableKey={API_ENDPOINTS.STRIPE_PUBLISHABLE_KEY}>
          <PaperProvider>
            <QueryProvider>
              <AppProvider>
                <AppNavigator />
                <StatusBar style="auto" />
              </AppProvider>
            </QueryProvider>
          </PaperProvider>
        </StripeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}