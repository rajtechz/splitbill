import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Linking,
  Share,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { useTheme } from '../../theme';
import { Settlement } from '../../types';
import { formatMoney } from '../../utils/money';
import { apiClient } from '../../services/api/client';
import { triggerGlobalAlert } from '../../context/AlertContext';
import { Icon } from '../common/Icon';

export interface SettlementProofModalProps {
  visible: boolean;
  settlement: Settlement | null;
  onClose: () => void;
}

export const resolveProofUrl = (settlement: Settlement | null): string | null => {
  if (!settlement) return null;
  const rawUri = settlement.receiptUri?.trim();

  if (rawUri) {
    if (
      rawUri.startsWith('http://') ||
      rawUri.startsWith('https://') ||
      rawUri.startsWith('data:') ||
      rawUri.startsWith('file://') ||
      rawUri.startsWith('content://')
    ) {
      return rawUri;
    }
    if (rawUri.startsWith('/')) {
      const apiBase = apiClient.defaults.baseURL || 'http://localhost:3000/api/v1';
      const serverRoot = apiBase.replace(/\/api\/v1\/?$/, '');
      return `${serverRoot}${rawUri}`;
    }
    return rawUri;
  }

  if (settlement.receiptBase64) {
    const clean = settlement.receiptBase64.trim();
    if (clean.startsWith('data:')) return clean;
    const mime = settlement.receiptMimeType || 'image/jpeg';
    return `data:${mime};base64,${clean}`;
  }

  return null;
};

export const isPdfOrDocument = (settlement: Settlement | null, url: string | null): boolean => {
  if (!settlement) return false;
  const mime = (settlement.receiptMimeType || '').toLowerCase();
  const name = (settlement.receiptFileName || url || '').toLowerCase();
  if (mime.includes('pdf') || mime.includes('document') || mime.includes('msword')) return true;
  if (name.endsWith('.pdf') || name.endsWith('.doc') || name.endsWith('.docx')) return true;
  if (mime.startsWith('image/')) return false;
  if (/\.(png|jpg|jpeg|webp|gif|heic)(\?|$)/i.test(name)) return false;
  return mime.length > 0 && !mime.startsWith('image/');
};

