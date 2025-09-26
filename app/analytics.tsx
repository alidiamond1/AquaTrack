
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { colors, commonStyles } from '../styles/commonStyles';
import { StorageService } from '../utils/storage';
import { WaterCalculator } from '../utils/waterCalculator';
import { DateUtils } from '../utils/dateUtils';
import { UserProfile, DailyLog, AppStats } from '../types';
import Icon from '../components/Icon';

const screenWidth = Dimensions.get('window').width;

export default function Analytics() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);
  const [stats, setStats] = useState<AppStats | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month'>('week');

  const loadData = async () => {
    try {
      console.log('Loading analytics data...');
      const userProfile = await StorageService.getUserProfile();
      const logs = await StorageService.getDailyLogs();
      
      setProfile(userProfile);
      setDailyLogs(logs);
      
      // Calculate stats
      const appStats = calculateStats(logs);
      setStats(appStats);
      
      console.log('Analytics data loaded:', { userProfile, logsCount: logs.length, appStats });
    } catch (error) {
      console.error('Error loading analytics data:', error);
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

  const calculateStats = (logs: DailyLog[]): AppStats => {
    if (logs.length === 0) {
      return {
        totalDays: 0,
        daysGoalAchieved: 0,
        currentStreak: 0,
        longestStreak: 0,
        weeklyAverage: 0,
        percentGoalAchieved: 0,
      };
    }

    const totalDays = logs.length;
    const daysGoalAchieved = logs.filter(log => log.goalAchieved).length;
    const percentGoalAchieved = (daysGoalAchieved / totalDays) * 100;

    // Calculate streaks
    const sortedLogs = logs.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    // Calculate current streak (from today backwards)
    const today = DateUtils.getCurrentDate();
    const todayIndex = sortedLogs.findIndex(log => log.date === today);
    
    if (todayIndex !== -1) {
      for (let i = todayIndex; i >= 0; i--) {
        if (sortedLogs[i].goalAchieved) {
          currentStreak++;
        } else {
          break;
        }
      }
    }

    // Calculate longest streak
    for (const log of sortedLogs) {
      if (log.goalAchieved) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 0;
      }
    }

    // Calculate weekly average (last 7 days)
    const last7Days = logs
      .filter(log => {
        const logDate = new Date(log.date);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return logDate >= weekAgo;
      });
    
    const weeklyAverage = last7Days.length > 0 
      ? last7Days.reduce((sum, log) => sum + log.totalIntake, 0) / last7Days.length
      : 0;

    return {
      totalDays,
      daysGoalAchieved,
      currentStreak,
      longestStreak,
      weeklyAverage,
      percentGoalAchieved,
    };
  };

  const getChartData = () => {
    if (!profile || dailyLogs.length === 0) return null;

    const now = new Date();
    const daysToShow = selectedPeriod === 'week' ? 7 : 30;
    const dates = [];
    
    for (let i = daysToShow - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      dates.push(date.toISOString().split('T')[0]);
    }

    const data = dates.map(date => {
      const log = dailyLogs.find(l => l.date === date);
      return {
        date,
        intake: log?.totalIntake || 0,
        goal: log?.goal || profile.dailyGoal,
        achieved: log?.goalAchieved || false,
      };
    });

    return data;
  };

  const renderLineChart = () => {
    const data = getChartData();
    if (!data || !profile) return null;

    const chartData = {
      labels: data.map((_, index) => {
        if (selectedPeriod === 'week') {
          return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][index] || '';
        } else {
          return index % 5 === 0 ? `${index + 1}` : '';
        }
      }),
      datasets: [
        {
          data: data.map(d => d.intake),
          color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
          strokeWidth: 3,
        },
        {
          data: data.map(d => d.goal),
          color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
          strokeWidth: 2,
          withDots: false,
        },
      ],
      legend: ['Intake', 'Goal'],
    };

    return (
      <View style={commonStyles.card}>
        <Text style={commonStyles.subtitle}>
          {selectedPeriod === 'week' ? 'Weekly' : 'Monthly'} Trend
        </Text>
        <LineChart
          data={chartData}
          width={screenWidth - 80}
          height={220}
          chartConfig={{
            backgroundColor: colors.backgroundAlt,
            backgroundGradientFrom: colors.backgroundAlt,
            backgroundGradientTo: colors.backgroundAlt,
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(26, 26, 26, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(102, 102, 102, ${opacity})`,
            style: {
              borderRadius: 16,
            },
            propsForDots: {
              r: '4',
              strokeWidth: '2',
            },
          }}
          bezier
          style={{
            marginVertical: 8,
            borderRadius: 16,
          }}
        />
      </View>
    );
  };

  const renderBarChart = () => {
    const data = getChartData();
    if (!data || !profile) return null;

    const chartData = {
      labels: data.map((_, index) => {
        if (selectedPeriod === 'week') {
          return ['S', 'M', 'T', 'W', 'T', 'F', 'S'][index] || '';
        } else {
          return index % 5 === 0 ? `${index + 1}` : '';
        }
      }),
      datasets: [
        {
          data: data.map(d => Math.round(WaterCalculator.getProgressPercentage(d.intake, d.goal))),
        },
      ],
    };

    return (
      <View style={commonStyles.card}>
        <Text style={commonStyles.subtitle}>Goal Achievement (%)</Text>
        <BarChart
          data={chartData}
          width={screenWidth - 80}
          height={220}
          yAxisSuffix="%"
          chartConfig={{
            backgroundColor: colors.backgroundAlt,
            backgroundGradientFrom: colors.backgroundAlt,
            backgroundGradientTo: colors.backgroundAlt,
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(102, 102, 102, ${opacity})`,
            style: {
              borderRadius: 16,
            },
          }}
          style={{
            marginVertical: 8,
            borderRadius: 16,
          }}
        />
      </View>
    );
  };

  if (!profile || !stats) {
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
          <Text style={commonStyles.title}>Analytics</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Period Selector */}
        <View style={[commonStyles.row, { marginBottom: 20 }]}>
          <TouchableOpacity
            style={[
              { 
                paddingHorizontal: 16, 
                paddingVertical: 8, 
                borderRadius: 8,
                backgroundColor: selectedPeriod === 'week' ? colors.primary : colors.grey,
              }
            ]}
            onPress={() => setSelectedPeriod('week')}
          >
            <Text style={[
              commonStyles.text,
              { color: selectedPeriod === 'week' ? colors.backgroundAlt : colors.text }
            ]}>
              Week
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              { 
                paddingHorizontal: 16, 
                paddingVertical: 8, 
                borderRadius: 8,
                backgroundColor: selectedPeriod === 'month' ? colors.primary : colors.grey,
                marginLeft: 12,
              }
            ]}
            onPress={() => setSelectedPeriod('month')}
          >
            <Text style={[
              commonStyles.text,
              { color: selectedPeriod === 'month' ? colors.backgroundAlt : colors.text }
            ]}>
              Month
            </Text>
          </TouchableOpacity>
        </View>

        {/* Stats Cards */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 }}>
          <View style={[commonStyles.card, { width: '48%', alignItems: 'center' }]}>
            <Text style={[commonStyles.text, { fontSize: 24, fontWeight: '700', color: colors.primary }]}>
              {stats.currentStreak}
            </Text>
            <Text style={commonStyles.textSecondary}>Current Streak</Text>
          </View>
          
          <View style={[commonStyles.card, { width: '48%', alignItems: 'center' }]}>
            <Text style={[commonStyles.text, { fontSize: 24, fontWeight: '700', color: colors.success }]}>
              {stats.longestStreak}
            </Text>
            <Text style={commonStyles.textSecondary}>Longest Streak</Text>
          </View>
          
          <View style={[commonStyles.card, { width: '48%', alignItems: 'center' }]}>
            <Text style={[commonStyles.text, { fontSize: 24, fontWeight: '700', color: colors.primary }]}>
              {Math.round(stats.percentGoalAchieved)}%
            </Text>
            <Text style={commonStyles.textSecondary}>Goals Achieved</Text>
          </View>
          
          <View style={[commonStyles.card, { width: '48%', alignItems: 'center' }]}>
            <Text style={[commonStyles.text, { fontSize: 24, fontWeight: '700', color: colors.success }]}>
              {WaterCalculator.formatAmount(stats.weeklyAverage, profile.units)}
            </Text>
            <Text style={commonStyles.textSecondary}>Weekly Average</Text>
          </View>
        </View>

        {/* Charts */}
        {dailyLogs.length > 0 ? (
          <>
            {renderLineChart()}
            {renderBarChart()}
          </>
        ) : (
          <View style={[commonStyles.card, commonStyles.center]}>
            <Text style={commonStyles.text}>No data available</Text>
            <Text style={commonStyles.textSecondary}>
              Start tracking your water intake to see analytics here.
            </Text>
          </View>
        )}

        {/* Insights */}
        <View style={commonStyles.card}>
          <Text style={commonStyles.subtitle}>Insights</Text>
          <View style={{ marginTop: 12 }}>
            <Text style={commonStyles.text}>
              • You've been tracking for {stats.totalDays} days
            </Text>
            <Text style={commonStyles.text}>
              • You've achieved your goal {stats.daysGoalAchieved} out of {stats.totalDays} days
            </Text>
            {stats.currentStreak > 0 && (
              <Text style={[commonStyles.text, { color: colors.success }]}>
                • Great job! You're on a {stats.currentStreak}-day streak! 🎉
              </Text>
            )}
            {stats.weeklyAverage > 0 && profile.dailyGoal > 0 && (
              <Text style={commonStyles.text}>
                • Your weekly average is{' '}
                {Math.round((stats.weeklyAverage / profile.dailyGoal) * 100)}% of your daily goal
              </Text>
            )}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
