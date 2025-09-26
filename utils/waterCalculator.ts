
import { UserProfile } from '../types';

export const WaterCalculator = {
  calculateDailyGoal(profile: UserProfile): number {
    const { weight, activityLevel, units } = profile;
    
    // Base calculation: 35ml per kg of body weight
    let baseAmount = weight * 35;
    
    // Adjust for activity level
    switch (activityLevel) {
      case 'low':
        baseAmount *= 1.0;
        break;
      case 'moderate':
        baseAmount *= 1.2;
        break;
      case 'high':
        baseAmount *= 1.4;
        break;
    }
    
    // Convert to oz if needed (1 ml = 0.033814 oz)
    if (units === 'oz') {
      baseAmount = baseAmount * 0.033814;
    }
    
    return Math.round(baseAmount);
  },

  convertUnits(amount: number, fromUnit: 'ml' | 'oz', toUnit: 'ml' | 'oz'): number {
    if (fromUnit === toUnit) return amount;
    
    if (fromUnit === 'ml' && toUnit === 'oz') {
      return amount * 0.033814;
    } else if (fromUnit === 'oz' && toUnit === 'ml') {
      return amount / 0.033814;
    }
    
    return amount;
  },

  formatAmount(amount: number, units: 'ml' | 'oz'): string {
    const rounded = Math.round(amount);
    return `${rounded}${units}`;
  },

  getProgressPercentage(current: number, goal: number): number {
    if (goal === 0) return 0;
    return Math.min((current / goal) * 100, 100);
  },

  getRemainingAmount(current: number, goal: number): number {
    return Math.max(goal - current, 0);
  },
};
