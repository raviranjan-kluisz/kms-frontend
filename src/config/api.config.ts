/**
 * API Configuration
 */

export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/key-management/v1',
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
};

/**
 * API Endpoints
 * Following the proto file structure: /api/key-management/v1/ou/{ou}/...
 */
export const API_ENDPOINTS = {
  // Key Management
  keys: {
    list: (ou: string) => `/ou/${ou}/keys`,
    create: (ou: string) => `/ou/${ou}/keys`,
    describe: (ou: string, key: string) => `/ou/${ou}/key/${key}`,
    enable: (ou: string, key: string) => `/ou/${ou}/key/${key}/enable`,
    disable: (ou: string, key: string) => `/ou/${ou}/key/${key}/disable`,
    scheduleDelete: (ou: string, key: string) => `/ou/${ou}/key/${key}`,
    cancelDelete: (ou: string, key: string) => `/ou/${ou}/key/${key}/cancel-deletion`,
    rotate: (ou: string, key: string) => `/ou/${ou}/key/${key}/rotate`,
    enableRotation: (ou: string, key: string) => `/ou/${ou}/key/${key}/enable-rotation`,
    disableRotation: (ou: string, key: string) => `/ou/${ou}/key/${key}/disable-rotation`,
    rotationStatus: (ou: string, key: string) => `/ou/${ou}/key/${key}/rotation-status`,
  },

  // Cryptographic Operations
  crypto: {
    encrypt: (ou: string, key: string) => `/ou/${ou}/key/${key}/encrypt`,
    decrypt: (ou: string, key: string) => `/ou/${ou}/key/${key}/decrypt`,
  },
} as const;

/**
 * Default OU - Hardcoded for testing
 * TODO: Get this from user authentication context in production
 */
export const DEFAULT_OU = '640b204a-110f-4a18-9152-36002883af54';
