import { Linking } from 'react-native';
import { config } from '../app/config';
import { triggerGlobalAlert } from '../context/AlertContext';

/**
 * Opens a SplitMate website page (e.g. /privacy or /terms) in the device browser.
 */
export const openWebsitePage = async (path: '/privacy' | '/terms' | '/delete-account'): Promise<void> => {
  const base = config.websiteBaseUrl.replace(/\/+$/, '');
  const url = `${base}${path}`;

  try {
    await Linking.openURL(url);
  } catch {
    triggerGlobalAlert({
      title: 'Unable to Open Browser',
      message: `Please visit ${url} in your browser to view this page.`,
      variant: 'info',
      confirmText: 'OK',
    });
  }
};

export const openPrivacyPolicy = () => openWebsitePage('/privacy');
export const openTermsOfService = () => openWebsitePage('/terms');
export const openAccountDeletionPolicy = () => openWebsitePage('/delete-account');

