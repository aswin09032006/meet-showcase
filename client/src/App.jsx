import { Suspense, lazy } from 'react';
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { useAuthStore } from './store/useAuthStore';

// Lazy load pages for performance
const AuthPage = lazy(() => import('./pages/AuthPage'));
const LobbyPage = lazy(() => import('./pages/LobbyPage'));
const RoomPage = lazy(() => import('./pages/RoomPage'));

const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-950 text-white">
    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

function App() {
  const { token } = useAuthStore();

  return (
    <Router>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/auth" element={!token ? <AuthPage /> : <Navigate to="/" />} />
          
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <LobbyPage />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/room/:roomId" 
            element={
              <ProtectedRoute>
                <RoomPage />
              </ProtectedRoute>
            } 
          />

          <Route path="*" element={<Navigate to={token ? '/' : '/auth'} />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
