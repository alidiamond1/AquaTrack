
export interface UserProfile {
  id: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  weight: number;
  units: 'ml' | 'oz';
  dailyGoal: number;
  activityLevel: 'low' | 'moderate' | 'high';
  reminderEnabled: boolean;
  reminderTimes: string[];
  quietHoursStart: string;
  quietHoursEnd: string;
  createdAt: string;
}

export interface WaterEntry {
  id: string;
  amount: number;
  timestamp: string;
  date: string; // YYYY-MM-DD format
}

export interface DailyLog {
  date: string; // YYYY-MM-DD format
  totalIntake: number;
  goal: number;
  entries: WaterEntry[];
  goalAchieved: boolean;
}

export interface WeeklyStats {
  weekStart: string;
  totalIntake: number;
  totalGoal: number;
  daysGoalAchieved: number;
  averageDaily: number;
}

export interface MonthlyStats {
  month: string; // YYYY-MM format
  totalIntake: number;
  totalGoal: number;
  daysGoalAchieved: number;
  averageDaily: number;
  longestStreak: number;
}

export interface AppStats {
  totalDays: number;
  daysGoalAchieved: number;
  currentStreak: number;
  longestStreak: number;
  weeklyAverage: number;
  percentGoalAchieved: number;
}
