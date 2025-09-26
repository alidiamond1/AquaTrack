
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { colors, commonStyles, buttonStyles } from '../styles/commonStyles';
import { StorageService } from '../utils/storage';
import { WaterCalculator } from '../utils/waterCalculator';
import { UserProfile } from '../types';
import Icon from '../components/Icon';
import SimpleBottomSheet from '../components/BottomSheet';

export default function Profile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editingProfile, setEditingProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showSettingsSheet, setShowSettingsSheet] = useState(false);

  const loadProfile = async () => {
    try {
      console.log('Loading profile...');
      const userProfile = await StorageService.getUserProfile();
      setProfile(userProfile);
      setEditingProfile(userProfile);
      console.log('Profile loaded:', userProfile);
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  const handleSave = async () => {
    if (!editingProfile) return;

    try {
      // Recalculate goal if using recommended
      const updatedProfile = {
        ...editingProfile,
        dailyGoal: editingProfile.dailyGoal || WaterCalculator.calculateDailyGoal(editingProfile),
      };

      await StorageService.saveUserProfile(updatedProfile);
      setProfile(updatedProfile);
      setIsEditing(false);
      console.log('Profile updated:', updatedProfile);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Failed to save profile');
    }
  };

  const handleCancel = () => {
    setEditingProfile(profile);
    setIsEditing(false);
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all your water tracking data and reset the app. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All Data',
          style: 'destructive',
          onPress: async () => {
            try {
              await StorageService.clearAllData();
              console.log('All data cleared');
              router.replace('/onboarding');
            } catch (error) {
              console.error('Error clearing data:', error);
              Alert.alert('Error', 'Failed to clear data');
            }
          },
        },
      ]
    );
  };

  const updateEditingProfile = (key: keyof UserProfile, value: any) => {
    if (!editingProfile) return;
    setEditingProfile({ ...editingProfile, [key]: value });
  };

  if (!profile || !editingProfile) {
    return (
      <SafeAreaView style={commonStyles.container}>
        <View style={[commonStyles.content, commonStyles.center]}>
          <Text style={commonStyles.text}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const recommendedGoal = WaterCalculator.calculateDailyGoal(editingProfile);

  return (
    <SafeAreaView style={commonStyles.container}>
      <ScrollView style={commonStyles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[commonStyles.row, { marginBottom: 20 }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <Icon name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={commonStyles.title}>Profile</Text>
          <TouchableOpacity onPress={() => setShowSettingsSheet(true)}>
            <Icon name="settings-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Profile Info */}
        <View style={commonStyles.card}>
          <View style={[commonStyles.row, { marginBottom: 16 }]}>
            <Text style={commonStyles.subtitle}>Personal Information</Text>
            {!isEditing ? (
              <TouchableOpacity onPress={() => setIsEditing(true)}>
                <Icon name="create-outline" size={20} color={colors.primary} />
              </TouchableOpacity>
            ) : (
              <View style={{ flexDirection: 'row' }}>
                <TouchableOpacity
                  style={{ marginRight: 16 }}
                  onPress={handleCancel}
                >
                  <Icon name="close-outline" size={20} color={colors.warning} />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleSave}>
                  <Icon name="checkmark-outline" size={20} color={colors.success} />
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Age */}
          <View style={{ marginBottom: 16 }}>
            <Text style={[commonStyles.text, { marginBottom: 8 }]}>Age</Text>
            {isEditing ? (
              <TextInput
                style={commonStyles.input}
                value={editingProfile.age.toString()}
                onChangeText={(value) => updateEditingProfile('age', parseInt(value) || 0)}
                keyboardType="numeric"
              />
            ) : (
              <Text style={commonStyles.textSecondary}>{profile.age} years</Text>
            )}
          </View>

          {/* Gender */}
          <View style={{ marginBottom: 16 }}>
            <Text style={[commonStyles.text, { marginBottom: 8 }]}>Gender</Text>
            {isEditing ? (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                {['male', 'female', 'other'].map((gender) => (
                  <TouchableOpacity
                    key={gender}
                    style={[
                      buttonStyles.secondary,
                      { flex: 1, marginHorizontal: 4 },
                      editingProfile.gender === gender && { backgroundColor: colors.primary }
                    ]}
                    onPress={() => updateEditingProfile('gender', gender)}
                  >
                    <Text style={[
                      commonStyles.buttonTextSecondary,
                      editingProfile.gender === gender && { color: colors.backgroundAlt }
                    ]}>
                      {gender.charAt(0).toUpperCase() + gender.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <Text style={commonStyles.textSecondary}>
                {profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1)}
              </Text>
            )}
          </View>

          {/* Weight */}
          <View style={{ marginBottom: 16 }}>
            <Text style={[commonStyles.text, { marginBottom: 8 }]}>Weight</Text>
            {isEditing ? (
              <TextInput
                style={commonStyles.input}
                value={editingProfile.weight.toString()}
                onChangeText={(value) => updateEditingProfile('weight', parseFloat(value) || 0)}
                keyboardType="numeric"
                placeholder="Weight in kg"
              />
            ) : (
              <Text style={commonStyles.textSecondary}>{profile.weight} kg</Text>
            )}
          </View>

          {/* Units */}
          <View style={{ marginBottom: 16 }}>
            <Text style={[commonStyles.text, { marginBottom: 8 }]}>Units</Text>
            {isEditing ? (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                {['ml', 'oz'].map((unit) => (
                  <TouchableOpacity
                    key={unit}
                    style={[
                      buttonStyles.secondary,
                      { flex: 1, marginHorizontal: 4 },
                      editingProfile.units === unit && { backgroundColor: colors.primary }
                    ]}
                    onPress={() => updateEditingProfile('units', unit)}
                  >
                    <Text style={[
                      commonStyles.buttonTextSecondary,
                      editingProfile.units === unit && { color: colors.backgroundAlt }
                    ]}>
                      {unit.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <Text style={commonStyles.textSecondary}>{profile.units.toUpperCase()}</Text>
            )}
          </View>

          {/* Activity Level */}
          <View style={{ marginBottom: 16 }}>
            <Text style={[commonStyles.text, { marginBottom: 8 }]}>Activity Level</Text>
            {isEditing ? (
              <View>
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
                      editingProfile.activityLevel === activity.key && { backgroundColor: colors.primary }
                    ]}
                    onPress={() => updateEditingProfile('activityLevel', activity.key)}
                  >
                    <Text style={[
                      commonStyles.buttonTextSecondary,
                      editingProfile.activityLevel === activity.key && { color: colors.backgroundAlt }
                    ]}>
                      {activity.label} - {activity.desc}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <Text style={commonStyles.textSecondary}>
                {profile.activityLevel.charAt(0).toUpperCase() + profile.activityLevel.slice(1)}
              </Text>
            )}
          </View>
        </View>

        {/* Daily Goal */}
        <View style={commonStyles.card}>
          <Text style={commonStyles.subtitle}>Daily Water Goal</Text>
          
          <View style={[commonStyles.center, { marginVertical: 16 }]}>
            <Text style={[commonStyles.text, { fontSize: 32, fontWeight: '700', color: colors.primary }]}>
              {WaterCalculator.formatAmount(editingProfile.dailyGoal, editingProfile.units)}
            </Text>
            <Text style={commonStyles.textSecondary}>Current Goal</Text>
          </View>

          {isEditing && (
            <>
              <View style={{ marginBottom: 16 }}>
                <Text style={[commonStyles.textSecondary, { textAlign: 'center' }]}>
                  Recommended: {WaterCalculator.formatAmount(recommendedGoal, editingProfile.units)}
                </Text>
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
                <TouchableOpacity
                  style={[buttonStyles.secondary, { flex: 1, marginRight: 8 }]}
                  onPress={() => updateEditingProfile('dailyGoal', recommendedGoal)}
                >
                  <Text style={commonStyles.buttonTextSecondary}>Use Recommended</Text>
                </TouchableOpacity>
              </View>

              <TextInput
                style={commonStyles.input}
                value={editingProfile.dailyGoal.toString()}
                onChangeText={(value) => updateEditingProfile('dailyGoal', parseFloat(value) || 0)}
                keyboardType="numeric"
                placeholder={`Custom goal in ${editingProfile.units}`}
              />
            </>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      <SimpleBottomSheet
        isVisible={showSettingsSheet}
        onClose={() => setShowSettingsSheet(false)}
      >
        <View style={{ padding: 20 }}>
          <Text style={[commonStyles.subtitle, { textAlign: 'center', marginBottom: 20 }]}>
            Settings
          </Text>
          
          <TouchableOpacity
            style={[commonStyles.card, { backgroundColor: colors.background }]}
            onPress={() => {
              setShowSettingsSheet(false);
              router.push('/history');
            }}
          >
            <View style={commonStyles.row}>
              <Icon name="time-outline" size={24} color={colors.text} />
              <Text style={[commonStyles.text, { marginLeft: 12 }]}>History & Logs</Text>
              <Icon name="chevron-forward" size={20} color={colors.textSecondary} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[commonStyles.card, { backgroundColor: colors.background }]}
            onPress={() => {
              setShowSettingsSheet(false);
              router.push('/analytics');
            }}
          >
            <View style={commonStyles.row}>
              <Icon name="analytics-outline" size={24} color={colors.text} />
              <Text style={[commonStyles.text, { marginLeft: 12 }]}>Analytics</Text>
              <Icon name="chevron-forward" size={20} color={colors.textSecondary} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[commonStyles.card, { backgroundColor: colors.background }]}
            onPress={() => {
              setShowSettingsSheet(false);
              handleClearData();
            }}
          >
            <View style={commonStyles.row}>
              <Icon name="trash-outline" size={24} color={colors.warning} />
              <Text style={[commonStyles.text, { marginLeft: 12, color: colors.warning }]}>
                Clear All Data
              </Text>
              <Icon name="chevron-forward" size={20} color={colors.textSecondary} />
            </View>
          </TouchableOpacity>
        </View>
      </SimpleBottomSheet>
    </SafeAreaView>
  );
}
