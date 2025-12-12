import { NavLink } from 'react-router-dom';
import { Key, Lock, Unlock, ShieldCheck, Code } from 'lucide-react';
import { useUiStore } from '@/state/stores/uiStore';
import { cn } from '@/utils/cn';

const navItems = [
  {
    to: '/keys',
    label: 'Keys',
    icon: Key,
  },
  {
    to: '/encrypt',
    label: 'Encrypt',
    icon: Lock,
  },
  {
    to: '/decrypt',
    label: 'Decrypt',
    icon: Unlock,
  },
  {
    to: '/base64',
    label: 'Base64 Converter',
    icon: Code,
  },
];

export function Sidebar() {
  const { sidebarOpen } = useUiStore();

  if (!sidebarOpen) return null;

  return (
    <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 border-r border-gray-200 bg-white">
      <nav className="space-y-1 p-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
              )
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 border-t border-gray-200 p-4">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <ShieldCheck className="h-4 w-4" />
          <span>Secure Key Management</span>
        </div>
      </div>
    </aside>
  );
}
