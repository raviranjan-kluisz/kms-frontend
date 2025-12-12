import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCw, Trash2, Power, PowerOff, XCircle } from 'lucide-react';
import { useKey, useEnableKey, useDisableKey, useRotateKey, useEnableKeyRotation, useDisableKeyRotation, useScheduleKeyDeletion, useCancelKeyDeletion } from '@/state/hooks/useKeys';
import { DEFAULT_OU } from '@/config/api.config';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ScheduleKeyDeletionDialog } from '@/components/features/keys/ScheduleKeyDeletionDialog';
import { formatDate } from '@/utils/formatters';
import type { KeyState } from '@/types/key.types';
import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';

export default function KeyDetailPage() {
  const { keyId } = useParams<{ keyId: string }>();
  const navigate = useNavigate();
  const { data: key, isLoading, error } = useKey(keyId!, DEFAULT_OU);
  const enableKeyMutation = useEnableKey();
  const disableKeyMutation = useDisableKey();
  const rotateKeyMutation = useRotateKey();
  const enableRotationMutation = useEnableKeyRotation();
  const disableRotationMutation = useDisableKeyRotation();
  const deleteKeyMutation = useScheduleKeyDeletion();
  const cancelDeletionMutation = useCancelKeyDeletion();

  const [rotationDays, setRotationDays] = useState('365');
  const [deletionDialogOpen, setDeletionDialogOpen] = useState(false);

  const getKeyStateBadge = (state: KeyState) => {
    switch (state) {
      case 'ENABLED':
        return <Badge variant="success">Enabled</Badge>;
      case 'DISABLED':
        return <Badge variant="warning">Disabled</Badge>;
      case 'PENDING_DELETION':
        return <Badge variant="danger">Pending Deletion</Badge>;
      default:
        return <Badge>{state}</Badge>;
    }
  };

  const handleEnableRotation = () => {
    const days = parseInt(rotationDays);
    if (days < 1 || days > 365) {
      alert('Rotation period must be between 1 and 365 days');
      return;
    }
    enableRotationMutation.mutate({ ou: DEFAULT_OU, key: keyId!, rotationPeriodInDays: days });
  };

  const handleDisableRotation = () => {
    if (confirm('Are you sure you want to disable automatic key rotation?')) {
      disableRotationMutation.mutate({ ou: DEFAULT_OU, key: keyId! });
    }
  };

  const handleScheduleDeletion = () => {
    setDeletionDialogOpen(true);
  };

  const handleConfirmDeletion = (pendingWindowInDays: number) => {
    deleteKeyMutation.mutate(
      { ou: DEFAULT_OU, key: keyId!, pendingWindowInDays },
      {
        onSuccess: () => {
          setDeletionDialogOpen(false);
        },
      }
    );
  };

  const handleCancelDeletion = () => {
    if (confirm(`Are you sure you want to cancel the scheduled deletion for key "${keyId}"?`)) {
      cancelDeletionMutation.mutate({ ou: DEFAULT_OU, key: keyId! });
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error || !key) {
    return (
      <div className="flex items-center justify-center p-8">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Error Loading Key</CardTitle>
            <CardDescription>
              {error?.message || 'Key not found'}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/keys')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{key.key}</h1>
          </div>
          {getKeyStateBadge(key.keyState)}
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => rotateKeyMutation.mutate({ ou: DEFAULT_OU, key: keyId! })}
            disabled={key.keyState !== 'ENABLED' || rotateKeyMutation.isPending}
          >
            <RotateCw className="h-4 w-4 mr-2" />
            Rotate Key
          </Button>
          {key.keyState === 'ENABLED' ? (
            <Button
              variant="outline"
              onClick={() => disableKeyMutation.mutate({ ou: DEFAULT_OU, key: keyId! })}
              disabled={disableKeyMutation.isPending}
            >
              <PowerOff className="h-4 w-4 mr-2" />
              Disable
            </Button>
          ) : key.keyState === 'DISABLED' ? (
            <Button
              variant="outline"
              onClick={() => enableKeyMutation.mutate({ ou: DEFAULT_OU, key: keyId! })}
              disabled={enableKeyMutation.isPending}
            >
              <Power className="h-4 w-4 mr-2" />
              Enable
            </Button>
          ) : null}
          {key.keyState === 'PENDING_DELETION' ? (
            <Button
              variant="outline"
              onClick={handleCancelDeletion}
              disabled={cancelDeletionMutation.isPending}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Cancel Deletion
            </Button>
          ) : (
            <Button
              variant="destructive"
              onClick={handleScheduleDeletion}
              disabled={deleteKeyMutation.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Schedule Deletion
            </Button>
          )}
        </div>
      </div>

      {/* Key Information */}
      <Card>
        <CardHeader>
          <CardTitle>Key Information</CardTitle>
          <CardDescription>General details about this encryption key</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-500 mb-1">Description</p>
              <p className="font-medium">{key.desc || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Status</p>
              <p>{getKeyStateBadge(key.keyState)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Key Specification</p>
              <p className="font-medium">{key.keySpec}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Current Version</p>
              <p className="font-medium">{key.currentVersion}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Created</p>
              <p className="font-medium">{formatDate(new Date(key.createdAt * 1000), 'PPPp')}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Created By</p>
              <p className="font-medium">{key.createdBy || '-'}</p>
            </div>
            {key.deletionDate && (
              <div>
                <p className="text-sm text-gray-500 mb-1">Scheduled Deletion</p>
                <p className="font-medium text-red-600">
                  {formatDate(new Date(key.deletionDate * 1000), 'PPPp')}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Rotation Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Automatic Key Rotation</CardTitle>
          <CardDescription>
            Configure automatic key rotation to enhance security
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Rotation Status</p>
                <p className="text-sm text-gray-500">
                  {key.rotationConfig?.rotationEnabled
                    ? 'Automatic rotation is enabled'
                    : 'Automatic rotation is disabled'}
                </p>
              </div>
              <Badge variant={key.rotationConfig?.rotationEnabled ? 'success' : 'secondary'}>
                {key.rotationConfig?.rotationEnabled ? 'Enabled' : 'Disabled'}
              </Badge>
            </div>

            {key.rotationConfig?.rotationEnabled ? (
              <>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Rotation Period</p>
                  <p className="font-medium">Every {key.rotationConfig.rotationPeriodInDays} days</p>
                </div>
                {key.rotationConfig.nextRotationTime && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Next Rotation</p>
                    <p className="font-medium">
                      {formatDate(new Date(key.rotationConfig.nextRotationTime * 1000), 'PPPp')}
                    </p>
                  </div>
                )}
                <div className="pt-4">
                  <Button
                    variant="outline"
                    onClick={handleDisableRotation}
                    disabled={disableRotationMutation.isPending}
                  >
                    Disable Automatic Rotation
                  </Button>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="rotationDays">Rotation Period (days)</Label>
                  <Input
                    id="rotationDays"
                    type="number"
                    min="1"
                    max="365"
                    value={rotationDays}
                    onChange={(e) => setRotationDays(e.target.value)}
                    placeholder="365"
                  />
                  <p className="text-sm text-gray-500">
                    Keys will automatically rotate every specified number of days (1-365)
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={handleEnableRotation}
                  disabled={enableRotationMutation.isPending || !rotationDays}
                >
                  Enable Automatic Rotation
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Usage */}
      <Card>
        <CardHeader>
          <CardTitle>Key Usage</CardTitle>
          <CardDescription>
            Use this key for encryption and decryption operations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Button
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => navigate(`/encrypt?keyId=${key.key}`)}
              disabled={key.keyState !== 'ENABLED'}
            >
              Encrypt Data
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/decrypt')}
            >
              Decrypt Data
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Schedule Key Deletion Dialog */}
      <ScheduleKeyDeletionDialog
        open={deletionDialogOpen}
        onClose={() => setDeletionDialogOpen(false)}
        onConfirm={handleConfirmDeletion}
        keyName={keyId || ''}
        isLoading={deleteKeyMutation.isPending}
      />
    </div>
  );
}
