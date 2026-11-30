import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../theme';
import { useAlert } from '../../context/AlertContext';
import { Icon } from '../common/Icon';
import { proofPickerService, PickedProofFile } from '../../services/native/proofPickerService';

interface ProofAttachmentPickerProps {
  value: PickedProofFile | null;
  onChange: (file: PickedProofFile | null) => void;
  compact?: boolean;
  highlightError?: boolean;
}

const formatBytes = (bytes?: number) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const ProofAttachmentPicker: React.FC<ProofAttachmentPickerProps> = ({
  value,
  onChange,
  compact = false,
  highlightError = false,
}) => {
  const { colors, typography, borderRadius } = useTheme();
  const { showAlert } = useAlert();
  const [picking, setPicking] = useState(false);

  const handlePick = async (type: 'gallery' | 'camera' | 'document') => {
    setPicking(true);
    try {
      const picked =
        type === 'gallery'
          ? await proofPickerService.pickFromGallery()
          : type === 'camera'
          ? await proofPickerService.pickFromCamera()
          : await proofPickerService.pickDocument();

      if (picked) {
        onChange(picked);
      }
    } catch (err: any) {
      showAlert({
        title: 'Could Not Attach Proof',
        message: err?.message || 'Unable to read the selected file. Please try another screenshot, photo, or document.',
        variant: 'danger',
        confirmText: 'OK',
      });
    } finally {
      setPicking(false);
    }
  };

  return (
    <View style={{ marginTop: compact ? 8 : 16 }}>
      <View style={styles.headerRow}>
        <Text style={[typography.caption, { color: colors.textSecondary, fontWeight: '700' }]}>
          PAYMENT PROOF / RECEIPT *
        </Text>
        <View
          style={[
            styles.requiredBadge,
            { backgroundColor: value ? colors.successLight : colors.dangerLight },
          ]}
        >
          <Text
            style={{
              fontSize: 10,
              fontWeight: '700',
              color: value ? colors.success : colors.danger,
            }}
          >
            {value ? 'ATTACHED' : 'MANDATORY'}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.surface,
            borderColor: highlightError && !value
              ? colors.danger
              : value
              ? colors.success
              : colors.border,
            borderRadius: borderRadius.md,
          },
        ]}
      >
        {value ? (
          <View style={styles.previewRow}>
            {value.isImage ? (
              <Image
                source={{ uri: value.base64 || value.uri }}
                style={[styles.thumbnail, { borderRadius: borderRadius.sm }]}
              />
            ) : (
              <View
                style={[
                  styles.docBadge,
                  { backgroundColor: colors.primaryLight, borderRadius: borderRadius.sm },
                ]}
              >
                <Icon name="receipt" size={24} color={colors.primary} />
              </View>
            )}

            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text
                numberOfLines={1}
                style={[typography.bodyMedium, { color: colors.textPrimary, fontWeight: '700' }]}
              >
                {value.fileName}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
                {value.mimeType}
                {value.size ? ` • ${formatBytes(value.size)}` : ''}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => onChange(null)}
              style={[styles.removeBtn, { backgroundColor: colors.dangerLight }]}
            >
              <Icon name="trash" size={16} color={colors.danger} />
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={[typography.caption, { color: colors.textSecondary, marginBottom: 10 }]}>
              Attach payment screenshot, photo, PDF, or any receipt document (required for online & cash).
            </Text>

            {picking ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 8 }]}>
                  Loading file...
                </Text>
              </View>
            ) : (
              <View style={styles.btnRow}>
                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() => handlePick('gallery')}
                  style={[
                    styles.pickBtn,
                    { backgroundColor: colors.surfaceVariant, borderColor: colors.border, borderRadius: borderRadius.sm },
                  ]}
                >
                  <Icon name="image" size={16} color={colors.primary} />
                  <Text style={[typography.caption, { color: colors.textPrimary, fontWeight: '700', marginTop: 4 }]}>
                    Screenshot
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() => handlePick('camera')}
                  style={[
                    styles.pickBtn,
                    { backgroundColor: colors.surfaceVariant, borderColor: colors.border, borderRadius: borderRadius.sm },
                  ]}
                >
                  <Icon name="camera" size={16} color={colors.primary} />
                  <Text style={[typography.caption, { color: colors.textPrimary, fontWeight: '700', marginTop: 4 }]}>
                    Camera
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() => handlePick('document')}
                  style={[
                    styles.pickBtn,
                    { backgroundColor: colors.surfaceVariant, borderColor: colors.border, borderRadius: borderRadius.sm },
                  ]}
                >
                  <Icon name="receipt" size={16} color={colors.primary} />
                  <Text style={[typography.caption, { color: colors.textPrimary, fontWeight: '700', marginTop: 4 }]}>
                    PDF / Doc
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  requiredBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  container: {
    borderWidth: 1,
    padding: 12,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pickBtn: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumbnail: {
    width: 48,
    height: 48,
    resizeMode: 'cover',
  },
  docBadge: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
});

