/**
 * Encrypt request payload
 */
export interface EncryptRequest {
  keyId: string;
  plaintext: string; // Base64 encoded
  encryptionContext?: Record<string, string>;
}

/**
 * Encrypt response
 */
export interface EncryptResponse {
  keyId: string;
  ciphertextBlob: string; // Base64 encoded
}

/**
 * Decrypt request payload
 */
export interface DecryptRequest {
  ciphertextBlob: string; // Base64 encoded
  encryptionContext?: Record<string, string>;
}

/**
 * Decrypt response
 */
export interface DecryptResponse {
  keyId: string;
  plaintext: string; // Base64 encoded
}
