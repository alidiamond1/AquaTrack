
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, commonStyles, buttonStyles } from '../styles/commonStyles';
import { StorageService } from '../utils/storage';
import { WaterCalculator } from '../utils/waterCalculator';
import { UserProfile } from '../types';

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    age: '',
    gender: 'male' as 'male' | 'female' | 'other',
    weight: '',
    units: 'ml' as 'ml' | 'oz',
    activityLevel: 'moderate' as 'low' | 'moderate' | 'high',
    customGoal: '',
    useCustomGoal: false,
  });

  const updateFormData = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const calculateRecommendedGoal = () => {
    if (!formData.weight) return 0;
    
    const tempProfile: UserProfile = {
      id: '',
      age: parseInt(formData.age) || 25,
      gender: formData.gender,
      weight: parseFloat(formData.weight),
      units: formData.units,
      dailyGoal: 0,
      activityLevel: formData.activityLevel,
      reminderEnabled: true,
      reminderTimes: ['09:00', '12:00', '15:00', '18:00'],
      quietHoursStart: '22:00',
      quietHoursEnd: '07:00',
      createdAt: new Date().toISOString(),
    };
    
    return WaterCalculator.calculateDailyGoal(tempProfile);
  };

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = async () => {
    try {
      const recommendedGoal = calculateRecommendedGoal();
      const finalGoal = formData.useCustomGoal && formData.customGoal 
        ? parseFloat(formData.customGoal) 
        : recommendedGoal;

      const profile: UserProfile = {
        id: `user_${Date.now()}`,
        age: parseInt(formData.age) || 25,
        gender: formData.gender,
        weight: parseFloat(formData.weight) || 70,
        units: formData.units,
        dailyGoal: finalGoal,
        activityLevel: formData.activityLevel,
        reminderEnabled: true,
        reminderTimes: ['09:00', '12:00', '15:00', '18:00'],
        quietHoursStart: '22:00',
        quietHoursEnd: '07:00',
        createdAt: new Date().toISOString(),
      };

      await StorageService.saveUserProfile(profile);
      await StorageService.setOnboardingComplete();
      
      console.log('Profile created:', profile);
      router.replace('/dashboard');
    } catch (error) {
      console.error('Error completing onboarding:', error);
      Alert.alert('Error', 'Failed to save profile');
    }
  };

  const renderStep1 = () => (
    <View>
      <Text style={commonStyles.title}>Welcome to HydroTracker</Text>
      <Text style={[commonStyles.text, { textAlign: 'center', marginBottom: 30 }]}>
        Let's set up your profile to calculate your personalized daily water goal.
      </Text>

      <View style={commonStyles.card}>
        <Text style={commonStyles.subtitle}>Basic Information</Text>
        
        <View style={{ marginBottom: 16 }}>
          <Text style={[commonStyles.text, { marginBottom: 8 }]}>Age</Text>
          <TextInput
            style={commonStyles.input}
            value={formData.age}
            onChangeText={(value) => updateFormData('age', value)}
            placeholder="Enter your age"
            keyboardType="numeric"
          />
        </View>

        <View style={{ marginBottom: 16 }}>
          <Text style={[commonStyles.text, { marginBottom: 8 }]}>Gender</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {['male', 'female', 'other'].map((gender) => (
              <TouchableOpacity
                key={gender}
                style={[
                  buttonStyles.secondary,
                  { flex: 1, marginHorizontal: 4 },
                  formData.gender === gender && { backgroundColor: colors.primary }
                ]}
                onPress={() => updateFormData('gender', gender)}
              >
                <Text style={[
                  commonStyles.buttonTextSecondary,
                  formData.gender === gender && { color: colors.backgroundAlt }
                ]}>
                  {gender.charAt(0).toUpperCase() + gender.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ marginBottom: 16 }}>
          <Text style={[commonStyles.text, { marginBottom: 8 }]}>Weight</Text>
          <TextInput
            style={commonStyles.input}
            value={formData.weight}
            onChangeText={(value) => updateFormData('weight', value)}
            placeholder="Enter your weight in kg"
            keyboardType="numeric"
          />
        </View>
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View>
      <Text style={commonStyles.title}>Units & Activity</Text>
      
      <View style={commonStyles.card}>
        <Text style={commonStyles.subtitle}>Preferred Units</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
          {['ml', 'oz'].map((unit) => (
            <TouchableOpacity
              key={unit}
              style={[
                buttonStyles.secondary,
                { flex: 1, marginHorizontal: 4 },
                formData.units === unit && { backgroundColor: colors.primary }
              ]}
              onPress={() => updateFormData('units', unit)}
            >
              <Text style={[
                commonStyles.buttonTextSecondary,
                formData.units === unit && { color: colors.backgroundAlt }
              ]}>
                {unit.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={commonStyles.subtitle}>Activity Level</Text>
        <View style={{ marginBottom: 16 }}>
          {[
            { key: 'low', label: 'Low', desc: 'Minimal exercise' },
            { key: 'moderate', label: 'Moderate', desc: 'Regular exercise' },
            { key: 'high', label: 'High', desc: 'Intense daily exercise' },
          ].map((activity) => (
            <TouchableOpacity
              key={activity.key}
              style={[
                buttonStyles.secondary,
                { marginBottom: 8 },
                formData.activityLevel === activity.key && { backgroundColor: colors.primary }
              ]}
              onPress={() => updateFormData('activityLevel', activity.key)}
            >
              <Text style={[
                commonStyles.buttonTextSecondary,
                formData.activityLevel === activity.key && { color: colors.backgroundAlt }
              ]}>
                {activity.label} - {activity.desc}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderStep3 = () => {
    const recommendedGoal = calculateRecommendedGoal();
    
    return (
      <View>
        <Text style={commonStyles.title}>Daily Goal</Text>
        
        <View style={commonStyles.card}>
          <Text style={commonStyles.subtitle}>Recommended Goal</Text>
          <Text style={[commonStyles.text, { textAlign: 'center', fontSize: 24, fontWeight: '600', color: colors.primary, marginBottom: 16 }]}>
            {WaterCalculator.formatAmount(recommendedGoal, formData.units)}
          </Text>
          <Text style={[commonStyles.textSecondary, { textAlign: 'center', marginBottom: 20 }]}>
            Based on your weight and activity level
          </Text>

          <TouchableOpacity
            style={[
              buttonStyles.secondary,
              !formData.useCustomGoal && { backgroundColor: colors.primary }
            ]}
            onPress={() => updateFormData('useCustomGoal', false)}
          >
            <Text style={[
              commonStyles.buttonTextSecondary,
              !formData.useCustomGoal && { color: colors.backgroundAlt }
            ]}>
              Use Recommended Goal
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              buttonStyles.secondary,
              { marginTop: 12 },
              formData.useCustomGoal && { backgroundColor: colors.primary }
            ]}
            onPress={() => updateFormData('useCustomGoal', true)}
          >
            <Text style={[
              commonStyles.buttonTextSecondary,
              formData.useCustomGoal && { color: colors.backgroundAlt }
            ]}>
              Set Custom Goal
            </Text>
          </TouchableOpacity>

          {formData.useCustomGoal && (
            <View style={{ marginTop: 16 }}>
              <TextInput
                style={commonStyles.input}
                value={formData.customGoal}
                onChangeText={(value) => updateFormData('customGoal', value)}
                placeholder={`Enter custom goal in ${formData.units}`}
                keyboardType="numeric"
              />
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderStep4 = () => (
    <View>
      <Text style={commonStyles.title}>All Set!</Text>
      
      <View style={commonStyles.card}>
        <Text style={commonStyles.subtitle}>Your Profile Summary</Text>
        <View style={{ marginBottom: 16 }}>
          <Text style={commonStyles.text}>Age: {formData.age}</Text>
          <Text style={commonStyles.text}>Gender: {formData.gender}</Text>
          <Text style={commonStyles.text}>Weight: {formData.weight} kg</Text>
          <Text style={commonStyles.text}>Units: {formData.units.toUpperCase()}</Text>
          <Text style={commonStyles.text}>Activity: {formData.activityLevel}</Text>
          <Text style={[commonStyles.text, { fontWeight: '600', color: colors.primary }]}>
            Daily Goal: {formData.useCustomGoal && formData.customGoal 
              ? WaterCalculator.formatAmount(parseFloat(formData.customGoal), formData.units)
              : WaterCalculator.formatAmount(calculateRecommendedGoal(), formData.units)
            }
          </Text>
        </View>
        
        <Text style={[commonStyles.textSecondary, { textAlign: 'center' }]}>
          You can always change these settings later in your profile.
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={commonStyles.container}>
      <ScrollView style={commonStyles.content} showsVerticalScrollIndicator={false}>
        {/* Progress Indicator */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 30 }}>
          {[1, 2, 3, 4].map((stepNum) => (
            <View
              key={stepNum}
              style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: stepNum <= step ? colors.primary : colors.grey,
                marginHorizontal: 4,
              }}
            />
          ))}
        </View>

        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}

        {/* Navigation Buttons */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 30, marginBottom: 40 }}>
          {step > 1 && (
            <TouchableOpacity
              style={[buttonStyles.secondary, { flex: 1, marginRight: 8 }]}
              onPress={() => setStep(step - 1)}
            >
              <Text style={commonStyles.buttonTextSecondary}>Back</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={[buttonStyles.primary, { flex: 1, marginLeft: step > 1 ? 8 : 0 }]}
            onPress={handleNext}
          >
            <Text style={commonStyles.buttonText}>
              {step === 4 ? 'Get Started' : 'Next'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
