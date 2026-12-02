import { useEffect, useState } from 'react';
import { AdMobService, AdMobState } from '../services/AdMobService';
import {
  AD_PLACEMENTS,
  AdPlacement,
  getBannerAdUnitId,
  getNativeAdUnitId,
} from '../config/ads';
import { useAuthStore } from '../store/useAuthStore';

export function useAds() {
  const isPro = useAuthStore(state => state.isPro);
  const [adState, setAdState] = useState<AdMobState>(() => AdMobService.getState());

  useEffect(() => {
    return AdMobService.subscribe(setAdState);
  }, []);

  const showAds = !isPro && adState.isInitialized && adState.canRequestAds;

  const isPlacementEnabled = (placement: AdPlacement): boolean => {
    return showAds && Boolean(AD_PLACEMENTS[placement]);
  };

  return {
    ...adState,
    isPro,
    showAds,
    isPlacementEnabled,
    getBannerUnitId: (placement: AdPlacement) =>
      showAds ? getBannerAdUnitId(placement) : null,
    getNativeUnitId: () => (showAds ? getNativeAdUnitId() : null),
  };
}

