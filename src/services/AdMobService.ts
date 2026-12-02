import { Platform } from 'react-native';
import mobileAds, {
  AdsConsent,
  AdsConsentStatus,
  MaxAdContentRating,
} from 'react-native-google-mobile-ads';

export interface AdMobState {
  isInitializing: boolean;
  isInitialized: boolean;
  canRequestAds: boolean;
  consentStatus: AdsConsentStatus;
  requestNonPersonalizedAdsOnly: boolean;
  lastError: string | null;
}

type AdMobListener = (state: AdMobState) => void;

class AdMobServiceImpl {
  private state: AdMobState = {
    isInitializing: false,
    isInitialized: false,
    canRequestAds: false,
    consentStatus: AdsConsentStatus.UNKNOWN,
    requestNonPersonalizedAdsOnly: true,
    lastError: null,
  };

  private initPromise: Promise<void> | null = null;
  private listeners: Set<AdMobListener> = new Set();

  getState(): AdMobState {
    return this.state;
  }

  subscribe(listener: AdMobListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setState(partial: Partial<AdMobState>) {
    this.state = { ...this.state, ...partial };
    this.listeners.forEach(listener => listener(this.state));
  }

  /**
   * Initializes Google UMP consent and Mobile Ads SDK once during app startup.
   * Non-blocking and safe against duplicate calls or offline/network errors.
   */
  async initialize(): Promise<void> {
    if (this.state.isInitialized) {
      return;
    }
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = this.runInitialization();
    return this.initPromise;
  }

  private async runInitialization(): Promise<void> {
    this.setState({ isInitializing: true, lastError: null });

    let canRequestAds = false;
    let consentStatus = AdsConsentStatus.UNKNOWN;
    let requestNonPersonalizedAdsOnly = true;

    try {
      const consentInfo = await AdsConsent.gatherConsent();
      canRequestAds = consentInfo.canRequestAds;
      consentStatus = consentInfo.status;

      // Respect user consent choices without hardcoding consent as granted.
      if (canRequestAds) {
        try {
          const choices = await AdsConsent.getUserChoices();
          requestNonPersonalizedAdsOnly = !choices.selectPersonalisedAds;
        } catch {
          requestNonPersonalizedAdsOnly =
            consentStatus !== AdsConsentStatus.NOT_REQUIRED &&
            consentStatus !== AdsConsentStatus.OBTAINED;
        }
      }
    } catch (error: any) {
      // UMP may fail offline or when no consent form is configured; fall back to NPA-safe state.
      const msg = error?.message || 'Consent check failed';
      if (__DEV__) {
        console.warn(`[AdMobService:${Platform.OS}] UMP consent check skipped/failed:`, msg);
      }
      try {
        const fallbackInfo = await AdsConsent.getConsentInfo();
        canRequestAds = fallbackInfo.canRequestAds;
        consentStatus = fallbackInfo.status;
      } catch {
        // If consent info is unavailable, allow non-personalized requests only if UMP isn't blocking.
        canRequestAds = true;
      }
      requestNonPersonalizedAdsOnly = true;
    }

    try {
      await mobileAds().setRequestConfiguration({
        maxAdContentRating: MaxAdContentRating.PG,
        tagForChildDirectedTreatment: false,
        tagForUnderAgeOfConsent: false,
      });

      await mobileAds().initialize();

      this.setState({
        isInitializing: false,
        isInitialized: true,
        canRequestAds,
        consentStatus,
        requestNonPersonalizedAdsOnly,
      });
    } catch (error: any) {
      const errMsg = error?.message || 'Mobile Ads SDK initialization failed';
      if (__DEV__) {
        console.warn(`[AdMobService:${Platform.OS}] SDK init error:`, errMsg);
      }
      this.setState({
        isInitializing: false,
        isInitialized: false,
        canRequestAds: false,
        lastError: errMsg,
      });
    } finally {
      this.initPromise = null;
    }
  }
}

export const AdMobService = new AdMobServiceImpl();

