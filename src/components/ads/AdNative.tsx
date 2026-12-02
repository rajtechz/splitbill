import React, { useEffect, useState } from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import {
  NativeAd,
  NativeAdView,
  NativeAsset,
  NativeAssetType,
  NativeMediaView,
} from 'react-native-google-mobile-ads';
import { useAds } from '../../hooks/useAds';
import { useTheme } from '../../theme';

/**
 * Configurable Native Ad card styled to match SplitMate's design system
 * and clearly labeled as Sponsored content.
 * Disabled by default in src/config/ads.ts (AD_PLACEMENTS.nativeFeed = false).
 */
export const AdNative: React.FC = () => {
  const { colors, typography, borderRadius } = useTheme();
  const { getNativeUnitId, requestNonPersonalizedAdsOnly } = useAds();
  const unitId = getNativeUnitId();

  const [nativeAd, setNativeAd] = useState<NativeAd | null>(null);

  useEffect(() => {
    if (!unitId) {
      return;
    }

    let isMounted = true;
    let loadedAd: NativeAd | null = null;

    NativeAd.createForAdRequest(unitId, {
      requestNonPersonalizedAdsOnly,
    })
      .then(ad => {
        if (!isMounted) {
          ad.destroy();
          return;
        }
        loadedAd = ad;
        setNativeAd(ad);
      })
      .catch(error => {
        if (__DEV__) {
          console.warn(
            `[AdNative:${Platform.OS}] Failed to load native ad:`,
            error?.message || error,
          );
        }
      });

    return () => {
      isMounted = false;
      if (loadedAd) {
        loadedAd.destroy();
      }
    };
  }, [unitId, requestNonPersonalizedAdsOnly]);

  if (!unitId || !nativeAd) {
    return null;
  }

  return (
    <NativeAdView
      nativeAd={nativeAd}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.borderSubtle,
          borderRadius: borderRadius.lg,
        },
      ]}
    >
      <View style={styles.headerRow}>
        {nativeAd.icon?.url ? (
          <NativeAsset assetType={NativeAssetType.ICON}>
            <Image source={{ uri: nativeAd.icon.url }} style={styles.icon} />
          </NativeAsset>
        ) : null}

        <View style={styles.headerText}>
          <View style={styles.badgeRow}>
            <View style={[styles.sponsoredBadge, { backgroundColor: colors.surfaceVariant }]}>
              <Text style={[typography.caption, { color: colors.textSecondary, fontSize: 10, fontWeight: '700' }]}>
                SPONSORED
              </Text>
            </View>
            {nativeAd.advertiser ? (
              <NativeAsset assetType={NativeAssetType.ADVERTISER}>
                <Text
                  numberOfLines={1}
                  style={[typography.caption, { color: colors.textMuted, marginLeft: 6, flex: 1 }]}
                >
                  {nativeAd.advertiser}
                </Text>
              </NativeAsset>
            ) : null}
          </View>

          <NativeAsset assetType={NativeAssetType.HEADLINE}>
            <Text numberOfLines={2} style={[typography.titleMedium, { color: colors.textPrimary, marginTop: 2 }]}>
              {nativeAd.headline}
            </Text>
          </NativeAsset>
        </View>
      </View>

      {nativeAd.mediaContent ? (
        <NativeMediaView style={styles.media} />
      ) : null}

      {nativeAd.body ? (
        <NativeAsset assetType={NativeAssetType.BODY}>
          <Text numberOfLines={2} style={[typography.bodySmall, { color: colors.textSecondary, marginTop: 8 }]}>
            {nativeAd.body}
          </Text>
        </NativeAsset>
      ) : null}

      {nativeAd.callToAction ? (
        <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
          <View
            style={[
              styles.ctaBtn,
              {
                backgroundColor: colors.primaryLight,
                borderRadius: borderRadius.md,
              },
            ]}
          >
            <Text style={[typography.buttonMedium, { color: colors.primary }]}>
              {nativeAd.callToAction}
            </Text>
          </View>
        </NativeAsset>
      ) : null}
    </NativeAdView>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderWidth: 1,
    marginVertical: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 10,
    marginRight: 10,
  },
  headerText: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sponsoredBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  media: {
    width: '100%',
    height: 140,
    marginTop: 10,
    borderRadius: 10,
  },
  ctaBtn: {
    marginTop: 10,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

