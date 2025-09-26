
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, WaterEntry, DailyLog } from '../types';

const KEYS = {
  USER_PROFILE: 'user_profile',
  WATER_ENTRIES: 'water_entries',
  DAILY_LOGS: 'daily_logs',
  ONBOARDING_COMPLETE: 'onboarding_complete',
};

export const StorageService = {
  // User Profile
  async saveUserProfile(profile: UserProfile): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
      console.log('User profile saved successfully');
    } catch (error) {
      console.error('Error saving user profile:', error);
      throw error;
    }
  },

  async getUserProfile(): Promise<UserProfile | null> {
    try {
      const data = await AsyncStorage.getItem(KEYS.USER_PROFILE);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  },

  // Water Entries
  async saveWaterEntry(entry: WaterEntry): Promise<void> {
    try {
      const entries = await this.getWaterEntries();
      entries.push(entry);
      await AsyncStorage.setItem(KEYS.WATER_ENTRIES, JSON.stringify(entries));
      console.log('Water entry saved:', entry);
    } catch (error) {
      console.error('Error saving water entry:', error);
      throw error;
    }
  },

  async getWaterEntries(): Promise<WaterEntry[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.WATER_ENTRIES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting water entries:', error);
      return [];
    }
  },

  async getWaterEntriesForDate(date: string): Promise<WaterEntry[]> {
    try {
      const entries = await this.getWaterEntries();
      return entries.filter(entry => entry.date === date);
    } catch (error) {
      console.error('Error getting water entries for date:', error);
      return [];
    }
  },

  async updateWaterEntry(entryId: string, newAmount: number): Promise<void> {
    try {
      const entries = await this.getWaterEntries();
      const entryIndex = entries.findIndex(entry => entry.id === entryId);
      if (entryIndex !== -1) {
        entries[entryIndex].amount = newAmount;
        await AsyncStorage.setItem(KEYS.WATER_ENTRIES, JSON.stringify(entries));
        console.log('Water entry updated:', entryId);
      }
    } catch (error) {
      console.error('Error updating water entry:', error);
      throw error;
    }
  },

  async deleteWaterEntry(entryId: string): Promise<void> {
    try {
      const entries = await this.getWaterEntries();
      const filteredEntries = entries.filter(entry => entry.id !== entryId);
      await AsyncStorage.setItem(KEYS.WATER_ENTRIES, JSON.stringify(filteredEntries));
      console.log('Water entry deleted:', entryId);
    } catch (error) {
      console.error('Error deleting water entry:', error);
      throw error;
    }
  },

  // Daily Logs
  async saveDailyLog(log: DailyLog): Promise<void> {
    try {
      const logs = await this.getDailyLogs();
      const existingIndex = logs.findIndex(l => l.date === log.date);
      if (existingIndex !== -1) {
        logs[existingIndex] = log;
      } else {
        logs.push(log);
      }
      await AsyncStorage.setItem(KEYS.DAILY_LOGS, JSON.stringify(logs));
      console.log('Daily log saved:', log.date);
    } catch (error) {
      console.error('Error saving daily log:', error);
      throw error;
    }
  },

  async getDailyLogs(): Promise<DailyLog[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.DAILY_LOGS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting daily logs:', error);
      return [];
    }
  },

  async getDailyLog(date: string): Promise<DailyLog | null> {
    try {
      const logs = await this.getDailyLogs();
      return logs.find(log => log.date === date) || null;
    } catch (error) {
      console.error('Error getting daily log:', error);
      return null;
    }
  },

  // Onboarding
  async setOnboardingComplete(): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.ONBOARDING_COMPLETE, 'true');
      console.log('Onboarding marked as complete');
    } catch (error) {
      console.error('Error setting onboarding complete:', error);
      throw error;
    }
  },

  async isOnboardingComplete(): Promise<boolean> {
    try {
      const data = await AsyncStorage.getItem(KEYS.ONBOARDING_COMPLETE);
      return data === 'true';
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      return false;
    }
  },

  // Clear all data (for testing)
  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove(Object.values(KEYS));
      console.log('All data cleared');
    } catch (error) {
      console.error('Error clearing data:', error);
      throw error;
    }
  },
};
