import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogContent, DialogFooter } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';

interface ScheduleKeyDeletionDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (pendingWindowInDays: number) => void;
  keyName: string;
  isLoading?: boolean;
}

export function ScheduleKeyDeletionDialog({
  open,
  onClose,
  onConfirm,
  keyName,
  isLoading = false,
}: ScheduleKeyDeletionDialogProps) {
  const [pendingWindowInDays, setPendingWindowInDays] = useState('30');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const days = parseInt(pendingWindowInDays);

    if (isNaN(days)) {
      setError('Please enter a valid number');
      return;
    }

    if (days < 7 || days > 30) {
      setError('Waiting period must be between 7 and 30 days');
      return;
    }

    onConfirm(days);
  };

  const handleClose = () => {
    if (!isLoading) {
      setPendingWindowInDays('30');
      setError('');
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose}>
      <form onSubmit={handleSubmit}>
        <DialogHeader>
          <DialogTitle>Schedule Key Deletion</DialogTitle>
          <DialogDescription>
            Schedule the deletion of key: <strong>{keyName}</strong>
          </DialogDescription>
        </DialogHeader>

        <DialogContent>
          <div className="space-y-4">
            {/* Warning */}
            <div className="bg-red-50 border border-red-200 rounded-md p-4 flex gap-3">
              <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-red-800">
                <p className="font-semibold mb-1">Warning: This action cannot be undone after the waiting period!</p>
                <p>
                  Deleting a key will permanently destroy all key material and metadata.
                  Any data encrypted with this key will become unrecoverable.
                </p>
              </div>
            </div>

            {/* Waiting Period Input */}
            <div className="space-y-2">
              <Label htmlFor="pendingWindowInDays">
                Waiting Period (in days) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="pendingWindowInDays"
                type="number"
                min="7"
                max="30"
                value={pendingWindowInDays}
                onChange={(e) => {
                  setPendingWindowInDays(e.target.value);
                  setError('');
                }}
                placeholder="30"
                disabled={isLoading}
                className={error ? 'border-red-500' : ''}
              />
              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}
              <p className="text-sm text-gray-500">
                Enter the number of days (7-30) before the key is permanently deleted.
                During this period, you can cancel the deletion.
              </p>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> The key will enter a "Pending Deletion" state and cannot be
                used for any cryptographic operations during the waiting period.
              </p>
            </div>

            {/* Confirmation Text */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                To confirm, please review:
              </Label>
              <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                <li>Key will be scheduled for deletion in {pendingWindowInDays || '?'} days</li>
                <li>Key will be unusable immediately</li>
                <li>Deletion can be cancelled within the waiting period</li>
                <li>After {pendingWindowInDays || '?'} days, key will be permanently deleted</li>
              </ul>
            </div>
          </div>
        </DialogContent>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="destructive"
            disabled={isLoading}
            isLoading={isLoading}
            className="bg-red-600 hover:bg-red-700"
          >
            Schedule Deletion
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
