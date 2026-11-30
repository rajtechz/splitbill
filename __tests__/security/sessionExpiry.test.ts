import { apiClient } from '../../src/services/api/client';
import { storage } from '../../src/services/storage';
import { useAuthStore } from '../../src/store/useAuthStore';

const mockUser = {
  id: 'usr_1',
  name: 'Test User',
  email: 'test@example.com',
  defaultCurrency: 'INR' as const,
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('Session expiry & missing token auto-logout', () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    useAuthStore.setState({
      isAuthenticated: true,
      currentUser: mockUser,
      isPro: false,
      isLoading: false,
      error: null,
      errorCode: null,
    });
  });

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
    jest.restoreAllMocks();
  });

  it('logs out automatically on initializeAuth when refreshToken is missing', async () => {
    jest.spyOn(storage, 'getItem').mockResolvedValue(mockUser);
    jest.spyOn(storage, 'getAuthToken').mockResolvedValue('access_tok');
    jest.spyOn(storage, 'getRefreshToken').mockResolvedValue(null);
    const clearSpy = jest.spyOn(storage, 'clearAuth').mockResolvedValue();

    await useAuthStore.getState().initializeAuth();

    expect(clearSpy).toHaveBeenCalled();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().currentUser).toBeNull();
  });

  it('logs out automatically on 401 when refreshToken is not available', async () => {
    jest.spyOn(storage, 'getAuthToken').mockResolvedValue('expired_access_tok');
    jest.spyOn(storage, 'getRefreshToken').mockResolvedValue(null);
    const clearSpy = jest.spyOn(storage, 'clearAuth').mockResolvedValue();

    apiClient.defaults.adapter = async config => {
      const error: any = new Error('Request failed with status code 401');
      error.config = config;
      error.response = { status: 401, data: { message: 'Unauthorized' }, headers: {}, config };
      throw error;
    };

    await expect(apiClient.post('/expenses', { amount: 400 })).rejects.toMatchObject({
      message: 'Session expired. Please log in again.',
    });

    expect(clearSpy).toHaveBeenCalled();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().currentUser).toBeNull();
  });
});
