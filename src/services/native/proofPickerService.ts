import { NativeModules, Platform } from 'react-native';

export interface PickedProofFile {
  uri: string;
  base64: string;
  mimeType: string;
  fileName: string;
  size?: number;
  isImage: boolean;
}

const getNativePicker = () => {
  if (Platform.OS === 'ios') {
    return NativeModules.PermissionManager;
  }
  return NativeModules.ProofPicker;
};

export const proofPickerService = {
  async pickFromGallery(): Promise<PickedProofFile | null> {
    const picker = getNativePicker();
    if (!picker?.pickImageFromGallery) {
      throw new Error('Native gallery picker is unavailable. Please rebuild the app.');
    }
    try {
      return await picker.pickImageFromGallery();
    } catch (err: any) {
      if (err?.code === 'CANCELLED') return null;
      throw err;
    }
  },

  async pickFromCamera(): Promise<PickedProofFile | null> {
    const picker = getNativePicker();
    if (!picker?.pickImageFromCamera) {
      throw new Error('Native camera picker is unavailable. Please rebuild the app.');
    }
    try {
      return await picker.pickImageFromCamera();
    } catch (err: any) {
      if (err?.code === 'CANCELLED') return null;
      throw err;
    }
  },

  async pickDocument(): Promise<PickedProofFile | null> {
    const picker = getNativePicker();
    if (!picker?.pickDocument) {
      throw new Error('Native document picker is unavailable. Please rebuild the app.');
    }
    try {
      return await picker.pickDocument();
    } catch (err: any) {
      if (err?.code === 'CANCELLED') return null;
      throw err;
    }
  },
};

