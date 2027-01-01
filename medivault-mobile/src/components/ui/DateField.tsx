import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import { MONTH_NAMES } from '@/lib/format';
import type { DateFieldValue } from '@/lib/validation';
import { Space } from '@/theme';

const MONTH_OPTIONS = MONTH_NAMES.map((name, index) => ({
  value: String(index + 1),
  label: name,
}));

export type DateFieldProps = {
  label: string;
  value: DateFieldValue;
  onChange: (next: DateFieldValue) => void;
  onBlur?: () => void;
  helperText?: string;
  error?: string | null;
};

export function DateField({ label, value, onChange, onBlur, helperText, error }: DateFieldProps) {
  return (
    <View style={styles.wrapper}>
      <AppText variant="label">{label}</AppText>
      <View style={styles.row}>
        <View style={styles.dayCol}>
          <TextField
            label="Day"
            value={value.day}
            onChangeText={(day) => onChange({ ...value, day: day.replace(/\D/g, '').slice(0, 2) })}
            onBlur={onBlur}
            keyboardType="number-pad"
            inputMode="numeric"
            maxLength={2}
            placeholder="DD"
            accessibilityLabel={`${label} day`}
          />
        </View>

        <View style={styles.monthCol}>
          <SelectField
            label="Month"
            options={MONTH_OPTIONS}
            value={value.month}
            onChange={(month) => onChange({ ...value, month })}
            placeholder="Month"
            accessibilityLabel={`${label} month`}
          />
        </View>

        <View style={styles.yearCol}>
          <TextField
            label="Year"
            value={value.year}
            onChangeText={(year) => onChange({ ...value, year: year.replace(/\D/g, '').slice(0, 4) })}
            onBlur={onBlur}
            keyboardType="number-pad"
            inputMode="numeric"
            maxLength={4}
            placeholder="YYYY"
            accessibilityLabel={`${label} year`}
          />
        </View>
      </View>

      {error ? (
        <View accessibilityLiveRegion="polite" style={styles.errorRow}>
          <Icon name="warning-circle" size={20} color="danger" />
          <AppText variant="small" color="danger" style={styles.feedbackText}>
            {error}
          </AppText>
        </View>
      ) : helperText ? (
        <AppText variant="small" color="muted">
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Space.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Space.sm,
    flexWrap: 'wrap',
  },
  dayCol: {
    width: 72,
  },
  monthCol: {
    flex: 1,
    minWidth: 140,
  },
  yearCol: {
    width: 96,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
  },
  feedbackText: {
    flex: 1,
  },
});
