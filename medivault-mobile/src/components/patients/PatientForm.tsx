import { usePreventRemove, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DateField } from '@/components/ui/DateField';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import type { NewPatientInput, Patient } from '@/data/types';
import { BLOOD_GROUP_OPTIONS, GENDER_OPTIONS, parseDateOnly } from '@/lib/format';
import {
  validateFullName,
  validateNotes,
  validateOptionalDateField,
  type DateFieldValue,
} from '@/lib/validation';
import { Space } from '@/theme';

export type PatientFormProps = {
  initial?: Patient;
  submitLabel: string;
  onSubmit: (input: NewPatientInput) => Promise<void>;
  onCancel: () => void;
};

function toInitialDate(value?: string): DateFieldValue {
  if (!value) return { day: '', month: '', year: '' };
  const parts = parseDateOnly(value);
  if (!parts) return { day: '', month: '', year: '' };
  return {
    day: String(parts.day),
    month: String(parts.month),
    year: String(parts.year),
  };
}

export function PatientForm({ initial, submitLabel, onSubmit, onCancel }: PatientFormProps) {
  const router = useRouter();
  const nameRef = useRef<TextInputInstance>(null);
  const initialDate = toInitialDate(initial?.dateOfBirth);

  const [fullName, setFullName] = useState(initial?.fullName ?? '');
  const [relationship, setRelationship] = useState(initial?.relationship ?? '');
  const [dateOfBirth, setDateOfBirth] = useState<DateFieldValue>(initialDate);
  const [gender, setGender] = useState(initial?.gender ?? '');
  const [bloodGroup, setBloodGroup] = useState(initial?.bloodGroup ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');

  const [nameError, setNameError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const [notesError, setNotesError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [discardOpen, setDiscardOpen] = useState(false);
  const pendingLeaveRef = useRef<(() => void) | null>(null);
  const allowLeaveRef = useRef(false);

  const isDirty =
    fullName !== (initial?.fullName ?? '') ||
    relationship !== (initial?.relationship ?? '') ||
    dateOfBirth.day !== initialDate.day ||
    dateOfBirth.month !== initialDate.month ||
    dateOfBirth.year !== initialDate.year ||
    gender !== (initial?.gender ?? '') ||
    bloodGroup !== (initial?.bloodGroup ?? '') ||
    notes !== (initial?.notes ?? '');

  usePreventRemove(isDirty && !allowLeaveRef.current, () => {
    pendingLeaveRef.current = () => {
      allowLeaveRef.current = true;
      router.back();
    };
    setDiscardOpen(true);
  });

  const handleCancel = () => {
    if (isDirty) {
      pendingLeaveRef.current = () => {
        allowLeaveRef.current = true;
        onCancel();
      };
      setDiscardOpen(true);
      return;
    }
    onCancel();
  };

  const handleSave = async () => {
    const eName = validateFullName(fullName, 100);
    const dobRes = validateOptionalDateField(dateOfBirth);
    const eNotes = validateNotes(notes, 1000);

    setNameError(eName);
    setDateError(dobRes.error);
    setNotesError(eNotes);

    if (eName) {
      nameRef.current?.focus();
      return;
    }
    if (dobRes.error || eNotes) return;

    setSaving(true);
    try {
      allowLeaveRef.current = true;
      await onSubmit({
        fullName: fullName.trim(),
        relationship: relationship.trim() || undefined,
        dateOfBirth: dobRes.date,
        gender: gender || undefined,
        bloodGroup: bloodGroup || undefined,
        notes: notes.trim() || undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.form}>
      <TextField
        ref={nameRef}
        label="Full name"
        value={fullName}
        onChangeText={(t) => {
          setFullName(t);
          if (nameError) setNameError(validateFullName(t, 100));
        }}
        onBlur={() => setNameError(validateFullName(fullName, 100))}
        error={nameError}
        maxLength={100}
        editable={!saving}
      />

      <TextField
        label="Relationship (optional)"
        value={relationship}
        onChangeText={setRelationship}
        placeholder="For example, Mother, Son, Self"
        editable={!saving}
      />

      <DateField
        label="Date of birth (optional)"
        value={dateOfBirth}
        onChange={(next) => {
          setDateOfBirth(next);
          if (dateError) setDateError(null);
        }}
        error={dateError}
      />

      <SelectField
        label="Gender (optional)"
        options={GENDER_OPTIONS}
        value={gender}
        onChange={setGender}
        placeholder="Not recorded"
        disabled={saving}
      />

      <SelectField
        label="Blood group (optional)"
        options={BLOOD_GROUP_OPTIONS}
        value={bloodGroup}
        onChange={setBloodGroup}
        placeholder="Not recorded"
        disabled={saving}
      />

      <TextField
        label="Notes (optional)"
        value={notes}
        onChangeText={(t) => {
          setNotes(t);
          if (notesError) setNotesError(validateNotes(t, 1000));
        }}
        error={notesError}
        multiline
        maxLength={1000}
        showCharCount
        editable={!saving}
      />

      <View style={styles.actions}>
        <Button
          label={submitLabel}
          variant="primary"
          busy={saving}
          busyLabel="Saving"
          onPress={handleSave}
        />
        <Button label="Cancel" variant="secondary" disabled={saving} onPress={handleCancel} />
      </View>

      <ConfirmDialog
        visible={discardOpen}
        title="Discard changes?"
        body="Your unsaved changes will be lost."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        destructive
        onCancel={() => setDiscardOpen(false)}
        onConfirm={() => {
          setDiscardOpen(false);
          pendingLeaveRef.current?.();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Space.lg,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space.sm,
    paddingTop: Space.sm,
  },
});
