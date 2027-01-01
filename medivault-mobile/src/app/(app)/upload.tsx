import { useLocalSearchParams, usePreventRemove, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type TextInputInstance } from 'react-native';

import { UploadProgress } from '@/components/records/UploadProgress';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DateField } from '@/components/ui/DateField';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { SelectField } from '@/components/ui/SelectField';
import { StateBlock } from '@/components/ui/StateBlock';
import { TextField } from '@/components/ui/TextField';
import { SAMPLE_DOCUMENTS, UPLOAD_CONFIG, type SampleDocumentOption } from '@/config/upload';
import { useData } from '@/data/DataProvider';
import type { RecordCategory } from '@/data/types';
import {
  formatFileSize,
  mimeTypeToIcon,
  mimeTypeToShortLabel,
  RECORD_CATEGORY_OPTIONS,
  suggestTitleFromFileName,
} from '@/lib/format';
import { ROUTES } from '@/lib/routes';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import {
  validateRecordTitle,
  validateRequiredDateField,
  validateSampleDocument,
  validateNotes,
  type DateFieldValue,
} from '@/lib/validation';
import { BorderWidth, Layout, Radius, Space, useAppTheme } from '@/theme';

type UploadPhase = 'form' | 'uploading' | 'success' | 'failed';

export default function UploadScreen() {
  useDocumentTitle('Upload record, MediVault');
  const router = useRouter();
  const { colors } = useAppTheme();
  const { activePatients, addRecord } = useData();
  const params = useLocalSearchParams<{ patient?: string }>();

  const titleRef = useRef<TextInputInstance>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const initialPatientId =
    params.patient && activePatients.some((p) => p.id === params.patient)
      ? params.patient
      : (activePatients[0]?.id ?? '');

  const [phase, setPhase] = useState<UploadPhase>('form');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [doc, setDoc] = useState<SampleDocumentOption | null>(null);
  const [patientId, setPatientId] = useState(initialPatientId);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<RecordCategory | ''>('');
  const [dateValue, setDateValue] = useState<DateFieldValue>({ day: '', month: '', year: '' });
  const [description, setDescription] = useState('');

  const [docError, setDocError] = useState<string | null>(null);
  const [patientError, setPatientError] = useState<string | null>(null);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const [descriptionError, setDescriptionError] = useState<string | null>(null);

  const [progress, setProgress] = useState(0);
  const [createdRecordId, setCreatedRecordId] = useState<string | null>(null);
  const [createdPatientName, setCreatedPatientName] = useState<string>('');
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const pendingActionRef = useRef<(() => void) | null>(null);
  const allowLeaveRef = useRef(false);

  const isDirty =
    phase === 'form' &&
    Boolean(doc || title.trim() || category || dateValue.day || dateValue.month || dateValue.year || description.trim());

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, []);

  usePreventRemove(isDirty && !allowLeaveRef.current, ({ data }) => {
    pendingActionRef.current = () => {
      allowLeaveRef.current = true;
      router.back();
      void data;
    };
    setDiscardDialogOpen(true);
  });

  const handleClose = () => {
    clearTimer();
    if (isDirty) {
      pendingActionRef.current = () => {
        allowLeaveRef.current = true;
        router.back();
      };
      setDiscardDialogOpen(true);
      return;
    }
    router.back();
  };

  const handleChooseDocument = (option: SampleDocumentOption) => {
    setDoc(option);
    setPickerOpen(false);
    setDocError(validateSampleDocument(option));
    if (!title.trim()) {
      setTitle(suggestTitleFromFileName(option.fileName));
      setTitleError(null);
    }
  };

  const runSimulatedUpload = () => {
    if (!doc) return;
    const validDate = validateRequiredDateField(dateValue);
    if (validDate.error || !category) return;

    setPhase('uploading');
    setProgress(0);
    clearTimer();

    const start = Date.now();
    const duration = UPLOAD_CONFIG.simulatedDurationMs;

    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setProgress(pct);

      if (doc.simulateFailure && pct >= 60) {
        clearTimer();
        setPhase('failed');
        return;
      }

      if (elapsed >= duration) {
        clearTimer();
        const patient = activePatients.find((p) => p.id === patientId);
        addRecord({
          patientId,
          title: title.trim(),
          category,
          recordDate: validDate.date,
          description: description.trim() || undefined,
          fileName: doc.fileName,
          mimeType: doc.mimeType,
          fileSizeBytes: doc.fileSizeBytes,
        })
          .then((created) => {
            setCreatedRecordId(created.id);
            setCreatedPatientName(patient?.fullName ?? 'the patient');
            allowLeaveRef.current = true;
            setPhase('success');
          })
          .catch(() => {
            setPhase('failed');
          });
      }
    }, 100);
  };

  const handleSubmit = () => {
    const eDoc = validateSampleDocument(doc);
    const ePatient = patientId ? null : 'Choose a patient profile.';
    const eTitle = validateRecordTitle(title);
    const eCat = category ? null : 'Choose a category.';
    const dateRes = validateRequiredDateField(dateValue);
    const eDesc = validateNotes(description, 1000);

    setDocError(eDoc);
    setPatientError(ePatient);
    setTitleError(eTitle);
    setCategoryError(eCat);
    setDateError(dateRes.error);
    setDescriptionError(eDesc);

    if (eDoc || ePatient || eCat || dateRes.error || eDesc) return;
    if (eTitle) {
      titleRef.current?.focus();
      return;
    }

    runSimulatedUpload();
  };

  const handleCancelUpload = () => {
    clearTimer();
    setProgress(0);
    setPhase('form');
  };

  const handleReset = () => {
    clearTimer();
    allowLeaveRef.current = false;
    setDoc(null);
    setTitle('');
    setCategory('');
    setDateValue({ day: '', month: '', year: '' });
    setDescription('');
    setDocError(null);
    setPatientError(null);
    setTitleError(null);
    setCategoryError(null);
    setDateError(null);
    setDescriptionError(null);
    setCreatedRecordId(null);
    setProgress(0);
    setPhase('form');
  };

  const header = (
    <View style={[styles.header, { borderBottomColor: colors.line }]}>
      <AppText variant="title1" headingLevel={1}>
        Upload record
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close upload"
        onPress={handleClose}
        style={styles.closeBtn}>
        <Icon name="x" size={24} color="ink" />
      </Pressable>
    </View>
  );

  if (activePatients.length === 0) {
    return (
      <Screen maxWidth={Layout.maxWidth.form} withBottomNavPadding={false}>
        {header}
        <StateBlock
          variant="empty"
          title="Add a patient before uploading"
          message="Each medical record belongs to an active patient profile."
          actionLabel="Add patient"
          onAction={() => router.replace('/patients/new')}
        />
      </Screen>
    );
  }

  if (phase === 'success') {
    return (
      <Screen maxWidth={Layout.maxWidth.form} withBottomNavPadding={false}>
        {header}
        <View
          style={[
            styles.statusPanel,
            { backgroundColor: colors.surface, borderColor: colors.line },
          ]}>
          <AppText variant="title2" headingLevel={2}>
            {`Record added to ${createdPatientName}’s file`}
          </AppText>
          <AppText variant="body" color="muted">
            This sample record is stored in memory only and resets when the page reloads.
          </AppText>
          <View style={styles.rowActions}>
            {createdRecordId ? (
              <Button
                label="View record"
                variant="primary"
                onPress={() => router.replace(ROUTES.record(createdRecordId))}
              />
            ) : null}
            <Button label="Add another" variant="secondary" onPress={handleReset} />
          </View>
        </View>
      </Screen>
    );
  }

  const isLocked = phase === 'uploading';
  const patientOptions = activePatients.map((p) => ({ value: p.id, label: p.fullName }));

  return (
    <Screen maxWidth={Layout.maxWidth.form} withBottomNavPadding={false}>
      {header}

      {phase === 'failed' ? (
        <View
          accessibilityLiveRegion="polite"
          style={[
            styles.errorBanner,
            { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
          ]}>
          <Icon name="warning-circle" size={20} color="danger" />
          <View style={styles.errorBannerContent}>
            <AppText variant="bodyStrong" color="danger">
              The upload did not finish. Your details are still here.
            </AppText>
            <Button label="Try again" variant="secondary" onPress={runSimulatedUpload} />
          </View>
        </View>
      ) : null}

      {phase === 'uploading' ? (
        <UploadProgress percent={progress} onCancel={handleCancelUpload} />
      ) : null}

      <View style={styles.form}>
        <View style={styles.docField}>
          <AppText variant="label">Document</AppText>
          <AppText variant="small" color="muted">
            {`Simulated picker. Provisional limits: ${UPLOAD_CONFIG.allowedExtensionsLabel}, under ${UPLOAD_CONFIG.maxFileSizeLabel}.`}
          </AppText>

          {doc ? (
            <View
              style={[
                styles.selectedDoc,
                {
                  backgroundColor: colors.surface,
                  borderColor: docError ? colors.danger : colors.controlLine,
                  borderWidth: docError ? BorderWidth.strong : BorderWidth.hairline,
                },
              ]}>
              <Icon name={mimeTypeToIcon(doc.mimeType)} size={24} color="muted" />
              <View style={styles.selectedDocMeta}>
                <AppText variant="bodyStrong">{doc.fileName}</AppText>
                <AppText variant="small" color="muted" tabularNums>
                  {`${mimeTypeToShortLabel(doc.mimeType)}, ${formatFileSize(doc.fileSizeBytes)}`}
                </AppText>
              </View>
              <Button
                label="Change"
                variant="secondary"
                disabled={isLocked}
                onPress={() => setPickerOpen((prev) => !prev)}
              />
            </View>
          ) : (
            <Button
              label="Choose sample document"
              icon="upload-simple"
              variant="secondary"
              disabled={isLocked}
              onPress={() => setPickerOpen((prev) => !prev)}
            />
          )}

          {pickerOpen && !isLocked ? (
            <View
              style={[
                styles.pickerList,
                { backgroundColor: colors.surface, borderColor: colors.controlLine },
              ]}>
              {SAMPLE_DOCUMENTS.map((option, idx) => (
                <Pressable
                  key={option.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${option.fileName}, ${mimeTypeToShortLabel(option.mimeType)}, ${formatFileSize(option.fileSizeBytes)}`}
                  onPress={() => handleChooseDocument(option)}
                  style={(state) => {
                    const hovered = (state as { hovered?: boolean }).hovered ?? false;
                    return [
                      styles.pickerRow,
                      {
                        backgroundColor: hovered || state.pressed ? colors.primarySoft : colors.surface,
                        borderBottomColor: colors.line,
                        borderBottomWidth: idx === SAMPLE_DOCUMENTS.length - 1 ? 0 : BorderWidth.hairline,
                      },
                    ];
                  }}>
                  <Icon name={mimeTypeToIcon(option.mimeType)} size={20} color="muted" />
                  <View style={styles.selectedDocMeta}>
                    <AppText variant="bodyStrong">{option.fileName}</AppText>
                    <AppText variant="small" color="muted" tabularNums>
                      {`${mimeTypeToShortLabel(option.mimeType)}, ${formatFileSize(option.fileSizeBytes)}${option.note ? `, ${option.note}` : ''}`}
                    </AppText>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : null}

          {docError ? (
            <View accessibilityLiveRegion="polite" style={styles.errorRow}>
              <Icon name="warning-circle" size={20} color="danger" />
              <AppText variant="small" color="danger" style={styles.errorText}>
                {docError}
              </AppText>
            </View>
          ) : null}
        </View>

        <SelectField
          label="Patient"
          options={patientOptions}
          value={patientId}
          onChange={(val) => {
            setPatientId(val);
            setPatientError(null);
          }}
          disabled={isLocked}
          error={patientError}
        />

        <TextField
          ref={titleRef}
          label="Title"
          value={title}
          onChangeText={(t) => {
            setTitle(t);
            if (titleError) setTitleError(validateRecordTitle(t));
          }}
          onBlur={() => setTitleError(validateRecordTitle(title))}
          error={titleError}
          editable={!isLocked}
          maxLength={200}
        />

        <SelectField
          label="Category"
          options={RECORD_CATEGORY_OPTIONS}
          value={category}
          onChange={(val) => {
            setCategory(val as RecordCategory);
            setCategoryError(null);
          }}
          placeholder="Choose category"
          disabled={isLocked}
          error={categoryError}
        />

        <DateField
          label="Record date"
          value={dateValue}
          onChange={(next) => {
            setDateValue(next);
            if (dateError) setDateError(null);
          }}
          helperText="The date on the document."
          error={dateError}
        />

        <TextField
          label="Description (optional)"
          value={description}
          onChangeText={(t) => {
            setDescription(t);
            if (descriptionError) setDescriptionError(validateNotes(t, 1000));
          }}
          error={descriptionError}
          editable={!isLocked}
          multiline
          maxLength={1000}
          showCharCount
        />

        <View style={styles.submitRow}>
          <Button
            label="Upload record"
            variant="primary"
            busy={phase === 'uploading'}
            busyLabel="Uploading"
            onPress={handleSubmit}
          />
          <Button label="Cancel" variant="secondary" disabled={isLocked} onPress={handleClose} />
        </View>
      </View>

      <ConfirmDialog
        visible={discardDialogOpen}
        title="Discard changes?"
        body="Your unsaved record details will be cleared."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        destructive
        onCancel={() => setDiscardDialogOpen(false)}
        onConfirm={() => {
          setDiscardDialogOpen(false);
          pendingActionRef.current?.();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
    paddingBottom: Space.md,
    borderBottomWidth: BorderWidth.hairline,
  },
  closeBtn: {
    minWidth: Layout.minTouchTarget,
    minHeight: Layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    gap: Space.lg,
  },
  docField: {
    gap: Space.sm,
  },
  selectedDoc: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    padding: Space.md,
    borderRadius: Radius.control,
  },
  selectedDocMeta: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  pickerList: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.control,
    overflow: 'hidden',
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    padding: Space.md,
    minHeight: Layout.minTouchTarget,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
  },
  errorText: {
    flex: 1,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Space.sm,
    padding: Space.lg,
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
  },
  errorBannerContent: {
    flex: 1,
    gap: Space.md,
    alignItems: 'flex-start',
  },
  statusPanel: {
    borderWidth: BorderWidth.hairline,
    borderRadius: Radius.panel,
    padding: Space.xl,
    gap: Space.md,
  },
  rowActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space.sm,
    marginTop: Space.sm,
  },
  submitRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space.sm,
    paddingTop: Space.sm,
  },
});
