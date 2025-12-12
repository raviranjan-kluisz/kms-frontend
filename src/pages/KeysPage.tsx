import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Power, PowerOff, RotateCw, Trash2, XCircle } from 'lucide-react';
import { useKeys, useEnableKey, useDisableKey, useScheduleKeyDeletion, useCancelKeyDeletion, useRotateKey } from '@/state/hooks/useKeys';
import { DEFAULT_OU } from '@/config/api.config';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { ScheduleKeyDeletionDialog } from '@/components/features/keys/ScheduleKeyDeletionDialog';
import { formatDate } from '@/utils/formatters';
import type { KeyState } from '@/types/key.types';

export default function KeysPage() {
  const navigate = useNavigate();
  const { data: keys, isLoading, error } = useKeys(DEFAULT_OU);
  const [filter, setFilter] = useState<'all' | KeyState>('all');
  const [deletionDialogOpen, setDeletionDialogOpen] = useState(false);
  const [selectedKeyForDeletion, setSelectedKeyForDeletion] = useState<string>('');
  const enableKeyMutation = useEnableKey();
  const disableKeyMutation = useDisableKey();
  const deleteKeyMutation = useScheduleKeyDeletion();
  const cancelDeletionMutation = useCancelKeyDeletion();
  const rotateKeyMutation = useRotateKey();

  const filteredKeys = keys?.filter((key) =>
    filter === 'all' ? true : key.keyState === filter
  );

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

  const handleEnableKey = (keyName: string) => {
    enableKeyMutation.mutate({ ou: DEFAULT_OU, key: keyName });
  };

  const handleDisableKey = (keyName: string) => {
    disableKeyMutation.mutate({ ou: DEFAULT_OU, key: keyName });
  };

  const handleRotateKey = (keyName: string) => {
    if (confirm(`Are you sure you want to rotate the key "${keyName}"?`)) {
      rotateKeyMutation.mutate({ ou: DEFAULT_OU, key: keyName });
    }
  };

  const handleDeleteKey = (keyName: string) => {
    setSelectedKeyForDeletion(keyName);
    setDeletionDialogOpen(true);
  };

  const handleConfirmDeletion = (pendingWindowInDays: number) => {
    deleteKeyMutation.mutate(
      { ou: DEFAULT_OU, key: selectedKeyForDeletion, pendingWindowInDays },
      {
        onSuccess: () => {
          setDeletionDialogOpen(false);
          setSelectedKeyForDeletion('');
        },
      }
    );
  };

  const handleCancelDeletion = (keyName: string) => {
    if (confirm(`Are you sure you want to cancel the scheduled deletion for key "${keyName}"?`)) {
      cancelDeletionMutation.mutate({ ou: DEFAULT_OU, key: keyName });
    }
  };

  const handleRowClick = (keyName: string) => {
    navigate(`/keys/${keyName}`);
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-8">
        <Card className="max-w-md">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-red-600 mb-2">Error Loading Keys</h3>
            <p className="text-gray-600">{error.message}</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Customer-Managed Keys</h1>
          <p className="text-gray-500 mt-1">
            Create and manage encryption keys for your data
          </p>
        </div>
        <Button
          className="bg-blue-600 hover:bg-blue-700 text-white"
          onClick={() => navigate('/keys/create')}
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Key
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <Button
          className={filter === 'all' ? 'bg-blue-600 hover:bg-blue-700 text-white' : ''}
          variant={filter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
        >
          All Keys ({keys?.length || 0})
        </Button>
        <Button
          className={filter === 'ENABLED' ? 'bg-blue-600 hover:bg-blue-700 text-white' : ''}
          variant={filter === 'ENABLED' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('ENABLED')}
        >
          Enabled ({keys?.filter((k) => k.keyState === 'ENABLED').length || 0})
        </Button>
        <Button
          className={filter === 'DISABLED' ? 'bg-blue-600 hover:bg-blue-700 text-white' : ''}
          variant={filter === 'DISABLED' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('DISABLED')}
        >
          Disabled ({keys?.filter((k) => k.keyState === 'DISABLED').length || 0})
        </Button>
      </div>

      {/* Keys Table */}
      {!filteredKeys || filteredKeys.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center justify-center p-12">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">No keys found</h3>
              <p className="text-gray-500 mb-4">
                {keys && keys.length > 0
                  ? `No keys match the selected filter`
                  : `Get started by creating your first encryption key`}
              </p>
              <Button
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => navigate('/keys/create')}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Key
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Key Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Created By</TableHead>
                <TableHead>Key Specification</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredKeys.map((keyItem) => (
                <TableRow
                  key={keyItem.key}
                  className="cursor-pointer"
                  onClick={() => handleRowClick(keyItem.key)}
                >
                  <TableCell className="font-medium">{keyItem.key}</TableCell>
                  <TableCell>{getKeyStateBadge(keyItem.keyState)}</TableCell>
                  <TableCell>
                    {keyItem.createdAt
                      ? formatDate(new Date(keyItem.createdAt * 1000), 'PPPp')
                      : '-'}
                  </TableCell>
                  <TableCell>{keyItem.createdBy || 'system'}</TableCell>
                  <TableCell>{keyItem.keySpec}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu
                      items={[
                        {
                          label: 'Enable',
                          icon: Power,
                          onClick: () => handleEnableKey(keyItem.key),
                          show: keyItem.keyState === 'DISABLED',
                        },
                        {
                          label: 'Disable',
                          icon: PowerOff,
                          onClick: () => handleDisableKey(keyItem.key),
                          show: keyItem.keyState === 'ENABLED',
                        },
                        {
                          label: 'Rotate Key',
                          icon: RotateCw,
                          onClick: () => handleRotateKey(keyItem.key),
                          show: keyItem.keyState === 'ENABLED',
                        },
                        {
                          label: 'Schedule Key Deletion',
                          icon: Trash2,
                          onClick: () => handleDeleteKey(keyItem.key),
                          variant: 'destructive',
                          show: keyItem.keyState !== 'PENDING_DELETION',
                        },
                        {
                          label: 'Cancel Key Deletion',
                          icon: XCircle,
                          onClick: () => handleCancelDeletion(keyItem.key),
                          show: keyItem.keyState === 'PENDING_DELETION',
                        },
                      ]}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Schedule Key Deletion Dialog */}
      <ScheduleKeyDeletionDialog
        open={deletionDialogOpen}
        onClose={() => {
          setDeletionDialogOpen(false);
          setSelectedKeyForDeletion('');
        }}
        onConfirm={handleConfirmDeletion}
        keyName={selectedKeyForDeletion}
        isLoading={deleteKeyMutation.isPending}
      />
    </div>
  );
}
