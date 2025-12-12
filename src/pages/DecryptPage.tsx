import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Unlock, Copy, Check, Code } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { cryptoService } from '@/services/cryptoService';
import { useKeys } from '@/state/hooks/useKeys';
import { DEFAULT_OU } from '@/config/api.config';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Label } from '@/components/ui/Label';

export default function DecryptPage() {
  const navigate = useNavigate();
  const { data: keys } = useKeys(DEFAULT_OU);
  const [selectedKeyId, setSelectedKeyId] = useState('');
  const [ciphertext, setCiphertext] = useState('');
  const [plaintext, setPlaintext] = useState('');
  const [copied, setCopied] = useState(false);

  const decryptMutation = useMutation({
    mutationFn: ({ keyName, ciphertext }: { keyName: string; ciphertext: string }) =>
      cryptoService.decrypt(DEFAULT_OU, keyName, ciphertext),
    onSuccess: (data) => {
      setPlaintext(data);
      toast.success('Data decrypted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Decryption failed: ${error.message}`);
    },
  });

  const handleDecrypt = () => {
    if (!selectedKeyId) {
      toast.error('Please select a key');
      return;
    }
    if (!ciphertext) {
      toast.error('Please enter ciphertext to decrypt');
      return;
    }
    decryptMutation.mutate({ keyName: selectedKeyId, ciphertext });
  };

  const handleCopy = async () => {
    try {
      // Try modern clipboard API first
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(plaintext);
      } else {
        // Fallback for non-HTTPS contexts
        const textArea = document.createElement('textarea');
        textArea.value = plaintext;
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
          <Unlock className="h-8 w-8 text-primary-600" />
          Decrypt Data
        </h1>
        <p className="text-gray-500 mt-1">
          Decrypt ciphertext using the embedded key information
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Decryption Configuration</CardTitle>
          <CardDescription>
            Enter the encrypted data (ciphertext) to decrypt it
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

          {/* Ciphertext Input */}
          <div className="space-y-2">
            <Label htmlFor="ciphertext">Ciphertext</Label>
            <textarea
              id="ciphertext"
              value={ciphertext}
              onChange={(e) => setCiphertext(e.target.value)}
              placeholder="Paste the encrypted data here..."
              className="flex min-h-[200px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> Select the key that was used to encrypt this data.
              Make sure you have permission to use the key.
            </p>
          </div>

          {/* Decrypt Button */}
          <Button
            onClick={handleDecrypt}
            disabled={!selectedKeyId || !ciphertext || decryptMutation.isPending}
            isLoading={decryptMutation.isPending}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Unlock className="mr-2 h-4 w-4" />
            Decrypt Data
          </Button>
        </CardContent>
      </Card>

      {/* Plaintext Output */}
      {plaintext && (
        <Card>
          <CardHeader>
            <CardTitle>Decrypted Data (Plaintext)</CardTitle>
            <CardDescription>
              The original data has been successfully decrypted
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <textarea
                value={plaintext}
                readOnly
                className="flex min-h-[200px] w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-sm"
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

            <div className="bg-blue-50 border border-blue-200 rounded-md p-3 flex items-start justify-between gap-3">
              <div className="flex-1">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> The decrypted data is Base64 encoded. Use the encoder/decoder to convert it to plain text.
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

            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
              <p className="text-sm text-yellow-800">
                <strong>Warning:</strong> Handle decrypted data with care. Do not
                share sensitive information over insecure channels.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
