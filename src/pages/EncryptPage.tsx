import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Lock, Copy, Check, Code } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { cryptoService } from '@/services/cryptoService';
import { useKeys } from '@/state/hooks/useKeys';
import { DEFAULT_OU } from '@/config/api.config';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';

export default function EncryptPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preselectedKeyId = searchParams.get('keyId');

  const { data: keys } = useKeys(DEFAULT_OU);
  const [selectedKeyId, setSelectedKeyId] = useState(preselectedKeyId || '');
  const [plaintext, setPlaintext] = useState('');
  const [ciphertext, setCiphertext] = useState('');
  const [copied, setCopied] = useState(false);

  const encryptMutation = useMutation({
    mutationFn: ({ keyName, plaintext }: { keyName: string; plaintext: string }) =>
      cryptoService.encrypt(DEFAULT_OU, keyName, plaintext),
    onSuccess: (data) => {
      setCiphertext(data);
      toast.success('Data encrypted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Encryption failed: ${error.message}`);
    },
  });

  const handleEncrypt = () => {
    if (!selectedKeyId) {
      toast.error('Please select a key');
      return;
    }
    if (!plaintext) {
      toast.error('Please enter text to encrypt');
      return;
    }
    encryptMutation.mutate({ keyName: selectedKeyId, plaintext });
  };

  const handleCopy = async () => {
    try {
      // Try modern clipboard API first
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(ciphertext);
      } else {
        // Fallback for non-HTTPS contexts
        const textArea = document.createElement('textarea');
        textArea.value = ciphertext;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
      toast.error('Failed to copy to clipboard');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Lock className="h-8 w-8 text-primary-600" />
          Encrypt Data
        </h1>
        <p className="text-gray-500 mt-1">
          Encrypt plaintext using a customer-managed key
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Encryption Configuration</CardTitle>
          <CardDescription>
            Select a key and enter the data you want to encrypt
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Key Selection */}
          <div className="space-y-2">
            <Label htmlFor="key-select">Select Key</Label>
            <select
              id="key-select"
              value={selectedKeyId}
              onChange={(e) => setSelectedKeyId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            >
              <option value="">-- Select a key --</option>
              {keys
                ?.filter((key) => key.keyState === 'ENABLED')
                .map((key) => (
                  <option key={key.key} value={key.key}>
                    {key.key}
                  </option>
                ))}
            </select>
          </div>

          {/* Plaintext Input */}
          <div className="space-y-2">
            <Label htmlFor="plaintext">Plaintext</Label>
            <textarea
              id="plaintext"
              value={plaintext}
              onChange={(e) => setPlaintext(e.target.value)}
              placeholder="Enter the text you want to encrypt..."
              className="flex min-h-[200px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            />
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 flex items-start justify-between gap-3">
              <div className="flex-1">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> Data should be Base64 encoded before encryption.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/base64')}
                className="flex-shrink-0"
              >
                <Code className="h-4 w-4 mr-2" />
                Encoder/Decoder
              </Button>
            </div>
          </div>

          {/* Encrypt Button */}
          <Button
            onClick={handleEncrypt}
            disabled={!selectedKeyId || !plaintext || encryptMutation.isPending}
            isLoading={encryptMutation.isPending}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Lock className="mr-2 h-4 w-4" />
            Encrypt Data
          </Button>
        </CardContent>
      </Card>

      {/* Ciphertext Output */}
      {ciphertext && (
        <Card>
          <CardHeader>
            <CardTitle>Encrypted Data (Ciphertext)</CardTitle>
            <CardDescription>
              Store this encrypted data securely. You'll need it to decrypt later.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <textarea
                value={ciphertext}
                readOnly
                className="flex min-h-[200px] w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-sm font-mono"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="absolute top-2 right-2"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </>
                )}
              </Button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> The key ID is embedded in the ciphertext, so
                you don't need to specify it when decrypting.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
