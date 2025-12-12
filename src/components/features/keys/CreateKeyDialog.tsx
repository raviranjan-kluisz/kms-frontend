import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useCreateKey } from '@/state/hooks/useKeys';
import { DEFAULT_OU } from '@/config/api.config';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

export function CreateKeyDialog() {
  const navigate = useNavigate();
  const createKeyMutation = useCreateKey();
  const [keyName, setKeyName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!keyName.trim()) {
      return;
    }

    try {
      await createKeyMutation.mutateAsync({
        ou: DEFAULT_OU,
        key: keyName.trim(),
        desc: description.trim() || undefined,
        keySpec: 'AES_256',
      });

      // Navigate back to keys list on success
      navigate('/keys');
    } catch (error) {
      // Error is handled by the mutation
      console.error('Failed to create key:', error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-8">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Create New Key</CardTitle>
              <CardDescription>
                Create a new customer-managed encryption key (CMK)
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/keys')}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Key Name */}
            <div className="space-y-2">
              <Label htmlFor="keyName">
                Key Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="keyName"
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
                placeholder="e.g., production-data-key"
                required
                disabled={createKeyMutation.isPending}
              />
              <p className="text-sm text-gray-500">
                A unique name to identify this key
              </p>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g., Key for encrypting production database"
                disabled={createKeyMutation.isPending}
              />
              <p className="text-sm text-gray-500">
                A brief description of what this key will be used for
              </p>
            </div>

            {/* Key Spec Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <p className="text-sm text-blue-800">
                <strong>Key Specification:</strong> AES-256 (default)
              </p>
              <p className="text-sm text-blue-700 mt-1">
                This key will use AES-256 encryption algorithm
              </p>
            </div>

            {/* OU Info */}
            <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
              <p className="text-sm text-gray-700">
                <strong>Organizational Unit:</strong>
              </p>
              <p className="text-xs text-gray-600 font-mono mt-1 break-all">
                {DEFAULT_OU}
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white"
                disabled={!keyName.trim() || createKeyMutation.isPending}
                isLoading={createKeyMutation.isPending}
              >
                Create Key
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/keys')}
                disabled={createKeyMutation.isPending}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
