import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../app/navigation/types';
import { useTheme, borderRadius as staticBorderRadius, shadows as staticShadows } from '../../../theme';
import { useAppStore } from '../../../store/useAppStore';
import { useAuthStore } from '../../../store/useAuthStore';
import { Avatar } from '../../../components/avatars/Avatar';
import { Icon } from '../../../components/common/Icon';
import { BalanceCard } from '../../../components/cards/BalanceCard';
import { GroupCard } from '../../../components/cards/GroupCard';
import { ExpenseCard } from '../../../components/cards/ExpenseCard';
import { EmptyState } from '../../../components/common/EmptyState';
import { AdBanner } from '../../../components/ads/AdBanner';
import { useAds } from '../../../hooks/useAds';
// [FUTURE UPDATE: SplitMate Digital Wallet]
// import { useWalletStore } from '../../../store/useWalletStore';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const HomeScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { isPlacementEnabled } = useAds();
  const { colors, typography, spacing, borderRadius = staticBorderRadius, shadows = staticShadows, isDark } = useTheme();

  const {
    groups,
    expenses,
    balanceSummary,
    refreshAll,
    notifications,
  } = useAppStore();
  const currentUser = useAuthStore(state => state.currentUser);
  const isPro = useAuthStore(state => state.isPro);
  // [FUTURE UPDATE: SplitMate Digital Wallet]
  // const walletBalance = useWalletStore(state => state.balance);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshAll();
    } finally {
      setTimeout(() => {
        setRefreshing(false);
      }, 350);
    }
  };

  const currentUserName = (currentUser?.name || '').toLowerCase().trim();
  const currentUserId = currentUser?.id || '';
  const unreadCount = notifications.filter(n => {
    if (n.read) return false;
    if (n.recipientId && currentUserId && n.recipientId !== currentUserId) return false;
    const text = ((n.message || n.body || '') + ' ' + (n.title || '')).toLowerCase();
    if (currentUserName && text.includes(`${currentUserName} paid you`)) return false;
    if (currentUserName && text.includes(`${currentUserName} added`) && text.includes('your share is')) return false;
    return true;
  }).length;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const recentExpenses = expenses.slice(0, 5);
  const recentGroups = groups.slice(0, 3);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Top Header Bar */}
      <View
        style={[
          styles.header,
          {
            paddingTop: Math.max(insets.top, spacing.md),
            backgroundColor: colors.surface,
            borderBottomColor: colors.borderSubtle,
          },
        ]}
      >
        <View style={styles.headerLeft}>
          <View style={isPro ? styles.goldAvatarRing : undefined}>
            <Avatar
              name={currentUser?.name || 'User'}
              url={currentUser?.avatarUrl}
              size={40}
            />
          </View>
          <View style={{ marginLeft: 12 }}>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              {getGreeting()},
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[typography.titleMedium, { color: colors.textPrimary }]}>
                {currentUser?.name || 'Friend'}
              </Text>
              {isPro && (
                <View style={styles.vipGoldBadge}>
                  <Icon name="crown" size={10} color="#8F6B00" />
                  <Text style={styles.vipGoldBadgeText}>VIP PRO</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Subscription')}
            style={[
              styles.proPillBtn,
              { backgroundColor: isPro ? '#FFF4D4' : '#E7F5EF', borderColor: isPro ? '#D4AF37' : '#239B68' },
            ]}
          >
            <Icon name="crown" size={14} color={isPro ? '#D4AF37' : '#176B50'} />
            <Text
              style={[
                typography.caption,
                { color: isPro ? '#8F6B00' : '#176B50', fontWeight: '800', marginLeft: 4 },
              ]}
            >
              {isPro ? 'PRO' : 'UPGRADE'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Search')}
            style={[styles.headerIconBtn, { backgroundColor: colors.surfaceVariant, marginLeft: 8 }]}
          >
            <Icon name="search" size={20} color={colors.textPrimary} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Notifications')}
            style={[
              styles.headerIconBtn,
              { backgroundColor: colors.surfaceVariant, marginLeft: 8 },
            ]}
          >
            <Icon name="bell" size={20} color={colors.textPrimary} />
            {unreadCount > 0 && (
              <View style={[styles.unreadBadge, { backgroundColor: colors.danger }]}>
                <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: 100 }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {/* Balance Overview Card */}
        <BalanceCard
          totalBalance={balanceSummary.totalBalance}
          youOwe={balanceSummary.youOwe}
          youAreOwed={balanceSummary.youAreOwed}
          currency={balanceSummary.currency}
          style={{ marginBottom: spacing.lg }}
          onPressOwe={() => {
            navigation.navigate('MainTabs', {
              screen: 'BalancesTab',
              params: { filter: 'owe' },
            });
          }}
          onPressOwed={() => {
            navigation.navigate('MainTabs', {
              screen: 'BalancesTab',
              params: { filter: 'owed' },
            });
          }}
          onPressTotal={() => {
            navigation.navigate('MainTabs', {
              screen: 'BalancesTab',
              params: { filter: 'all' },
            });
          }}
        />

        {/* Quick Action Buttons */}
        <View style={styles.quickActionsRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate('AddExpense', {})}
            style={[styles.actionBtn, { backgroundColor: colors.primary }]}
          >
            <Icon name="plus" size={18} color="#FFFFFF" />
            <Text style={[typography.buttonMedium, { color: '#FFFFFF', marginLeft: 6 }]}>
              Add Expense
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate('RecordSettlement', {})}
            style={[styles.actionBtn, { backgroundColor: colors.primaryLight, marginLeft: 10 }]}
          >
            <Icon name="check-circle" size={18} color={colors.primary} />
            <Text style={[typography.buttonMedium, { color: colors.primary, marginLeft: 6 }]}>
              Settle Up
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Analytics')}
            style={[styles.iconActionBtn, { backgroundColor: colors.surfaceVariant, marginLeft: 10 }]}
          >
            <Icon name="pie-chart" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* [FUTURE UPDATE: SplitMate Digital Wallet Quick Card]
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Wallet')}
          style={[
            styles.walletHomeCard,
            {
              backgroundColor: isDark ? '#0C2A1F' : 'rgba(23, 107, 80, 0.08)',
              borderColor: isDark ? 'rgba(43, 176, 124, 0.35)' : 'rgba(23, 107, 80, 0.2)',
              borderRadius: borderRadius.lg,
              marginBottom: spacing.md,
            },
          ]}
        >
          <View style={styles.walletHomeLeft}>
            <View style={styles.walletHomeIconCircle}>
              <Icon name="wallet" size={18} color="#D4AF37" />
            </View>
            <View>
              <Text style={[typography.caption, { color: colors.textSecondary, fontWeight: '600' }]}>
                SplitMate Digital Wallet
              </Text>
              <Text style={[typography.h3, { color: isDark ? '#34D399' : '#15803D', fontWeight: '800' }]}>
                ₹{walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </Text>
            </View>
          </View>

          <View style={styles.walletHomeRight}>
            <View style={[styles.walletPillBtn, { backgroundColor: '#176B50' }]}>
              <Text style={styles.walletPillBtnText}>Top-up / Bank</Text>
              <Icon name="chevron-right" size={12} color="#FFFFFF" />
            </View>
          </View>
        </TouchableOpacity>
        */}

        {/* Sponsored Ad Banner (Free Tier Only - 100% Ad-Free for Pro Members) */}
        {!isPro && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Subscription')}
            style={[
              styles.sponsoredAdCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderSubtle,
                borderRadius: borderRadius.lg,
                marginBottom: spacing.md,
                ...shadows.soft,
              },
            ]}
          >
            <View style={styles.adTagRow}>
              <View style={styles.adBadge}>
                <Text style={styles.adBadgeText}>SPONSORED</Text>
              </View>
              <Text style={[typography.caption, { color: colors.textMuted, fontSize: 10 }]}>
                SplitMate Partner
              </Text>
            </View>
            <View style={styles.adBodyRow}>
              <View style={[styles.adIconBox, { backgroundColor: '#FFF4D4' }]}>
                <Icon name="shield" size={18} color="#D4AF37" />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[typography.titleMedium, { color: colors.textPrimary, fontSize: 13 }]}>
                  Go Ad-Free with SplitMate Pro
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary, fontSize: 11, marginTop: 1 }]}>
                  Enjoy zero ads, unlimited receipt scans, and live foreign exchange rates.
                </Text>
              </View>
              <Icon name="chevron-right" size={16} color={colors.textSecondary} />
            </View>
          </TouchableOpacity>
        )}

        {/* Groups Section */}
        <View style={styles.sectionHeader}>
          <Text style={[typography.h3, { color: colors.textPrimary }]}>Your Groups</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('MainTabs', { screen: 'GroupsTab' })}
          >
            <Text style={[typography.caption, { color: colors.primary, fontWeight: '700' }]}>
              SEE ALL ({groups.length})
            </Text>
          </TouchableOpacity>
        </View>

        {recentGroups.length > 0 ? (
          recentGroups.map(grp => (
            <GroupCard
              key={grp.id}
              group={grp}
              onPress={() => navigation.navigate('GroupDetails', { groupId: grp.id })}
            />
          ))
        ) : (
          <EmptyState
            title="No groups yet"
            description="Create a group for trips, flatmates, or events to track expenses effortlessly."
            iconName="groups"
            actionTitle="Create Group"
            onAction={() => navigation.navigate('CreateGroup')}
          />
        )}

        {/* Recent Activity / Expenses */}
        <View style={[styles.sectionHeader, { marginTop: spacing.lg }]}>
          <Text style={[typography.h3, { color: colors.textPrimary }]}>Recent Activity</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('MainTabs', { screen: 'ActivityTab' })}
          >
            <Text style={[typography.caption, { color: colors.primary, fontWeight: '700' }]}>
              VIEW FEED
            </Text>
          </TouchableOpacity>
        </View>

        {recentExpenses.length > 0 ? (
          recentExpenses.map(exp => (
            <ExpenseCard
              key={exp.id}
              expense={exp}
              currentUserId={currentUser?.id}
              currentUserName={currentUser?.name}
              onPress={() => navigation.navigate('ExpenseDetails', { expenseId: exp.id })}
            />
          ))
        ) : (
          <EmptyState
            title="No recent expenses"
            description="Whenever you or your friends add an expense, it will show up here."
            iconName="receipt"
          />
        )}
      </ScrollView>

        {/* Floating Action Button */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => navigation.navigate('AddExpense', {})}
        style={[
          styles.fab,
          {
            backgroundColor: colors.primary,
            bottom: insets.bottom + (isPlacementEnabled('home') ? 76 : 20),
          },
        ]}
      >
        <Icon name="plus" size={24} color="#FFFFFF" />
        <Text style={[typography.buttonMedium, { color: '#FFFFFF', marginLeft: 8 }]}>
          Add expense
        </Text>
      </TouchableOpacity>

      <AdBanner placement="home" />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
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
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  proPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  unreadBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  content: {
    padding: 16,
  },
  quickActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: 12,
  },
  iconActionBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  fab: {
    position: 'absolute',
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 28,
    shadowColor: '#176B50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  goldAvatarRing: {
    borderWidth: 2,
    borderColor: '#D4AF37',
    borderRadius: 24,
    padding: 2,
  },
  vipGoldBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4D4',
    borderWidth: 1,
    borderColor: '#D4AF37',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 6,
  },
  vipGoldBadgeText: {
    color: '#8F6B00',
    fontSize: 9,
    fontWeight: '800',
    marginLeft: 3,
    letterSpacing: 0.5,
  },
  sponsoredAdCard: {
    padding: 12,
    borderWidth: 1,
  },
  adTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  adBadge: {
    backgroundColor: 'rgba(0,0,0,0.06)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  adBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: '#888888',
  },
  adBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletHomeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderWidth: 1,
  },
  walletHomeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  walletHomeIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  walletHomeRight: {
    alignItems: 'flex-end',
  },
  walletPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  walletPillBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
});
