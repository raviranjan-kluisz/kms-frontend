import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useUiStore } from '@/state/stores/uiStore';

export function Header() {
  const { toggleSidebar } = useUiStore();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white shadow-sm">
      <div className="flex h-16 items-center px-4 gap-4">
        <Button variant="ghost" size="icon" onClick={toggleSidebar}>
          <Menu className="h-5 w-5" />
        </Button>

        <div className="flex items-center gap-2">
          <img
            src="/kluisz-hex-logo.png"
            alt="Kluisz Logo"
            className="h-8 w-8"
          />
          <h1 className="text-xl font-bold">Kluisz KMS</h1>
        </div>

        <div className="ml-auto flex items-center gap-4">
          <span className="text-sm text-gray-600">
            Key Management System
          </span>
        </div>
      </div>
    </header>
  );
}
