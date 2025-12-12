import { apiClient } from './api';
import { API_ENDPOINTS, DEFAULT_OU } from '@/config/api.config';
import type {
  KeyMetadata,
  CreateKeyRequest,
  KeyFilter,
  ListKeysResponse,
  RotationConfig,
} from '@/types/key.types';

/**
 * Key Management Service
 * Handles all API calls related to key management
 */
export const keyService = {
  /**
   * List all keys with optional filters
   */
  async listKeys(ou: string = DEFAULT_OU, filter?: KeyFilter): Promise<KeyMetadata[]> {
    const params: Record<string, any> = {};

    if (filter?.state && filter.state !== 'all') {
      params.keyState = filter.state;
    }

    const response = await apiClient.get<ListKeysResponse>(
      API_ENDPOINTS.keys.list(ou),
      { params }
    );

    return response.data.items || [];
  },

  /**
   * Get detailed information about a specific key
   */
  async getKey(ou: string, key: string): Promise<KeyMetadata> {
    const response = await apiClient.get<{ keyMetadata: KeyMetadata }>(
      API_ENDPOINTS.keys.describe(ou, key)
    );
    return response.data.keyMetadata;
  },

  /**
   * Create a new customer-managed key (CMK)
   */
  async createKey(data: CreateKeyRequest): Promise<KeyMetadata> {
    const response = await apiClient.post<{ keyMetadata: KeyMetadata }>(
      API_ENDPOINTS.keys.create(data.ou),
      data
    );
    return response.data.keyMetadata;
  },

  /**
   * Enable a disabled key
   */
  async enableKey(ou: string, key: string): Promise<void> {
    await apiClient.post(API_ENDPOINTS.keys.enable(ou, key), { ou, key });
  },

  /**
   * Disable an enabled key
   */
  async disableKey(ou: string, key: string): Promise<void> {
    await apiClient.post(API_ENDPOINTS.keys.disable(ou, key), { ou, key });
  },

  /**
   * Schedule a key for deletion
   */
  async scheduleKeyDeletion(ou: string, key: string, pendingWindowInDays: number = 30): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.keys.scheduleDelete(ou, key), {
      params: { pendingWindowInDays },
    });
  },

  /**
   * Cancel scheduled key deletion
   */
  async cancelKeyDeletion(ou: string, key: string): Promise<void> {
    await apiClient.post(API_ENDPOINTS.keys.cancelDelete(ou, key), { ou, key });
  },

  /**
   * Manually rotate a key (on-demand rotation)
   */
  async rotateKey(ou: string, key: string): Promise<void> {
    await apiClient.post(API_ENDPOINTS.keys.rotate(ou, key), { ou, key });
  },

  /**
   * Enable automatic key rotation
   */
  async enableKeyRotation(ou: string, key: string, rotationPeriodInDays: number): Promise<void> {
    await apiClient.post(API_ENDPOINTS.keys.enableRotation(ou, key), {
      ou,
      key,
      rotationPeriodInDays,
    });
  },

  /**
   * Disable automatic key rotation
   */
  async disableKeyRotation(ou: string, key: string): Promise<void> {
    await apiClient.post(API_ENDPOINTS.keys.disableRotation(ou, key), { ou, key });
  },

  /**
   * Get key rotation status
   */
  async getKeyRotationStatus(ou: string, key: string): Promise<RotationConfig> {
    const response = await apiClient.get<{ rotationConfig: RotationConfig }>(
      API_ENDPOINTS.keys.rotationStatus(ou, key)
    );
    return response.data.rotationConfig;
  },
};
