import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/layout/Layout';
import Modal from './components/common/Modal';
import UploadZone from './components/files/UploadZone';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Files from './pages/Files';
import Profile from './pages/Profile';
import SharedLinks from './pages/SharedLinks';
import SharedFile from './pages/SharedFile';

function App() {
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleUploadComplete = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <div className="min-h-screen">
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/shared/:token" element={<SharedFile />} />

              {/* Protected routes */}
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <Layout onUploadClick={() => setUploadModalOpen(true)} />
                  </ProtectedRoute>
                }
              >
                <Route path="dashboard" element={<Dashboard key={refreshKey} />} />
                <Route path="files" element={<Files key={refreshKey} />} />
                <Route path="profile" element={<Profile />} />
                <Route path="shared" element={<SharedLinks />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Route>
            </Routes>

            {/* Upload Modal */}
            <Modal
              isOpen={uploadModalOpen}
              onClose={() => setUploadModalOpen(false)}
              title="Upload File"
              size="lg"
            >
              <UploadZone
                onUploadComplete={handleUploadComplete}
                onClose={() => setUploadModalOpen(false)}
              />
            </Modal>

            {/* Toast Notifications */}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3000,
                success: {
                  iconTheme: {
                    primary: '#10b981',
                    secondary: '#fff',
                  },
                },
                error: {
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </div>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
