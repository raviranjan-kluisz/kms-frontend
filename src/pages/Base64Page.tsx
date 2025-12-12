import { useState } from 'react';
import { Code, ArrowRight, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Label } from '@/components/ui/Label';

export default function Base64Page() {
  const [plainText, setPlainText] = useState('');
  const [encodedText, setEncodedText] = useState('');
  const [base64Input, setBase64Input] = useState('');
  const [decodedText, setDecodedText] = useState('');
  const [copiedEncode, setCopiedEncode] = useState(false);
  const [copiedDecode, setCopiedDecode] = useState(false);

  const handleEncode = () => {
    if (!plainText) {
      toast.error('Please enter text to encode');
      return;
    }
    try {
      const encoded = btoa(plainText);
      setEncodedText(encoded);
      toast.success('Text encoded to Base64');
    } catch (error) {
      toast.error('Failed to encode text. Make sure it contains only valid characters.');
    }
  };

  const handleDecode = () => {
    if (!base64Input) {
      toast.error('Please enter Base64 text to decode');
      return;
    }
    try {
      const decoded = atob(base64Input);
      setDecodedText(decoded);
      toast.success('Base64 decoded successfully');
    } catch (error) {
      toast.error('Failed to decode. Make sure the input is valid Base64.');
    }
  };

  const handleCopyEncoded = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(encodedText);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = encodedText;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopiedEncode(true);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopiedEncode(false), 2000);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const handleCopyDecoded = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(decodedText);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = decodedText;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopiedDecode(true);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopiedDecode(false), 2000);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Code className="h-8 w-8 text-primary-600" />
          Base64 Encoder/Decoder
        </h1>
        <p className="text-gray-500 mt-1">
          Convert text to Base64 or decode Base64 to text
        </p>
      </div>

      {/* Encode Section */}
      <Card>
        <CardHeader>
          <CardTitle>Encode to Base64</CardTitle>
          <CardDescription>
            Convert plain text to Base64 encoded format
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Plain Text Input */}
          <div className="space-y-2">
            <Label htmlFor="plaintext">Plain Text</Label>
            <textarea
              id="plaintext"
              value={plainText}
              onChange={(e) => setPlainText(e.target.value)}
              placeholder="Enter text to encode..."
              className="flex min-h-[150px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            />
          </div>

          {/* Encode Button */}
          <Button
            onClick={handleEncode}
            disabled={!plainText}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            <ArrowRight className="mr-2 h-4 w-4" />
            Encode to Base64
          </Button>

          {/* Encoded Output */}
          {encodedText && (
            <div className="space-y-2">
              <Label htmlFor="encoded">Base64 Encoded</Label>
              <div className="relative">
                <textarea
                  id="encoded"
                  value={encodedText}
                  readOnly
                  className="flex min-h-[150px] w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-sm font-mono"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyEncoded}
                  className="absolute top-2 right-2"
                >
                  {copiedEncode ? (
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
            </div>
          )}
        </CardContent>
      </Card>

      {/* Decode Section */}
      <Card>
        <CardHeader>
          <CardTitle>Decode from Base64</CardTitle>
          <CardDescription>
            Convert Base64 encoded text back to plain text
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Base64 Input */}
          <div className="space-y-2">
            <Label htmlFor="base64input">Base64 Encoded Text</Label>
            <textarea
              id="base64input"
              value={base64Input}
              onChange={(e) => setBase64Input(e.target.value)}
              placeholder="Paste Base64 text to decode..."
              className="flex min-h-[150px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            />
          </div>

          {/* Decode Button */}
          <Button
            onClick={handleDecode}
            disabled={!base64Input}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            <ArrowRight className="mr-2 h-4 w-4" />
            Decode from Base64
          </Button>

          {/* Decoded Output */}
          {decodedText && (
            <div className="space-y-2">
              <Label htmlFor="decoded">Decoded Text</Label>
              <div className="relative">
                <textarea
                  id="decoded"
                  value={decodedText}
                  readOnly
                  className="flex min-h-[150px] w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-sm"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyDecoded}
                  className="absolute top-2 right-2"
                >
                  {copiedDecode ? (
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
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
