import { Outlet } from 'react-router-dom';
import { Header } from '../features/layout/Header';
import { Sidebar } from '../features/layout/Sidebar';
import { useUiStore } from '@/state/stores/uiStore';

export function AppLayout() {
  const { sidebarOpen } = useUiStore();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="flex">
        <Sidebar />

        <main
          className={`flex-1 transition-all duration-300 ${
            sidebarOpen ? 'ml-64' : 'ml-0'
          }`}
        >
          <div className="container mx-auto px-6 py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
