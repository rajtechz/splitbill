import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AD_RETRY_CONFIG, AdPlacement } from '../../config/ads';
import { useAds } from '../../hooks/useAds';
import { useTheme } from '../../theme';
import { AdLoading } from './AdLoading';

export interface AdBannerProps {
  placement: AdPlacement;
  /**
   * Set to true on stack screens without a BottomTabNavigator
   * so the banner respects the bottom device safe area inset.
   */
  respectSafeArea?: boolean;
}

const RESERVED_BANNER_HEIGHT = 60;

/**
 * Non-blocking, responsive anchored adaptive banner ad.
 * Automatically hides for SplitMate Pro users, when disabled for the placement,
 * or when all retries fail (no-fill / offline).
 */
export const AdBanner: React.FC<AdBannerProps> = ({
  placement,
  respectSafeArea = false,
}) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { getBannerUnitId, requestNonPersonalizedAdsOnly } = useAds();

  const unitId = getBannerUnitId(placement);

  const [adLoaded, setAdLoaded] = useState(false);
  const [hasFailedPermanently, setHasFailedPermanently] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const retryCountRef = useRef(0);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
    };
  }, []);

  const handleAdLoaded = useCallback(() => {
    if (!isMountedRef.current) return;
    retryCountRef.current = 0;
    setAdLoaded(true);
    setHasFailedPermanently(false);
  }, []);

  const handleAdFailedToLoad = useCallback(
    (error: Error) => {
      if (!isMountedRef.current) return;

      if (__DEV__) {
        console.warn(
          `[AdBanner:${Platform.OS}:${placement}] Load failed:`,
          error?.message || error,
        );
      }

      setAdLoaded(false);

      if (retryCountRef.current < AD_RETRY_CONFIG.maxRetries) {
        const delay = Math.min(
          AD_RETRY_CONFIG.baseDelayMs * Math.pow(2, retryCountRef.current),
          AD_RETRY_CONFIG.maxDelayMs,
        );
        retryCountRef.current += 1;

        if (retryTimerRef.current) {
          clearTimeout(retryTimerRef.current);
        }
        retryTimerRef.current = setTimeout(() => {
          if (isMountedRef.current) {
            setReloadKey(prev => prev + 1);
          }
        }, delay);
      } else {
        setHasFailedPermanently(true);
      }
    },
    [placement],
  );

  if (!unitId || hasFailedPermanently) {
    return null;
  }

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: colors.surface,
          borderBottomColor: colors.borderSubtle,
          paddingBottom: respectSafeArea ? insets.bottom : 0,
        },
      ]}
    >
      <View style={styles.adSlot}>
        {!adLoaded && <AdLoading height={RESERVED_BANNER_HEIGHT} />}
        <View style={adLoaded ? styles.visibleAd : styles.hiddenAd}>
          <BannerAd
            key={`${placement}-${reloadKey}`}
            unitId={unitId}
            size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
            requestOptions={{
              requestNonPersonalizedAdsOnly,
            }}
            onAdLoaded={handleAdLoaded}
            onAdFailedToLoad={handleAdFailedToLoad}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adSlot: {
    width: '100%',
    minHeight: RESERVED_BANNER_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visibleAd: {
    width: '100%',
    alignItems: 'center',
  },
  hiddenAd: {
    position: 'absolute',
    opacity: 0,
  },
});

