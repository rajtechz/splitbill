import { Platform } from 'react-native';
import { TestIds } from 'react-native-google-mobile-ads';

export type AdPlacement = 'home' | 'groups' | 'activity' | 'groupDetails' | 'nativeFeed';

export interface PlatformAdConfig {
  appId: string | null;
  bannerUnitId: string | null;
  nativeUnitId: string | null;
}

/**
 * Centralized Google AdMob configuration for SplitMate.
 *
 * - Development builds (__DEV__ === true) ALWAYS use Google's official TestIds.
 * - Production builds use the platform-specific AdMob IDs below.
 * - Never click live ads during testing.
 */
export const ADMOB_APP_IDS = {
  android: 'ca-app-pub-4226608560523590~1498136574',
  ios: 'ca-app-pub-4226608560523590~3254905520',
};

export const PRODUCTION_AD_UNITS: Record<'android' | 'ios', PlatformAdConfig> = {
  android: {
    appId: ADMOB_APP_IDS.android,
    bannerUnitId: 'ca-app-pub-4226608560523590/2744603789',
    nativeUnitId: null,
  },
  ios: {
    appId: ADMOB_APP_IDS.ios,
    bannerUnitId: 'ca-app-pub-4226608560523590/2973115755',
    nativeUnitId: null,
  },
};

export const AD_PLACEMENTS: Record<AdPlacement, boolean> = {
  home: true,
  groups: true,
  activity: true,
  groupDetails: true,
  // Native ads remain disabled by default until explicitly enabled and configured.
  nativeFeed: false,
};

export const AD_RETRY_CONFIG = {
  maxRetries: 3,
  baseDelayMs: 2500,
  maxDelayMs: 20000,
};

/**
 * Set to true only when ready to serve live production ads in release builds.
 * Development (__DEV__) always forces Google TestIds regardless of this flag.
 */
export const USE_TEST_ADS = __DEV__;

export function getBannerAdUnitId(placement: AdPlacement): string | null {
  if (!AD_PLACEMENTS[placement]) {
    return null;
  }

  if (USE_TEST_ADS) {
    return TestIds.ADAPTIVE_BANNER;
  }

  const platformConfig = Platform.OS === 'ios' ? PRODUCTION_AD_UNITS.ios : PRODUCTION_AD_UNITS.android;
  return platformConfig.bannerUnitId;
}

export function getNativeAdUnitId(): string | null {
  if (!AD_PLACEMENTS.nativeFeed) {
    return null;
  }

  if (USE_TEST_ADS) {
    return TestIds.NATIVE;
  }

  const platformConfig = Platform.OS === 'ios' ? PRODUCTION_AD_UNITS.ios : PRODUCTION_AD_UNITS.android;
  return platformConfig.nativeUnitId;
}

