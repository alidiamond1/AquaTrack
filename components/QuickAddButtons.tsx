
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, buttonStyles, commonStyles } from '../styles/commonStyles';

interface QuickAddButtonsProps {
  onAddWater: (amount: number) => void;
  units: 'ml' | 'oz';
}

export default function QuickAddButtons({ onAddWater, units }: QuickAddButtonsProps) {
  const quickAmounts = units === 'ml' ? [250, 500, 750] : [8, 16, 24];

  return (
    <View style={styles.container}>
      <Text style={[commonStyles.subtitle, styles.title]}>Quick Add</Text>
      <View style={styles.buttonsRow}>
        {quickAmounts.map((amount) => (
          <TouchableOpacity
            key={amount}
            style={buttonStyles.quickAdd}
            onPress={() => onAddWater(amount)}
          >
            <Text style={styles.buttonText}>{amount}</Text>
            <Text style={styles.unitsText}>{units}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 20,
  },
  title: {
    textAlign: 'center',
    marginBottom: 16,
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.backgroundAlt,
  },
  unitsText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.backgroundAlt,
    marginTop: 2,
  },
});
