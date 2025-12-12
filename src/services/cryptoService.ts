import { apiClient } from './api';
import { API_ENDPOINTS } from '@/config/api.config';

/**
 * Cryptographic Operations Service
 * Handles encryption and decryption API calls
 */
export const cryptoService = {
  /**
   * Encrypt plaintext using a specific key
   * @param ou - Organizational unit
   * @param key - Key name
   * @param plaintext - Data to encrypt (will be base64 encoded)
   * @param encryptionContext - Optional key-value pairs for AAD
   */
  async encrypt(
    ou: string,
    key: string,
    plaintext: string,
    encryptionContext?: Record<string, string>
  ): Promise<string> {
    // Convert plaintext to base64
    const plaintextBase64 = btoa(plaintext);

    const payload = {
      ou,
      key,
      plaintext: plaintextBase64,
      encryptionContext,
    };

    const response = await apiClient.post<{ ciphertextBlob: string }>(
      API_ENDPOINTS.crypto.encrypt(ou, key),
      payload
    );

    return response.data.ciphertextBlob;
  },

  /**
   * Decrypt ciphertext
   * @param ou - Organizational unit
   * @param key - Key name
   * @param ciphertextBlob - Encrypted data (base64)
   * @param encryptionContext - Optional key-value pairs (must match encryption)
   */
  async decrypt(
    ou: string,
    key: string,
    ciphertextBlob: string,
    encryptionContext?: Record<string, string>
  ): Promise<string> {
    const payload = {
      ou,
      key,
      ciphertextBlob,
      encryptionContext,
    };

    const response = await apiClient.post<{ plaintext: string }>(
      API_ENDPOINTS.crypto.decrypt(ou, key),
      payload
    );

    // Decode from base64
    const plaintext = atob(response.data.plaintext);
    return plaintext;
  },
};
