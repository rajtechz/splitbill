import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../app/navigation/types';
import { useTheme } from '../../../theme';
import { useAppStore } from '../../../store/useAppStore';
import { useAuthStore } from '../../../store/useAuthStore';
import { AppHeader } from '../../../components/common/AppHeader';
import { Avatar } from '../../../components/avatars/Avatar';
import { Icon } from '../../../components/common/Icon';
import { EmptyState } from '../../../components/common/EmptyState';
import { ConfirmationModal } from '../../../components/modals/ConfirmationModal';
import { formatMoney } from '../../../utils/money';
import { isUserMatch } from '../../../utils/userMatch';
import { format } from 'date-fns';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type ExpenseDetailsRouteProp = RouteProp<RootStackParamList, 'ExpenseDetails'>;

export const ExpenseDetailsScreen: React.FC = () => {
  const route = useRoute<ExpenseDetailsRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { colors, typography, spacing, borderRadius, shadows } = useTheme();

  const { expenseId } = route.params;
  const { expenses, deleteExpense } = useAppStore();
  const currentUser = useAuthStore(state => state.currentUser);

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const expense = expenses.find(e => e.id === expenseId);

  // Security check: Only the person who created or paid for this expense is authorized to edit or delete it
  const isPayerOrCreator = useMemo(() => {
    if (!expense || !currentUser) return false;
    const isCreator =
      expense.createdBy === currentUser.id ||
      isUserMatch({ userId: expense.createdBy, name: expense.createdBy }, currentUser);
    const isPayer = expense.participants.some(
      p => p.paidAmount > 0 && isUserMatch(p, currentUser)
    );
    return isCreator || isPayer;
  }, [expense, currentUser]);

  if (!expense) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <AppHeader title="Expense" showBack onBack={() => navigation.goBack()} />
        <EmptyState title="Expense not found" description="This expense may have been deleted." />
      </View>
    );
  }

  const handleDelete = async () => {
    setShowDeleteModal(false);
    await deleteExpense(expense.id);
    navigation.goBack();
  };

  let formattedDate = '';
  try {
    formattedDate = format(new Date(expense.date || expense.createdAt), 'EEEE, MMMM d, yyyy • h:mm a');
  } catch {
    formattedDate = expense.date;
  }

  const userParticipant = expense.participants.find(p => isUserMatch(p, currentUser));
  const userNet = (userParticipant?.paidAmount || 0) - (userParticipant?.shareAmount || 0);
  const isNetPositive = userNet > 0;
  const isNetZero = !userParticipant || Math.abs(userNet) < 0.01;

  const payerParticipant = expense.participants.find(p => p.paidAmount > 0) || expense.participants[0];

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <AppHeader
        title="Expense Details"
        showBack
        onBack={() => navigation.goBack()}
        rightAction={
          isPayerOrCreator
            ? {
                icon: 'edit',
                onPress: () => navigation.navigate('EditExpense', { expenseId: expense.id }),
              }
            : undefined
        }
        secondaryRightAction={
          isPayerOrCreator
            ? {
                icon: 'trash',
                onPress: () => setShowDeleteModal(true),
              }
            : undefined
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: 60 }]}
      >
        {/* Main Header Banner */}
        <View
          style={[
            styles.mainCard,
            {
              backgroundColor: colors.surface,
              borderRadius: borderRadius.xl,
              padding: spacing.xl,
              borderColor: colors.borderSubtle,
              ...shadows.soft,
            },
          ]}
        >
          <View style={[styles.categoryBadge, { backgroundColor: colors.primaryLight }]}>
            <Text style={[typography.caption, { color: colors.primary, fontWeight: '700' }]}>
              {expense.category.toUpperCase()}
            </Text>
          </View>

          <Text style={[typography.h2, { color: colors.textPrimary, marginTop: 12 }]}>
            {expense.title}
          </Text>

          <Text style={[typography.amountLarge, { color: colors.textPrimary, marginVertical: 8 }]}>
            {formatMoney(expense.totalAmount, expense.currency)}
          </Text>

          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Added on {formattedDate}
            {expense.groupName ? ` • ${expense.groupName}` : ''}
          </Text>

          {/* User Net Balance Impact Banner */}
          <View
            style={[
              styles.impactBanner,
              {
                backgroundColor: isNetZero
                  ? colors.surfaceVariant
                  : isNetPositive
                  ? colors.successLight
                  : colors.dangerLight,
                borderRadius: borderRadius.md,
                marginTop: spacing.lg,
              },
            ]}
          >
            <Icon
              name={isNetZero ? 'info' : isNetPositive ? 'arrow-down-left' : 'arrow-up-right'}
              size={20}
              color={isNetZero ? colors.textSecondary : isNetPositive ? colors.success : colors.danger}
            />
            <Text
              style={[
                typography.titleMedium,
                {
                  color: isNetZero ? colors.textSecondary : isNetPositive ? colors.success : colors.danger,
                  marginLeft: 10,
                  flex: 1,
                },
              ]}
            >
              {isNetZero
                ? 'You are not involved in this expense'
                : isNetPositive
                ? `You lent ${formatMoney(Math.abs(userNet), expense.currency)}`
                : `You borrowed ${formatMoney(Math.abs(userNet), expense.currency)}`}
            </Text>
          </View>

          {/* Read-Only Fraud-Protection Security Notice */}
          {!isPayerOrCreator && (
            <View
              style={[
                styles.readOnlyNotice,
                {
                  backgroundColor: colors.surfaceVariant,
                  borderColor: colors.borderSubtle,
                  borderRadius: borderRadius.md,
                },
              ]}
            >
              <Icon name="lock" size={14} color={colors.textSecondary} />
              <Text
                style={[
                  typography.caption,
                  { color: colors.textSecondary, marginLeft: 8, flex: 1, fontWeight: '500' },
                ]}
              >
                Added by {payerParticipant?.name || 'payer'}. Only the payer can edit or delete this expense.
              </Text>
            </View>
          )}
        </View>

        {/* Paid By Breakdown */}
        <Text
          style={[
            typography.caption,
            { color: colors.textSecondary, marginTop: spacing.xl, marginBottom: 8 },
          ]}
        >
          PAID BY
        </Text>
        {expense.participants
          .filter(p => p.paidAmount > 0)
          .map((p, idx) => (
            <View
              key={`payer-${p.userId}-${idx}`}
              style={[
                styles.participantRow,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.borderSubtle,
                  borderRadius: borderRadius.md,
                },
              ]}
            >
              <Avatar name={p.name} url={p.avatarUrl} size={36} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[typography.titleMedium, { color: colors.textPrimary }]}>
                  {isUserMatch(p, currentUser) ? `${p.name} (You)` : p.name}
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  Paid in full or contribution
                </Text>
              </View>
              <Text style={[typography.amountSmall, { color: colors.textPrimary }]}>
                {formatMoney(p.paidAmount, expense.currency)}
              </Text>
            </View>
          ))}

        {/* Split Breakdown */}
        <Text
          style={[
            typography.caption,
            { color: colors.textSecondary, marginTop: spacing.xl, marginBottom: 8 },
          ]}
        >
          SPLIT BREAKDOWN ({expense.splitMethod.toUpperCase()})
        </Text>
        {expense.participants.map((p, idx) => {
          const pNet = p.paidAmount - p.shareAmount;
          const isPos = pNet > 0;
          const isZero = Math.abs(pNet) < 0.01;

          return (
            <View
              key={`split-${p.userId}-${idx}`}
              style={[
                styles.participantRow,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.borderSubtle,
                  borderRadius: borderRadius.md,
                },
              ]}
            >
              <Avatar name={p.name} url={p.avatarUrl} size={36} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[typography.titleMedium, { color: colors.textPrimary }]}>
                  {isUserMatch(p, currentUser) ? `${p.name} (You)` : p.name}
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  Share: {formatMoney(p.shareAmount, expense.currency)}
                  {expense.splitMethod === 'shares' && (
                    <Text style={{ color: colors.primary, fontWeight: '700' }}>
                      {` • ${p.shares ?? 1} ${(p.shares ?? 1) === 1 ? 'share' : 'shares'}`}
                    </Text>
                  )}
                  {expense.splitMethod === 'percentage' && p.percentage !== undefined && (
                    <Text style={{ color: colors.primary, fontWeight: '700' }}>
                      {` • ${p.percentage}%`}
                    </Text>
                  )}
                </Text>
              </View>

              <View style={{ alignItems: 'flex-end' }}>
                <Text
                  style={[
                    typography.caption,
                    {
                      color: isZero ? colors.textMuted : isPos ? colors.success : colors.danger,
                      fontWeight: '700',
                    },
                  ]}
                >
                  {isZero ? 'Settled' : isPos ? 'Gets back' : 'Owes'}
                </Text>
                {!isZero && (
                  <Text
                    style={[
                      typography.amountSmall,
                      { color: isPos ? colors.success : colors.danger, marginTop: 2 },
                    ]}
                  >
                    {formatMoney(Math.abs(pNet), expense.currency)}
                  </Text>
                )}
              </View>
            </View>
          );
        })}

        {/* Notes if available */}
        {expense.notes ? (
          <View
            style={[
              styles.notesBox,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderSubtle,
                borderRadius: borderRadius.md,
                marginTop: spacing.xl,
              },
            ]}
          >
            <Text style={[typography.caption, { color: colors.textSecondary, marginBottom: 4 }]}>
              NOTES
            </Text>
            <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>
              {expense.notes}
            </Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        visible={showDeleteModal}
        title="Delete Expense"
        message={`Are you sure you want to delete "${expense.title}"? Balances will be recalculated.`}
        confirmText="Delete"
        isDestructive
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  mainCard: {
    borderWidth: 1,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  impactBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  readOnlyNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderWidth: 1,
    marginTop: 10,
  },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  notesBox: {
    padding: 14,
    borderWidth: 1,
  },
});

