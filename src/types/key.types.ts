/**
 * Key state enum - matches proto KeyState
 */
export type KeyState = 'ENABLED' | 'DISABLED' | 'PENDING_DELETION';

/**
 * Key spec enum - matches proto KeySpec
 */
export type KeySpec = 'AES_256' | 'AES_128';

/**
 * Rotation config - matches proto RotationConfig
 */
export interface RotationConfig {
  rotationEnabled: boolean;
  rotationPeriodInDays: number;
  nextRotationTime?: number; // Unix timestamp
  lastRotationTime?: number; // Unix timestamp
}

/**
 * Key metadata - matches proto KeyMetadata
 */
export interface KeyMetadata {
  ou: string;
  key: string; // Key name/identifier
  desc: string; // Description
  keyState: KeyState;
  createdAt: number; // Unix timestamp
  updatedAt: number; // Unix timestamp
  createdBy: string;
  keySpec: KeySpec;
  currentVersion: number;
  tags?: Record<string, string>;
  rotationConfig?: RotationConfig;
  deletionDate?: number; // Unix timestamp
}

/**
 * Request payload for creating a new key - matches proto CreateKeyRequest
 */
export interface CreateKeyRequest {
  ou: string;
  key: string; // Key name
  desc?: string;
  keySpec?: KeySpec;
  tags?: Record<string, string>;
}

/**
 * Filter options for listing keys
 */
export interface KeyFilter {
  state?: 'all' | KeyState;
  search?: string;
}

/**
 * List keys request - matches proto ListKeysRequest
 */
export interface ListKeysRequest {
  ou: string;
  offset?: number;
  limit?: number;
  orderBy?: string;
  sortOrder?: 'asc' | 'desc';
  keyState?: KeyState;
}

/**
 * List keys response - matches proto ListKeysResponse
 */
export interface ListKeysResponse {
  count: number;
  items: KeyMetadata[];
}

/**
 * Pagination info
 */
export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
