import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme';

interface AdLoadingProps {
  height?: number;
}

/**
 * Subtle theme-aware placeholder shown while an ad unit is loading
 * to prevent layout jumps in reserved ad containers.
 */
export const AdLoading: React.FC<AdLoadingProps> = ({ height = 56 }) => {
  const { colors, typography } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          height,
          backgroundColor: colors.surfaceVariant,
          borderColor: colors.borderSubtle,
        },
      ]}
    >
      <Text style={[typography.caption, { color: colors.textMuted, fontSize: 10 }]}>
        Sponsored
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});

