import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import theme from './Theme';

export default function UIButton({ children, style, onPress, disabled }) {
  return (
    <TouchableOpacity style={[styles.btn, style, disabled && { opacity: 0.5 }]} onPress={onPress} disabled={disabled} activeOpacity={0.85}>
      <Text style={styles.text}>{children}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: { backgroundColor: theme.colors.primary, paddingVertical: 12, paddingHorizontal: 18, borderRadius: 10, alignItems: 'center' },
  text: { color: '#fff', fontWeight: '800' },
});
