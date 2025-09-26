
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import { colors, commonStyles, buttonStyles } from '../styles/commonStyles';

interface CustomAmountModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (amount: number) => void;
  units: 'ml' | 'oz';
}

export default function CustomAmountModal({
  visible,
  onClose,
  onAdd,
  units,
}: CustomAmountModalProps) {
  const [amount, setAmount] = useState('');

  const handleAdd = () => {
    const numAmount = parseFloat(amount);
    if (numAmount > 0) {
      onAdd(numAmount);
      setAmount('');
      onClose();
    }
  };

  const handleClose = () => {
    setAmount('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <TouchableWithoutFeedback onPress={handleClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modal}>
              <Text style={styles.title}>Add Custom Amount</Text>
              
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  value={amount}
                  onChangeText={setAmount}
                  placeholder={`Enter amount in ${units}`}
                  keyboardType="numeric"
                  autoFocus
                />
              </View>

              <View style={styles.buttons}>
                <TouchableOpacity
                  style={[buttonStyles.secondary, styles.button]}
                  onPress={handleClose}
                >
                  <Text style={commonStyles.buttonTextSecondary}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[buttonStyles.primary, styles.button]}
                  onPress={handleAdd}
                >
                  <Text style={commonStyles.buttonText}>Add</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: colors.backgroundAlt,
    borderRadius: 16,
    padding: 24,
    width: '80%',
    maxWidth: 300,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 24,
  },
  input: {
    ...commonStyles.input,
    textAlign: 'center',
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    marginHorizontal: 8,
  },
});