export const SettlementProofModal: React.FC<SettlementProofModalProps> = ({
  visible,
  settlement,
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const { colors, typography, borderRadius, isDark } = useTheme();

  const [imgLoading, setImgLoading] = useState(true);
  const [imgError, setImgError] = useState(false);

  if (!settlement) return null;

  const proofUrl = resolveProofUrl(settlement);
  const isDoc = isPdfOrDocument(settlement, proofUrl);

  let formattedDate = '';
  try {
    formattedDate = format(new Date(settlement.date || settlement.createdAt), 'MMM d, yyyy • h:mm a');
  } catch {
    formattedDate = settlement.date;
  }

  const handleOpenExternal = async () => {
    if (!proofUrl) return;
    try {
      const canOpen = await Linking.canOpenURL(proofUrl);
      if (canOpen) {
        await Linking.openURL(proofUrl);
      } else {
        await Linking.openURL(proofUrl);
      }
    } catch {
      triggerGlobalAlert({
        title: 'Cannot Open File',
        message: 'Unable to open this receipt directly on your device. Try sharing it instead.',
        variant: 'warning',
        confirmText: 'OK',
      });
    }
  };

  const handleShareProof = async () => {
    try {
      await Share.share({
        title: settlement.receiptFileName || 'Payment Proof',
        message: `SplitMate Payment Proof: ${settlement.payerName} paid ${settlement.receiverName} ${formatMoney(settlement.amount, settlement.currency)} on ${formattedDate}.${proofUrl && !proofUrl.startsWith('data:') ? `\nReceipt: ${proofUrl}` : ''}`,
        url: proofUrl && !proofUrl.startsWith('data:') ? proofUrl : undefined,
      });
    } catch {}
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <View
          style={[
            styles.sheet,
            {
              width: Math.min(windowWidth, 520),
              backgroundColor: colors.surface,
              borderTopLeftRadius: borderRadius.xxl,
              borderTopRightRadius: borderRadius.xxl,
              paddingBottom: Math.max(insets.bottom, 20),
              borderColor: isDark ? 'rgba(255,255,255,0.08)' : colors.border,
            },
          ]}
        >
          {/* Grab Handle */}
          <View style={styles.handleWrap}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
          </View>

          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.borderSubtle }]}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.caption, { color: colors.primary, fontWeight: '700' }]}>
                SETTLEMENT PROOF & RECEIPT
              </Text>
              <Text style={[typography.h3, { color: colors.textPrimary, marginTop: 2 }]} numberOfLines={1}>
                {settlement.payerName} → {settlement.receiverName}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.surfaceVariant }]}
            >
              <Icon name="close" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}
          >
            {/* Summary Strip */}
            <View
              style={[
                styles.summaryBox,
                {
                  backgroundColor: colors.surfaceVariant,
                  borderColor: colors.borderSubtle,
                  borderRadius: borderRadius.lg,
                },
              ]}
            >
              <View style={styles.summaryTop}>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    {formattedDate} • {settlement.paymentMethod}
                    {settlement.groupName ? ` • ${settlement.groupName}` : ''}
                  </Text>
                  {settlement.transactionReference ? (
                    <Text style={[typography.caption, { color: colors.textMuted, marginTop: 2 }]}>
                      UTR / Ref: {settlement.transactionReference}
                    </Text>
                  ) : null}
                </View>
                <Text style={[typography.h3, { color: colors.success, fontWeight: '800' }]}>
                  {formatMoney(settlement.amount, settlement.currency)}
                </Text>
              </View>
              {settlement.notes ? (
                <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 8 }]}>
                  Note: {settlement.notes}
                </Text>
              ) : null}
            </View>

            {/* Proof Preview */}
            {!proofUrl ? (
              <View
                style={[
                  styles.emptyProof,
                  { backgroundColor: colors.surfaceVariant, borderRadius: borderRadius.lg },
                ]}
              >
                <Icon name="receipt" size={32} color={colors.textMuted} />
                <Text style={[typography.bodyMedium, { color: colors.textSecondary, marginTop: 10 }]}>
                  No proof file attached to this settlement.
                </Text>
              </View>
            ) : isDoc ? (
              <View
                style={[
                  styles.docCard,
                  {
                    backgroundColor: isDark ? 'rgba(43, 176, 124, 0.1)' : '#EBF8F2',
                    borderColor: colors.primary,
                    borderRadius: borderRadius.xl,
                  },
                ]}
              >
                <View style={[styles.docIconWrap, { backgroundColor: colors.primaryLight }]}>
                  <Icon name="receipt" size={30} color={colors.primary} />
                </View>
                <Text
                  style={[typography.titleMedium, { color: colors.textPrimary, marginTop: 12, textAlign: 'center' }]}
                >
                  {settlement.receiptFileName || 'Payment_Receipt.pdf'}
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4 }]}>
                  {settlement.receiptMimeType || 'PDF / Document Receipt'}
                </Text>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleOpenExternal}
                  style={[
                    styles.primaryBtn,
                    { backgroundColor: colors.primary, borderRadius: borderRadius.md, marginTop: 16, width: '100%' },
                  ]}
                >
                  <Icon name="external-link" size={17} color="#FFFFFF" />
                  <Text style={[typography.buttonMedium, { color: '#FFFFFF', marginLeft: 8, fontWeight: '700' }]}>
                    Open PDF / Document
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View
                style={[
                  styles.imageFrame,
                  {
                    backgroundColor: isDark ? '#0B1612' : '#F3F6F4',
                    borderColor: colors.borderSubtle,
                    borderRadius: borderRadius.xl,
                  },
                ]}
              >
                {imgLoading && !imgError && (
                  <View style={styles.loaderOverlay}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 8 }]}>
                      Loading screenshot...
                    </Text>
                  </View>
                )}

                {imgError ? (
                  <View style={styles.loaderOverlay}>
                    <Icon name="alert" size={28} color={colors.warning} />
                    <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 8, textAlign: 'center' }]}>
                      Could not preview image inline. Tap "Open in Browser" below.
                    </Text>
                  </View>
                ) : (
                  <Image
                    source={{ uri: proofUrl }}
                    resizeMode="contain"
                    onLoadStart={() => {
                      setImgLoading(true);
                      setImgError(false);
                    }}
                    onLoadEnd={() => setImgLoading(false)}
                    onError={() => {
                      setImgLoading(false);
                      setImgError(true);
                    }}
                    style={styles.previewImage}
                  />
                )}
              </View>
            )}

            {/* Action Buttons */}
            {proofUrl ? (
              <View style={styles.actionRow}>
                {!isDoc && (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleOpenExternal}
                    style={[
                      styles.secondaryBtn,
                      {
                        backgroundColor: colors.surfaceVariant,
                        borderColor: colors.border,
                        borderRadius: borderRadius.md,
                        flex: 1,
                      },
                    ]}
                  >
                    <Icon name="external-link" size={16} color={colors.textPrimary} />
                    <Text style={[typography.buttonMedium, { color: colors.textPrimary, marginLeft: 6 }]}>
                      Open Full
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleShareProof}
                  style={[
                    styles.secondaryBtn,
                    {
                      backgroundColor: colors.surfaceVariant,
                      borderColor: colors.border,
                      borderRadius: borderRadius.md,
                      flex: 1,
                    },
                  ]}
                >
                  <Icon name="share" size={16} color={colors.textPrimary} />
                  <Text style={[typography.buttonMedium, { color: colors.textPrimary, marginLeft: 6 }]}>
                    Share Proof
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    maxHeight: '90%',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    overflow: 'hidden',
  },
  handleWrap: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  scrollBody: {
    padding: 20,
    paddingBottom: 16,
  },
  summaryBox: {
    padding: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  imageFrame: {
    width: '100%',
    height: 320,
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  loaderOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  docCard: {
    padding: 22,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  docIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyProof: {
    padding: 28,
    alignItems: 'center',
  },
  primaryBtn: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  secondaryBtn: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    paddingHorizontal: 12,
  },
});
