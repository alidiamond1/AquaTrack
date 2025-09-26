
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
import { UserProfile, DailyLog, WaterEntry } from '../types';
import Icon from '../components/Icon';
import CustomAmountModal from '../components/CustomAmountModal';

export default function History() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [editingEntry, setEditingEntry] = useState<WaterEntry | null>(null);
  const [customModalVisible, setCustomModalVisible] = useState(false);

  const loadData = async () => {
    try {
      console.log('Loading history data...');
      const userProfile = await StorageService.getUserProfile();
      const logs = await StorageService.getDailyLogs();
      
      // Sort logs by date (newest first)
      const sortedLogs = logs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      setProfile(userProfile);
      setDailyLogs(sortedLogs);
      
      console.log('History data loaded:', { userProfile, logsCount: logs.length });
    } catch (error) {
      console.error('Error loading history data:', error);
      Alert.alert('Error', 'Failed to load history data');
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

  const handleEditEntry = (entry: WaterEntry) => {
    setEditingEntry(entry);
    setCustomModalVisible(true);
  };

  const handleUpdateEntry = async (newAmount: number) => {
    if (!editingEntry || !profile) return;

    try {
      await StorageService.updateWaterEntry(editingEntry.id, newAmount);
      
      // Recalculate daily log for that date
      const entries = await StorageService.getWaterEntriesForDate(editingEntry.date);
      const totalIntake = entries.reduce((sum, e) => sum + e.amount, 0);
      const goalAchieved = totalIntake >= profile.dailyGoal;

      const dailyLog: DailyLog = {
        date: editingEntry.date,
        totalIntake,
        goal: profile.dailyGoal,
        entries,
        goalAchieved,
      };

      await StorageService.saveDailyLog(dailyLog);
      await loadData();
      
      console.log('Entry updated:', editingEntry.id);
    } catch (error) {
      console.error('Error updating entry:', error);
      Alert.alert('Error', 'Failed to update entry');
    }
  };

  const handleDeleteEntry = async (entry: WaterEntry) => {
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await StorageService.deleteWaterEntry(entry.id);
              
              // Recalculate daily log for that date
              const entries = await StorageService.getWaterEntriesForDate(entry.date);
              const totalIntake = entries.reduce((sum, e) => sum + e.amount, 0);
              const goalAchieved = totalIntake >= (profile?.dailyGoal || 0);

              const dailyLog: DailyLog = {
                date: entry.date,
                totalIntake,
                goal: profile?.dailyGoal || 0,
                entries,
                goalAchieved,
              };

              await StorageService.saveDailyLog(dailyLog);
              await loadData();
              
              console.log('Entry deleted:', entry.id);
            } catch (error) {
              console.error('Error deleting entry:', error);
              Alert.alert('Error', 'Failed to delete entry');
            }
          },
        },
      ]
    );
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
          <TouchableOpacity onPress={() => router.back()}>
            <Icon name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={commonStyles.title}>History & Logs</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Daily Logs */}
        {dailyLogs.length === 0 ? (
          <View style={[commonStyles.card, commonStyles.center]}>
            <Text style={commonStyles.text}>No history data yet</Text>
            <Text style={commonStyles.textSecondary}>
              Start tracking your water intake to see your history here.
            </Text>
          </View>
        ) : (
          dailyLogs.map((log) => (
            <View key={log.date} style={commonStyles.card}>
              {/* Date Header */}
              <View style={[commonStyles.row, { marginBottom: 12 }]}>
                <View>
                  <Text style={commonStyles.subtitle}>
                    {DateUtils.isToday(log.date) ? 'Today' : DateUtils.formatDate(log.date)}
                  </Text>
                  <Text style={commonStyles.textSecondary}>
                    {WaterCalculator.formatAmount(log.totalIntake, profile.units)} of {WaterCalculator.formatAmount(log.goal, profile.units)}
                  </Text>
                </View>
                <View style={[commonStyles.center, { alignItems: 'flex-end' }]}>
                  <Text style={[
                    commonStyles.text,
                    { 
                      fontWeight: '600',
                      color: log.goalAchieved ? colors.success : colors.textSecondary 
                    }
                  ]}>
                    {Math.round(WaterCalculator.getProgressPercentage(log.totalIntake, log.goal))}%
                  </Text>
                  {log.goalAchieved && <Text style={{ fontSize: 16 }}>🎉</Text>}
                </View>
              </View>

              {/* Progress Bar */}
              <View style={{
                height: 6,
                backgroundColor: colors.grey,
                borderRadius: 3,
                marginBottom: 16,
              }}>
                <View style={{
                  height: 6,
                  backgroundColor: log.goalAchieved ? colors.success : colors.primary,
                  borderRadius: 3,
                  width: `${Math.min(WaterCalculator.getProgressPercentage(log.totalIntake, log.goal), 100)}%`,
                }} />
              </View>

              {/* Entries */}
              {log.entries.length > 0 && (
                <View>
                  <Text style={[commonStyles.textSecondary, { marginBottom: 8 }]}>
                    Entries ({log.entries.length})
                  </Text>
                  {log.entries
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                    .map((entry) => (
                      <View key={entry.id} style={[commonStyles.row, { marginBottom: 8 }]}>
                        <View>
                          <Text style={commonStyles.text}>
                            {WaterCalculator.formatAmount(entry.amount, profile.units)}
                          </Text>
                          <Text style={commonStyles.textSecondary}>
                            {DateUtils.formatTime(entry.timestamp)}
                          </Text>
                        </View>
                        <View style={{ flexDirection: 'row' }}>
                          <TouchableOpacity
                            style={{ marginRight: 16 }}
                            onPress={() => handleEditEntry(entry)}
                          >
                            <Icon name="create-outline" size={20} color={colors.primary} />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => handleDeleteEntry(entry)}>
                            <Icon name="trash-outline" size={20} color={colors.warning} />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))}
                </View>
              )}
            </View>
          ))
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      <CustomAmountModal
        visible={customModalVisible}
        onClose={() => {
          setCustomModalVisible(false);
          setEditingEntry(null);
        }}
        onAdd={handleUpdateEntry}
        units={profile.units}
      />
    </SafeAreaView>
  );
}
