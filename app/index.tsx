
import React, { useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect } from 'expo-router';
import { commonStyles } from '../styles/commonStyles';
import { StorageService } from '../utils/storage';

export default function Index() {
  const [isLoading, setIsLoading] = useState(true);
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);

  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      console.log('Checking onboarding status...');
      const onboardingComplete = await StorageService.isOnboardingComplete();
      const userProfile = await StorageService.getUserProfile();
      
      console.log('Onboarding status:', { onboardingComplete, hasProfile: !!userProfile });
      
      setIsOnboardingComplete(onboardingComplete && !!userProfile);
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      setIsOnboardingComplete(false);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={commonStyles.container}>
        <View style={[commonStyles.content, commonStyles.center]}>
          <Text style={commonStyles.title}>HydroTracker</Text>
          <Text style={commonStyles.text}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isOnboardingComplete) {
    return <Redirect href="/dashboard" />;
  } else {
    return <Redirect href="/onboarding" />;
  }
}
