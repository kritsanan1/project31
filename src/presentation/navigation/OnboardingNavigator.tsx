import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

// Import screens (to be created)
import WelcomeScreen from '../screens/onboarding/WelcomeScreen';
import ConnectAccountsScreen from '../screens/onboarding/ConnectAccountsScreen';
import SetupProfileScreen from '../screens/onboarding/SetupProfileScreen';

const Stack = createStackNavigator();

const OnboardingNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="Welcome"
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#ffffff' }
      }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="ConnectAccounts" component={ConnectAccountsScreen} />
      <Stack.Screen name="SetupProfile" component={SetupProfileScreen} />
    </Stack.Navigator>
  );
};

export default OnboardingNavigator;