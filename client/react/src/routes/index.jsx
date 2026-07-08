import { createBrowserRouter } from 'react-router';
import RootLayout from '../layouts/RootLayout';
import Home from '../pages/Home';
import NotFound from '../pages/NotFound';

// Lazy-loaded learn pages for code splitting
import { lazy, Suspense } from 'react';

const SessionAuth = lazy(() => import('../pages/learn/SessionAuth'));
const JwtAuth = lazy(() => import('../pages/learn/JwtAuth'));
const RefreshToken = lazy(() => import('../pages/learn/RefreshToken'));
const OAuthFlow = lazy(() => import('../pages/learn/OAuthFlow'));

// Loading fallback for lazy pages
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-text-secondary font-mono">Loading module...</p>
      </div>
    </div>
  );
}

// Suspense wrapper for lazy pages
function SuspenseWrap({ children }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <NotFound />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: 'learn/session',
        element: <SuspenseWrap><SessionAuth /></SuspenseWrap>,
      },
      {
        path: 'learn/jwt',
        element: <SuspenseWrap><JwtAuth /></SuspenseWrap>,
      },
      {
        path: 'learn/refresh',
        element: <SuspenseWrap><RefreshToken /></SuspenseWrap>,
      },
      {
        path: 'learn/oauth',
        element: <SuspenseWrap><OAuthFlow /></SuspenseWrap>,
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
]);
