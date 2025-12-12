import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { Toaster } from 'sonner';
import { AppLayout } from './components/shared/AppLayout';
import { LoadingSpinner } from './components/shared/LoadingSpinner';

// Lazy load pages for better performance
const KeysPage = lazy(() => import('./pages/KeysPage'));
const CreateKeyPage = lazy(() => import('./pages/CreateKeyPage'));
const KeyDetailPage = lazy(() => import('./pages/KeyDetailPage'));
const EncryptPage = lazy(() => import('./pages/EncryptPage'));
const DecryptPage = lazy(() => import('./pages/DecryptPage'));
const Base64Page = lazy(() => import('./pages/Base64Page'));

function App() {
  return (
    <>
      <Router>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<Navigate to="/keys" replace />} />

            <Route
              path="/keys"
              element={
                <Suspense fallback={<LoadingSpinner />}>
                  <KeysPage />
                </Suspense>
              }
            />

            <Route
              path="/keys/create"
              element={
                <Suspense fallback={<LoadingSpinner />}>
                  <CreateKeyPage />
                </Suspense>
              }
            />

            <Route
              path="/keys/:keyId"
              element={
                <Suspense fallback={<LoadingSpinner />}>
                  <KeyDetailPage />
                </Suspense>
              }
            />

            <Route
              path="/encrypt"
              element={
                <Suspense fallback={<LoadingSpinner />}>
                  <EncryptPage />
                </Suspense>
              }
            />

            <Route
              path="/decrypt"
              element={
                <Suspense fallback={<LoadingSpinner />}>
                  <DecryptPage />
                </Suspense>
              }
            />

            <Route
              path="/base64"
              element={
                <Suspense fallback={<LoadingSpinner />}>
                  <Base64Page />
                </Suspense>
              }
            />

            {/* Catch-all route */}
            <Route path="*" element={<Navigate to="/keys" replace />} />
          </Route>
        </Routes>
      </Router>

      {/* Toast notifications */}
      <Toaster position="top-right" richColors />
    </>
  );
}

export default App;
