import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { keyService } from '@/services/keyService';
import { DEFAULT_OU } from '@/config/api.config';
import { handleApiError } from '@/services/api';
import type { CreateKeyRequest } from '@/types/key.types';

/**
 * Query keys for React Query
 */
const QUERY_KEYS = {
  keys: (ou: string, filter?: unknown) => ['keys', ou, filter],
  key: (ou: string, keyId: string) => ['keys', ou, keyId],
  rotationStatus: (ou: string, keyId: string) => ['keys', ou, keyId, 'rotation'],
};

/**
 * Hook to fetch list of keys
 */
export function useKeys(ou: string = DEFAULT_OU) {
  return useQuery({
    queryKey: QUERY_KEYS.keys(ou),
    queryFn: () => keyService.listKeys(ou),
  });
}

/**
 * Hook to fetch a single key
 */
export function useKey(keyName: string, ou: string = DEFAULT_OU) {
  return useQuery({
    queryKey: QUERY_KEYS.key(ou, keyName),
    queryFn: () => keyService.getKey(ou, keyName),
    enabled: !!keyName,
  });
}

/**
 * Hook to create a new key
 */
export function useCreateKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateKeyRequest) => keyService.createKey(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['keys', variables.ou] });
      toast.success('Key created successfully');
    },
    onError: (error) => {
      toast.error(`Failed to create key: ${handleApiError(error)}`);
    },
  });
}

/**
 * Hook to enable a key
 */
export function useEnableKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ou, key }: { ou: string; key: string }) => keyService.enableKey(ou, key),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['keys', variables.ou] });
      toast.success('Key enabled successfully');
    },
    onError: (error) => {
      toast.error(`Failed to enable key: ${handleApiError(error)}`);
    },
  });
}

/**
 * Hook to disable a key
 */
export function useDisableKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ou, key }: { ou: string; key: string }) => keyService.disableKey(ou, key),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['keys', variables.ou] });
      toast.success('Key disabled successfully');
    },
    onError: (error) => {
      toast.error(`Failed to disable key: ${handleApiError(error)}`);
    },
  });
}

/**
 * Hook to schedule key deletion
 */
export function useScheduleKeyDeletion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ou, key, pendingWindowInDays }: { ou: string; key: string; pendingWindowInDays: number }) =>
      keyService.scheduleKeyDeletion(ou, key, pendingWindowInDays),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['keys', variables.ou] });
      toast.success('Key deletion scheduled');
    },
    onError: (error) => {
      toast.error(`Failed to schedule deletion: ${handleApiError(error)}`);
    },
  });
}

/**
 * Hook to cancel key deletion
 */
export function useCancelKeyDeletion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ou, key }: { ou: string; key: string }) => keyService.cancelKeyDeletion(ou, key),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['keys', variables.ou] });
      toast.success('Key deletion cancelled');
    },
    onError: (error) => {
      toast.error(`Failed to cancel deletion: ${handleApiError(error)}`);
    },
  });
}

/**
 * Hook to rotate a key
 */
export function useRotateKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ou, key }: { ou: string; key: string }) => keyService.rotateKey(ou, key),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['keys', variables.ou] });
      toast.success('Key rotated successfully');
    },
    onError: (error) => {
      toast.error(`Failed to rotate key: ${handleApiError(error)}`);
    },
  });
}

/**
 * Hook to enable key rotation
 */
export function useEnableKeyRotation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ou, key, rotationPeriodInDays }: { ou: string; key: string; rotationPeriodInDays: number }) =>
      keyService.enableKeyRotation(ou, key, rotationPeriodInDays),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.key(variables.ou, variables.key) });
      toast.success('Automatic key rotation enabled');
    },
    onError: (error) => {
      toast.error(`Failed to enable rotation: ${handleApiError(error)}`);
    },
  });
}

/**
 * Hook to disable key rotation
 */
export function useDisableKeyRotation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ou, key }: { ou: string; key: string }) => keyService.disableKeyRotation(ou, key),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.key(variables.ou, variables.key) });
      toast.success('Automatic key rotation disabled');
    },
    onError: (error) => {
      toast.error(`Failed to disable rotation: ${handleApiError(error)}`);
    },
  });
}

/**
 * Hook to get key rotation status
 */
export function useKeyRotationStatus(ou: string, key: string) {
  return useQuery({
    queryKey: QUERY_KEYS.rotationStatus(ou, key),
    queryFn: () => keyService.getKeyRotationStatus(ou, key),
    enabled: !!ou && !!key,
  });
}
