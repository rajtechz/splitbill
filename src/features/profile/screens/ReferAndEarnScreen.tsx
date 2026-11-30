import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Share,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../theme';
import { useAuthStore } from '../../../store/useAuthStore';
import { triggerGlobalAlert } from '../../../context/AlertContext';
import { AppHeader } from '../../../components/common/AppHeader';
import { Icon } from '../../../components/common/Icon';
import { apiClient } from '../../../services/api/client';
import { config } from '../../../app/config';

interface ReferralStats {
  referralCode: string;
  referredBy: string | null;
  referralCount: number;
  referralEarnings: number;
  rewardPerReferral: number;
}

export const ReferAndEarnScreen: React.FC = () => {
  const navigation = useNavigation();
  const { colors, typography, borderRadius, shadows, isDark } = useTheme();
  const { currentUser, updateUser } = useAuthStore();

  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [inputCode, setInputCode] = useState('');
  const [stats, setStats] = useState<ReferralStats>({
    referralCode: currentUser?.referralCode || 'SPLIT30',
    referredBy: currentUser?.referredBy || null,
    referralCount: currentUser?.referralCount || 0,
    referralEarnings: currentUser?.referralEarnings || 0,
    rewardPerReferral: 30,
  });

  useEffect(() => {
    const fetchReferral = async () => {
      if (config.useMockApi) {
        setLoading(false);
        return;
      }
      try {
        const res = await apiClient.get('/users/referral');
        const data = res.data?.data || res.data;
        if (data?.referralCode) {
          setStats({
            referralCode: data.referralCode,
            referredBy: data.referredBy || null,
            referralCount: data.referralCount || 0,
            referralEarnings: data.referralEarnings || 0,
            rewardPerReferral: data.rewardPerReferral || 30,
          });
          updateUser({
            referralCode: data.referralCode,
            referredBy: data.referredBy || undefined,
            referralCount: data.referralCount || 0,
            referralEarnings: data.referralEarnings || 0,
          });
        }
      } catch {
        // Keep cached stats
      } finally {
        setLoading(false);
      }
    };
    fetchReferral();
  }, [updateUser]);

  const handleShare = async () => {
    const msg = `Hey! Try SplitMate to split bills & group expenses effortlessly.\n\nUse my referral code *${stats.referralCode}* when signing up to get 1 Month Free Pro + 15 Bonus Pro Days (worth ₹45)! After trial, Pro is just ₹30/month.`;
    try {
      await Share.share({
        message: msg,
        title: 'Invite friends to SplitMate',
      });
    } catch {}
  };

  const handleApplyCode = async () => {
    const trimmed = inputCode.trim().toUpperCase();
    if (!trimmed) {
      triggerGlobalAlert({
        title: 'Enter a Code',
        message: 'Please enter a valid referral code from your friend.',
        variant: 'warning',
        confirmText: 'OK',
      });
      return;
    }

    setApplying(true);
    try {
      if (config.useMockApi) {
        setStats(prev => ({ ...prev, referredBy: trimmed }));
        updateUser({ referredBy: trimmed, subscriptionTier: 'pro' });
        triggerGlobalAlert({
          title: 'Referral Applied!',
          message: 'You unlocked +15 bonus days of SplitMate Pro.',
          variant: 'success',
          confirmText: 'Awesome',
        });
        setInputCode('');
        return;
      }

      const res = await apiClient.post('/users/referral/apply', { referralCode: trimmed });
      const data = res.data?.data || res.data;
      if (data?.user) {
        updateUser(data.user);
      }
      setStats(prev => ({ ...prev, referredBy: data?.user?.referredBy || trimmed }));
      setInputCode('');
      triggerGlobalAlert({
        title: 'Referral Unlocked!',
        message: data?.message || 'You earned +15 bonus days of SplitMate Pro!',
        variant: 'celebration',
        confirmText: 'Great!',
      });
    } catch (error: any) {
      triggerGlobalAlert({
        title: 'Could Not Apply Code',
        message:
          error?.response?.data?.message ||
          error?.message ||
          'Invalid referral code. Please check and try again.',
        variant: 'danger',
        confirmText: 'OK',
      });
    } finally {
      setApplying(false);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <AppHeader title="Refer & Earn" showBack onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero Card */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: '#0E3A2B',
              borderRadius: borderRadius.xl,
              ...shadows.medium,
            },
          ]}
        >
          <View style={styles.heroIconWrap}>
            <Icon name="sparkles" size={28} color="#D4AF37" />
          </View>
          <Text style={[typography.h2, { color: '#FFFFFF', textAlign: 'center', marginTop: 12 }]}>
            Give 15 Bonus Days,{'\n'}Get 1 Month Free Pro
          </Text>
          <Text
            style={[
              typography.bodyMedium,
              { color: '#B8E7D3', textAlign: 'center', marginTop: 8, lineHeight: 20 },
            ]}
          >
            New users get 1 Month Free Pro automatically. Share your code — for every friend who signs up, you earn ₹{stats.rewardPerReferral} (1 Free Month of Pro)!
          </Text>
        </View>

        {/* Referral Code Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderSubtle,
              borderRadius: borderRadius.xl,
              marginTop: 16,
              ...shadows.soft,
            },
          ]}
        >
          <Text style={[typography.caption, { color: colors.textSecondary, fontWeight: '700' }]}>
            YOUR UNIQUE REFERRAL CODE
          </Text>

          {loading ? (
            <ActivityIndicator size="small" color={colors.primary} style={{ marginVertical: 18 }} />
          ) : (
            <View
              style={[
                styles.codeBox,
                {
                  backgroundColor: isDark ? 'rgba(43, 176, 124, 0.12)' : '#EBF8F2',
                  borderColor: colors.primary,
                  borderRadius: borderRadius.lg,
                },
              ]}
            >
              <Text
                selectable
                style={[
                  typography.h2,
                  { color: colors.primary, letterSpacing: 3, fontWeight: '800' },
                ]}
              >
                {stats.referralCode}
              </Text>
            </View>
          )}

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleShare}
            style={[
              styles.shareBtn,
              {
                backgroundColor: colors.primary,
                borderRadius: borderRadius.md,
              },
            ]}
          >
            <Icon name="share" size={18} color="#FFFFFF" />
            <Text style={[typography.buttonLarge, { color: '#FFFFFF', marginLeft: 8, fontWeight: '700' }]}>
              Share Invite & Earn ₹{stats.rewardPerReferral}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderSubtle,
                borderRadius: borderRadius.lg,
                ...shadows.soft,
              },
            ]}
          >
            <Text style={[typography.h2, { color: colors.primary, fontWeight: '800' }]}>
              {stats.referralCount}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4 }]}>
              Friends Joined
            </Text>
          </View>

          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderSubtle,
                borderRadius: borderRadius.lg,
                ...shadows.soft,
              },
            ]}
          >
            <Text style={[typography.h2, { color: '#D4AF37', fontWeight: '800' }]}>
              ₹{stats.referralEarnings}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4 }]}>
              Pro Credits Earned
            </Text>
          </View>
        </View>

        {/* Apply Referral Code (if not already applied) */}
        {!stats.referredBy && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderSubtle,
                borderRadius: borderRadius.xl,
                marginTop: 16,
                ...shadows.soft,
              },
            ]}
          >
            <Text style={[typography.titleMedium, { color: colors.textPrimary }]}>
              Have a friend's referral code?
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4 }]}>
              Apply it once to unlock +15 bonus days of SplitMate Pro.
            </Text>

            <View style={styles.applyRow}>
              <TextInput
                value={inputCode}
                onChangeText={text => setInputCode(text.toUpperCase())}
                placeholder="Enter code (e.g. SONU4K2P)"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="characters"
                autoCorrect={false}
                style={[
                  styles.applyInput,
                  typography.bodyMedium,
                  {
                    color: colors.textPrimary,
                    backgroundColor: colors.surfaceVariant,
                    borderColor: colors.border,
                    borderRadius: borderRadius.md,
                  },
                ]}
              />
              <TouchableOpacity
                activeOpacity={0.85}
                disabled={applying}
                onPress={handleApplyCode}
                style={[
                  styles.applyBtn,
                  {
                    backgroundColor: colors.primary,
                    borderRadius: borderRadius.md,
                    opacity: applying ? 0.7 : 1,
                  },
                ]}
              >
                {applying ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={[typography.buttonMedium, { color: '#FFFFFF', fontWeight: '700' }]}>
                    Apply
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* How It Works */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderSubtle,
              borderRadius: borderRadius.xl,
              marginTop: 16,
              ...shadows.soft,
            },
          ]}
        >
          <Text style={[typography.titleMedium, { color: colors.textPrimary, marginBottom: 12 }]}>
            How Refer & Earn Works
          </Text>
          {[
            {
              step: '1',
              title: 'Share your referral code',
              desc: 'Send your code to friends via WhatsApp, SMS, or any app.',
            },
            {
              step: '2',
              title: 'Friend registers with your code',
              desc: 'They get 1 Month Free Pro + 15 Bonus Days (₹30/mo afterward).',
            },
            {
              step: '3',
              title: 'You earn 1 Free Month of Pro',
              desc: `Your Pro plan extends by 30 days (₹${stats.rewardPerReferral} value) automatically!`,
            },
          ].map(item => (
            <View key={item.step} style={styles.stepRow}>
              <View style={[styles.stepBadge, { backgroundColor: colors.primaryLight }]}>
                <Text style={[typography.caption, { color: colors.primary, fontWeight: '800' }]}>
                  {item.step}
                </Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[typography.titleMedium, { color: colors.textPrimary, fontSize: 14 }]}>
                  {item.title}
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
                  {item.desc}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  heroCard: {
    padding: 22,
    alignItems: 'center',
  },
  heroIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(212, 175, 55, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
  },
  card: {
    padding: 18,
    borderWidth: 1,
  },
  codeBox: {
    marginTop: 12,
    marginBottom: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  shareBtn: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  applyRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  applyInput: {
    flex: 1,
    height: 46,
    paddingHorizontal: 12,
    borderWidth: 1,
    fontWeight: '700',
  },
  applyBtn: {
    height: 46,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stepBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
});

