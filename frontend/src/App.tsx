import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AppShell from './components/layout/AppShell';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import ClosetPage from './pages/ClosetPage';
import ClothingDetailPage from './pages/ClothingDetailPage';
import AddClothingPage from './pages/AddClothingPage';
import EditClothingPage from './pages/EditClothingPage';
import OutfitsPage from './pages/OutfitsPage';
import OutfitBuilderPage from './pages/OutfitBuilderPage';
import EditOutfitPage from './pages/EditOutfitPage';
import FavoritesPage from './pages/FavoritesPage';
import SettingsPage from './pages/SettingsPage';
import FullPageSpinner from './components/ui/FullPageSpinner';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (!session) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (session) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <PublicOnlyRoute>
            <SignupPage />
          </PublicOnlyRoute>
        }
      />

      {/* Protected app routes inside sidebar layout */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />

        {/* Closet */}
        <Route path="closet" element={<ClosetPage />} />
        <Route path="closet/add" element={<AddClothingPage />} />
        <Route path="closet/:id" element={<ClothingDetailPage />} />
        <Route path="closet/:id/edit" element={<EditClothingPage />} />

        {/* Outfits */}
        <Route path="outfits" element={<OutfitsPage />} />
        <Route path="outfits/create" element={<OutfitBuilderPage />} />
        <Route path="outfits/:id/edit" element={<EditOutfitPage />} />

        {/* Favorites */}
        <Route path="favorites" element={<FavoritesPage />} />

        {/* Settings */}
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
