import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import theme from './Theme';

export default function HeaderBar({ title }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: theme.colors.background },
  title: { fontSize: 20, fontWeight: '800', color: theme.colors.text },
});
