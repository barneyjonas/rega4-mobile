import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fontSize } from '../theme';

type Props = {
  initials: string;
  size?: number;
  isOnline?: boolean;
};

export function Avatar({ initials, size = 48, isOnline = false }: Props) {
  return (
    <View style={{ width: size, height: size }}>
      <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
        <Text style={[styles.text, { fontSize: size * 0.35 }]}>{initials}</Text>
      </View>
      {isOnline && (
        <View
          style={[
            styles.onlineDot,
            { width: size * 0.27, height: size * 0.27, borderRadius: size * 0.135, bottom: 0, right: 0 },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    backgroundColor: '#2a3a6e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: colors.textPrimary,
    fontWeight: '700',
  },
  onlineDot: {
    position: 'absolute',
    backgroundColor: colors.onlineGreen,
    borderWidth: 2,
    borderColor: colors.background,
  },
});
