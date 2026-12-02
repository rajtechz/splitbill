import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../app/navigation/types';
import { useTheme } from '../../../theme';
import { useAppStore } from '../../../store/useAppStore';
import { triggerGlobalAlert } from '../../../context/AlertContext';
import { apiClient } from '../../../services/api/client';
import { AppHeader } from '../../../components/common/AppHeader';
import { GroupCard } from '../../../components/cards/GroupCard';
import { EmptyState } from '../../../components/common/EmptyState';
import { Icon } from '../../../components/common/Icon';
import { AdBanner } from '../../../components/ads/AdBanner';
import { GroupCategory } from '../../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const CATEGORIES: ('All' | GroupCategory)[] = [
  'All',
  'Trip',
  'Home',
  'Couple',
  'Family',
  'Friends',
  'Office',
  'Other',
];

export const GroupsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { colors, typography, spacing, borderRadius } = useTheme();
  const { groups, refreshAll } = useAppStore();

  const [selectedCategory, setSelectedCategory] = useState<'All' | GroupCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [joining, setJoining] = useState(false);

  const handleJoinGroup = async () => {
    const raw = inviteCodeInput.trim();
    const linkMatch = raw.match(/(?:splitmate:\/\/join\/|\/join\/)([A-Za-z0-9]{4,12})/i);
    const code = (linkMatch ? linkMatch[1] : raw).toUpperCase();
    if (!code) {
      triggerGlobalAlert({
        title: 'Enter Invite Code',
        message: 'Please enter the 6-character group invite code shared with you.',
        variant: 'warning',
        confirmText: 'OK',
      });
      return;
    }
    setJoining(true);
    try {
      const res = await apiClient.post('/groups/join', { inviteCode: code });
      const joined = res.data?.data || res.data;
      await refreshAll();
      setShowJoinModal(false);
      setInviteCodeInput('');
      triggerGlobalAlert({
        title: 'Joined Group!',
        message: `You are now a member of "${joined?.name || 'the group'}".`,
        variant: 'success',
        confirmText: 'View Group',
        onConfirm: () => {
          if (joined?.id) {
            navigation.navigate('GroupDetails', { groupId: joined.id });
          }
        },
      });
    } catch (err: any) {
      triggerGlobalAlert({
        title: 'Could Not Join Group',
        message: err?.response?.data?.message || err?.message || 'Invalid group invite code.',
        variant: 'danger',
        confirmText: 'OK',
      });
    } finally {
      setJoining(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshAll();
    } finally {
      setTimeout(() => setRefreshing(false), 350);
    }
  };

  const filteredGroups = groups.filter(g => {
    const matchesCategory = selectedCategory === 'All' || g.category === selectedCategory;
    const matchesSearch =
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (g.description && g.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <AppHeader
        title="Groups"
        subtitle={`${groups.length} active groups`}
        secondaryRightAction={{
          icon: 'user-plus',
          onPress: () => setShowJoinModal(true),
        }}
        rightAction={{
          icon: 'plus',
          onPress: () => navigation.navigate('CreateGroup'),
        }}
      />

      <AdBanner placement="groups" />

      {/* Search Input */}
      <View style={[styles.searchBar, { backgroundColor: colors.surfaceVariant, borderRadius: borderRadius.md }]}>
        <Icon name="search" size={18} color={colors.textSecondary} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search groups..."
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, typography.bodyMedium, { color: colors.textPrimary }]}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Icon name="close" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Category Filter Pills */}
      <View style={{ height: 44 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
        >
          {CATEGORIES.map(cat => {
            const isSelected = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                activeOpacity={0.7}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.surface,
                    borderColor: isSelected ? colors.primary : colors.border,
                    borderRadius: borderRadius.full,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.caption,
                    {
                      color: isSelected ? '#FFFFFF' : colors.textSecondary,
                      fontWeight: isSelected ? '700' : '500',
                    },
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Group List */}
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
        {filteredGroups.length > 0 ? (
          filteredGroups.map(grp => (
            <GroupCard
              key={grp.id}
              group={grp}
              onPress={() => navigation.navigate('GroupDetails', { groupId: grp.id })}
            />
          ))
        ) : (
          <EmptyState
            title="No groups found"
            description={
              searchQuery
                ? `No groups matching "${searchQuery}".`
                : 'Create your first group or join one using an invite code.'
            }
            iconName="groups"
            actionTitle={searchQuery ? undefined : 'Create Group'}
            onAction={searchQuery ? undefined : () => navigation.navigate('CreateGroup')}
          />
        )}
      </ScrollView>

      {/* Join Group via Invite Code Modal */}
      <Modal
        visible={showJoinModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!joining) setShowJoinModal(false);
        }}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: borderRadius.xl,
              },
            ]}
          >
            <Text style={[typography.h3, { color: colors.textPrimary }]}>Join a Group</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4, marginBottom: 14 }]}>
              Enter the 6-character invite code shared by your friend.
            </Text>
            <TextInput
              value={inviteCodeInput}
              onChangeText={t => setInviteCodeInput(t.toUpperCase())}
              placeholder="e.g. K9P4M2"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="characters"
              autoCorrect={false}
              style={[
                styles.joinInput,
                typography.bodyLarge,
                {
                  color: colors.textPrimary,
                  backgroundColor: colors.surfaceVariant,
                  borderColor: colors.border,
                  borderRadius: borderRadius.md,
                },
              ]}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                disabled={joining}
                onPress={() => setShowJoinModal(false)}
                style={[
                  styles.modalBtn,
                  {
                    backgroundColor: colors.surfaceVariant,
                    borderColor: colors.border,
                    borderWidth: 1,
                    borderRadius: borderRadius.md,
                  },
                ]}
              >
                <Text style={[typography.buttonMedium, { color: colors.textPrimary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={joining}
                onPress={handleJoinGroup}
                style={[
                  styles.modalBtn,
                  {
                    backgroundColor: colors.primary,
                    borderRadius: borderRadius.md,
                  },
                ]}
              >
                {joining ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={[typography.buttonMedium, { color: '#FFFFFF', fontWeight: '700' }]}>
                    Join Group
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    padding: 0,
  },
  filterList: {
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
  },
  content: {
    padding: 16,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    padding: 20,
    borderWidth: 1,
  },
  joinInput: {
    height: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  modalBtn: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

