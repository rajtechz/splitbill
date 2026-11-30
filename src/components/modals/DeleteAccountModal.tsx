import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  StyleSheet,
  useWindowDimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { Icon, IconName } from '../common/Icon';

export interface DeleteAccountModalProps {
  visible: boolean;
  userName?: string;
  userContact?: string;
  onConfirmDelete: () => Promise<void> | void;
  onCancel: () => void;
}

const DELETION_ITEMS: Array<{ icon: IconName; title: string; subtitle: string }> = [
  {
    icon: 'profile',
    title: 'Profile & Account',
    subtitle: 'Your login credentials, avatar, and preferences',
  },
  {
    icon: 'groups',
    title: 'Groups & Memberships',
    subtitle: 'Groups you created and your shared group memberships',
  },
  {
    icon: 'receipt',
    title: 'Expenses & Settlements',
    subtitle: 'All recorded splits, balances, and payment history',
  },
  {
    icon: 'users',
    title: 'Friends & Notifications',
    subtitle: 'Friend connections, activity feed, and alerts',
  },
];

const LEAVE_REASONS = [
  'Starting fresh',
  'No longer needed',
  'Using another app',
  'Privacy concerns',
  'Other',
];

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({
  visible,
  userName,
  userContact,
  onConfirmDelete,
  onCancel,
}) => {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const { colors, typography, spacing, borderRadius, isDark } = useTheme();

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [confirmText, setConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!visible) {
      setStep(1);
      setSelectedReason(null);
      setConfirmText('');
      setIsDeleting(false);
    }
  }, [visible]);

  const isConfirmed = confirmText.trim().toUpperCase() === 'DELETE';
  const isCompact = windowWidth < 370;
  const sheetMaxWidth = Math.min(windowWidth, 480);

  const handleClose = () => {
    if (isDeleting) return;
    onCancel();
  };

  const handleFinalDelete = async () => {
    if (!isConfirmed || isDeleting) return;
    setIsDeleting(true);
    try {
      await onConfirmDelete();
    } finally {
      setIsDeleting(false);
    }
  };

  const dangerBg = isDark ? 'rgba(239, 102, 102, 0.14)' : 'rgba(220, 85, 85, 0.1)';
  const dangerBorder = isDark ? 'rgba(239, 102, 102, 0.35)' : 'rgba(220, 85, 85, 0.28)';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        enabled={Platform.OS === 'ios'}
        style={styles.flex}
      >
        <TouchableWithoutFeedback onPress={handleClose}>
          <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
            <TouchableWithoutFeedback>
              <View
                style={[
                  styles.sheet,
                  {
                    width: sheetMaxWidth,
                    maxHeight: '88%',
                    backgroundColor: colors.surface,
                    borderTopLeftRadius: borderRadius.xxl,
                    borderTopRightRadius: borderRadius.xxl,
                    borderColor: isDark ? 'rgba(255,255,255,0.08)' : colors.border,
                    paddingBottom: Math.max(insets.bottom, spacing.lg),
                  },
                ]}
              >
                {/* Grab Handle */}
                <View style={styles.handleContainer}>
                  <View style={[styles.handle, { backgroundColor: colors.border }]} />
                </View>

                {/* Header Row */}
                <View style={[styles.headerRow, { borderBottomColor: colors.borderSubtle }]}>
                  <View style={styles.headerLeft}>
                    {step === 2 ? (
                      <TouchableOpacity
                        onPress={() => !isDeleting && setStep(1)}
                        style={[styles.iconBtn, { backgroundColor: colors.surfaceVariant }]}
                        disabled={isDeleting}
                      >
                        <Icon name="chevron-left" size={18} color={colors.textPrimary} />
                      </TouchableOpacity>
                    ) : (
                      <View
                        style={[
                          styles.iconBtn,
                          { backgroundColor: dangerBg, borderWidth: 1, borderColor: dangerBorder },
                        ]}
                      >
                        <Icon name="trash" size={16} color={colors.danger} />
                      </View>
                    )}
                    <View style={{ marginLeft: 10 }}>
                      <Text style={[typography.caption, { color: colors.danger, fontWeight: '700', letterSpacing: 0.6 }]}>
                        STEP {step} OF 2
                      </Text>
                      <Text style={[typography.h3, { color: colors.textPrimary }]}>
                        {step === 1 ? 'Delete Account' : 'Final Confirmation'}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={handleClose}
                    disabled={isDeleting}
                    style={[styles.iconBtn, { backgroundColor: colors.surfaceVariant }]}
                  >
                    <Icon name="close" size={18} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>

                {/* Step Progress Bar */}
                <View style={[styles.progressTrack, { backgroundColor: colors.surfaceVariant }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor: colors.danger,
                        width: step === 1 ? '50%' : '100%',
                      },
                    ]}
                  />
                </View>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={[
                    styles.scrollContent,
                    { paddingHorizontal: isCompact ? 16 : 20 },
                  ]}
                >
                  {step === 1 ? (
                    <>
                      {/* User Identity Pill */}
                      {(userName || userContact) && (
                        <View
                          style={[
                            styles.accountPill,
                            {
                              backgroundColor: colors.surfaceVariant,
                              borderColor: colors.borderSubtle,
                              borderRadius: borderRadius.md,
                            },
                          ]}
                        >
                          <Icon name="profile" size={16} color={colors.textSecondary} />
                          <View style={{ flex: 1, marginLeft: 10 }}>
                            <Text
                              numberOfLines={1}
                              style={[typography.titleMedium, { color: colors.textPrimary }]}
                            >
                              {userName || 'SplitMate Account'}
                            </Text>
                            {userContact ? (
                              <Text
                                numberOfLines={1}
                                style={[typography.caption, { color: colors.textSecondary }]}
                              >
                                {userContact}
                              </Text>
                            ) : null}
                          </View>
                        </View>
                      )}

                      <Text
                        style={[
                          typography.bodyMedium,
                          { color: colors.textSecondary, marginTop: 14, lineHeight: 20 },
                        ]}
                      >
                        Deleting your account wipes everything permanently so you can start completely fresh. Here is what will be erased:
                      </Text>

                      {/* Impact Checklist */}
                      <View
                        style={[
                          styles.impactCard,
                          {
                            backgroundColor: dangerBg,
                            borderColor: dangerBorder,
                            borderRadius: borderRadius.lg,
                          },
                        ]}
                      >
                        {DELETION_ITEMS.map((item, idx) => (
                          <View
                            key={item.title}
                            style={[
                              styles.impactRow,
                              idx < DELETION_ITEMS.length - 1 && {
                                borderBottomWidth: StyleSheet.hairlineWidth,
                                borderBottomColor: dangerBorder,
                                paddingBottom: 10,
                                marginBottom: 10,
                              },
                            ]}
                          >
                            <View
                              style={[
                                styles.impactIconBox,
                                { backgroundColor: isDark ? 'rgba(239,102,102,0.2)' : 'rgba(220,85,85,0.14)' },
                              ]}
                            >
                              <Icon name={item.icon} size={15} color={colors.danger} />
                            </View>
                            <View style={{ flex: 1, marginLeft: 10 }}>
                              <Text style={[typography.titleMedium, { color: colors.textPrimary }]}>
                                {item.title}
                              </Text>
                              <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
                                {item.subtitle}
                              </Text>
                            </View>
                          </View>
                        ))}
                      </View>

                      {/* Optional Reason Chips */}
                      <Text
                        style={[
                          typography.caption,
                          { color: colors.textSecondary, marginTop: 16, marginBottom: 8, fontWeight: '700', letterSpacing: 0.5 },
                        ]}
                      >
                        WHY ARE YOU LEAVING? (OPTIONAL)
                      </Text>
                      <View style={styles.chipGrid}>
                        {LEAVE_REASONS.map(reason => {
                          const active = selectedReason === reason;
                          return (
                            <TouchableOpacity
                              key={reason}
                              activeOpacity={0.75}
                              onPress={() => setSelectedReason(active ? null : reason)}
                              style={[
                                styles.reasonChip,
                                {
                                  backgroundColor: active ? dangerBg : colors.surfaceVariant,
                                  borderColor: active ? colors.danger : colors.borderSubtle,
                                  borderRadius: borderRadius.full,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  typography.caption,
                                  {
                                    color: active ? colors.danger : colors.textSecondary,
                                    fontWeight: active ? '700' : '500',
                                  },
                                ]}
                              >
                                {reason}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>

                      {/* Step 1 Actions */}
                      <View style={styles.actionsStack}>
                        <TouchableOpacity
                          activeOpacity={0.85}
                          onPress={() => setStep(2)}
                          style={[
                            styles.fullBtn,
                            {
                              backgroundColor: colors.danger,
                              borderRadius: borderRadius.md,
                            },
                          ]}
                        >
                          <Text style={[typography.buttonLarge, { color: '#FFFFFF', fontWeight: '700' }]}>
                            Continue to Delete
                          </Text>
                          <View style={{ marginLeft: 6 }}>
                            <Icon name="chevron-right" size={18} color="#FFFFFF" />
                          </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                          activeOpacity={0.8}
                          onPress={handleClose}
                          style={[
                            styles.fullBtn,
                            {
                              backgroundColor: colors.surfaceVariant,
                              borderColor: colors.border,
                              borderWidth: 1,
                              borderRadius: borderRadius.md,
                            },
                          ]}
                        >
                          <Text style={[typography.buttonLarge, { color: colors.textPrimary, fontWeight: '600' }]}>
                            Keep My Account
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </>
                  ) : (
                    <>
                      {/* Step 2 Warning Banner */}
                      <View
                        style={[
                          styles.warningBanner,
                          {
                            backgroundColor: dangerBg,
                            borderColor: dangerBorder,
                            borderRadius: borderRadius.lg,
                          },
                        ]}
                      >
                        <Icon name="alert" size={22} color={colors.danger} />
                        <View style={{ flex: 1, marginLeft: 12 }}>
                          <Text style={[typography.titleMedium, { color: colors.danger }]}>
                            This action cannot be undone
                          </Text>
                          <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4, lineHeight: 18 }]}>
                            All your SplitMate data on this device and our servers will be erased immediately.
                          </Text>
                        </View>
                      </View>

                      {/* Type DELETE Input */}
                      <Text
                        style={[
                          typography.titleMedium,
                          { color: colors.textPrimary, marginTop: 18, marginBottom: 8 },
                        ]}
                      >
                        Type <Text style={{ color: colors.danger, fontWeight: '800' }}>DELETE</Text> to confirm
                      </Text>

                      <TextInput
                        value={confirmText}
                        onChangeText={setConfirmText}
                        placeholder="Type DELETE here"
                        placeholderTextColor={colors.textMuted}
                        autoCapitalize="characters"
                        autoCorrect={false}
                        editable={!isDeleting}
                        style={[
                          styles.confirmInput,
                          typography.bodyLarge,
                          {
                            color: colors.textPrimary,
                            backgroundColor: colors.surfaceVariant,
                            borderColor: isConfirmed
                              ? colors.danger
                              : confirmText.length > 0
                                ? colors.border
                                : colors.borderSubtle,
                            borderRadius: borderRadius.md,
                          },
                        ]}
                      />

                      {/* Step 2 Actions */}
                      <View style={styles.actionsStack}>
                        <TouchableOpacity
                          activeOpacity={0.85}
                          disabled={!isConfirmed || isDeleting}
                          onPress={handleFinalDelete}
                          style={[
                            styles.fullBtn,
                            {
                              backgroundColor: isConfirmed ? colors.danger : colors.surfaceVariant,
                              borderColor: isConfirmed ? colors.danger : colors.borderSubtle,
                              borderWidth: 1,
                              borderRadius: borderRadius.md,
                              opacity: isConfirmed ? 1 : 0.65,
                            },
                          ]}
                        >
                          {isDeleting ? (
                            <>
                              <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
                              <Text style={[typography.buttonLarge, { color: '#FFFFFF', fontWeight: '700' }]}>
                                Deleting Account...
                              </Text>
                            </>
                          ) : (
                            <>
                              <View style={{ marginRight: 8 }}>
                                <Icon
                                  name="trash"
                                  size={17}
                                  color={isConfirmed ? '#FFFFFF' : colors.textMuted}
                                />
                              </View>
                              <Text
                                style={[
                                  typography.buttonLarge,
                                  {
                                    color: isConfirmed ? '#FFFFFF' : colors.textMuted,
                                    fontWeight: '700',
                                  },
                                ]}
                              >
                                Permanently Delete Account
                              </Text>
                            </>
                          )}
                        </TouchableOpacity>

                        <TouchableOpacity
                          activeOpacity={0.8}
                          disabled={isDeleting}
                          onPress={() => setStep(1)}
                          style={[
                            styles.fullBtn,
                            {
                              backgroundColor: colors.surfaceVariant,
                              borderColor: colors.border,
                              borderWidth: 1,
                              borderRadius: borderRadius.md,
                            },
                          ]}
                        >
                          <Text style={[typography.buttonLarge, { color: colors.textPrimary, fontWeight: '600' }]}>
                            Go Back
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </>
                  )}
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    overflow: 'hidden',
  },
  handleContainer: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    height: 3,
    width: '100%',
  },
  progressFill: {
    height: '100%',
  },
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 8,
  },
  accountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
  },
  impactCard: {
    marginTop: 14,
    padding: 14,
    borderWidth: 1,
  },
  impactRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  impactIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  reasonChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderWidth: 1,
  },
  confirmInput: {
    height: 48,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  actionsStack: {
    marginTop: 20,
    gap: 10,
  },
  fullBtn: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
