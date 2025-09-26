
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { colors, commonStyles, buttonStyles } from '../styles/commonStyles';
import { StorageService } from '../utils/storage';
import { WaterCalculator } from '../utils/waterCalculator';
import { DateUtils } from '../utils/dateUtils';
import { UserProfile, WaterEntry, DailyLog } from '../types';
import ProgressCircle from '../components/ProgressCircle';
import QuickAddButtons from '../components/QuickAddButtons';
import CustomAmountModal from '../components/CustomAmountModal';
import Icon from '../components/Icon';

export default function Dashboard() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [todayLog, setTodayLog] = useState<DailyLog | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [customModalVisible, setCustomModalVisible] = useState(false);

  const loadData = async () => {
    try {
      console.log('Loading dashboard data...');
      const userProfile = await StorageService.getUserProfile();
      const today = DateUtils.getCurrentDate();
      const dailyLog = await StorageService.getDailyLog(today);
      
      setProfile(userProfile);
      setTodayLog(dailyLog);
      
      console.log('Dashboard data loaded:', { userProfile, dailyLog });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      Alert.alert('Error', 'Failed to load data');
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const addWaterEntry = async (amount: number) => {
    if (!profile) return;

    try {
      const now = new Date();
      const today = DateUtils.getCurrentDate();
      
      const entry: WaterEntry = {
        id: `${now.getTime()}`,
        amount,
        timestamp: now.toISOString(),
        date: today,
      };

      await StorageService.saveWaterEntry(entry);

      // Update daily log
      const entries = await StorageService.getWaterEntriesForDate(today);
      const totalIntake = entries.reduce((sum, e) => sum + e.amount, 0);
      const goalAchieved = totalIntake >= profile.dailyGoal;

      const dailyLog: DailyLog = {
        date: today,
        totalIntake,
        goal: profile.dailyGoal,
        entries,
        goalAchieved,
      };

      await StorageService.saveDailyLog(dailyLog);
      setTodayLog(dailyLog);

      console.log('Water entry added:', entry);
      
      if (goalAchieved && !todayLog?.goalAchieved) {
        Alert.alert('🎉 Goal Achieved!', 'Congratulations! You\'ve reached your daily water goal!');
      }
    } catch (error) {
      console.error('Error adding water entry:', error);
      Alert.alert('Error', 'Failed to add water entry');
    }
  };

  if (!profile) {
    return (
      <SafeAreaView style={commonStyles.container}>
        <View style={[commonStyles.content, commonStyles.center]}>
          <Text style={commonStyles.text}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const currentIntake = todayLog?.totalIntake || 0;
  const dailyGoal = profile.dailyGoal;
  const progress = WaterCalculator.getProgressPercentage(currentIntake, dailyGoal);
  const remaining = WaterCalculator.getRemainingAmount(currentIntake, dailyGoal);

  return (
    <SafeAreaView style={commonStyles.container}>
      <ScrollView
        style={commonStyles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={[commonStyles.row, { marginBottom: 20 }]}>
          <View>
            <Text style={commonStyles.title}>Today</Text>
            <Text style={commonStyles.textSecondary}>
              {DateUtils.formatDate(DateUtils.getCurrentDate())}
            </Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/profile')}>
            <Icon name="person-circle-outline" size={32} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Progress Circle */}
        <View style={[commonStyles.center, { marginVertical: 20 }]}>
          <ProgressCircle
            progress={progress}
            current={currentIntake}
            goal={dailyGoal}
            units={profile.units}
          />
        </View>

        {/* Status Text */}
        <View style={[commonStyles.center, { marginBottom: 20 }]}>
          {remaining > 0 ? (
            <Text style={commonStyles.text}>
              {WaterCalculator.formatAmount(remaining, profile.units)} remaining
            </Text>
          ) : (
            <Text style={[commonStyles.text, { color: colors.success }]}>
              🎉 Goal achieved!
            </Text>
          )}
        </View>

        {/* Quick Add Buttons */}
        <QuickAddButtons onAddWater={addWaterEntry} units={profile.units} />

        {/* Custom Amount Button */}
        <View style={[commonStyles.center, { marginVertical: 20 }]}>
          <TouchableOpacity
            style={buttonStyles.secondary}
            onPress={() => setCustomModalVisible(true)}
          >
            <Text style={commonStyles.buttonTextSecondary}>Custom Amount</Text>
          </TouchableOpacity>
        </View>

        {/* Today's Entries */}
        {todayLog && todayLog.entries.length > 0 && (
          <View style={commonStyles.card}>
            <Text style={commonStyles.subtitle}>Today's Entries</Text>
            {todayLog.entries
              .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
              .slice(0, 5)
              .map((entry) => (
                <View key={entry.id} style={[commonStyles.row, { marginVertical: 4 }]}>
                  <Text style={commonStyles.text}>
                    {WaterCalculator.formatAmount(entry.amount, profile.units)}
                  </Text>
                  <Text style={commonStyles.textSecondary}>
                    {DateUtils.formatTime(entry.timestamp)}
                  </Text>
                </View>
              ))}
            {todayLog.entries.length > 5 && (
              <TouchableOpacity
                style={{ marginTop: 12 }}
                onPress={() => router.push('/history')}
              >
                <Text style={[commonStyles.textSecondary, { textAlign: 'center' }]}>
                  View all entries →
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Navigation Cards */}
        <View style={{ marginTop: 20, marginBottom: 40 }}>
          <TouchableOpacity
            style={commonStyles.card}
            onPress={() => router.push('/history')}
          >
            <View style={commonStyles.row}>
              <View>
                <Text style={commonStyles.subtitle}>History & Logs</Text>
                <Text style={commonStyles.textSecondary}>
                  View and edit past entries
                </Text>
              </View>
              <Icon name="chevron-forward" size={24} color={colors.textSecondary} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={commonStyles.card}
            onPress={() => router.push('/analytics')}
          >
            <View style={commonStyles.row}>
              <View>
                <Text style={commonStyles.subtitle}>Analytics</Text>
                <Text style={commonStyles.textSecondary}>
                  Charts and insights
                </Text>
              </View>
              <Icon name="chevron-forward" size={24} color={colors.textSecondary} />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <CustomAmountModal
        visible={customModalVisible}
        onClose={() => setCustomModalVisible(false)}
        onAdd={addWaterEntry}
        units={profile.units}
      />
    </SafeAreaView>
  );
}
