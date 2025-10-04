import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'react-hot-toast';
import { ErrorBoundary } from 'react-error-boundary';
import { motion, AnimatePresence } from 'framer-motion';

// Layout components
import Layout from './components/layout/Layout';
import LoadingSpinner from './components/common/LoadingSpinner';
import ErrorFallback from './components/common/ErrorFallback';

// Auth context
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

// Lazy load pages for better performance
const Dashboard = lazy(() => import('./pages/Dashboard'));
const GiftManagement = lazy(() => import('./pages/GiftManagement'));
const Recipients = lazy(() => import('./pages/Recipients'));
const StoreFinder = lazy(() => import('./pages/StoreFinder'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));

// Create query client with optimized settings
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error.response?.status === 401) return false;
        return failureCount < 3;
      }
    },
    mutations: {
      retry: 1
    }
  }
});

// Protected route wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" replace />;
};

// Public route wrapper (redirects to dashboard if logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }
  
  return !user ? children : <Navigate to="/dashboard" replace />;
};

// Page transition wrapper
const PageTransition = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
};

function App() {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <Router>
              <div className="min-h-screen bg-background text-text-primary">
                <Routes>
                  {/* Public routes */}
                  <Route
                    path="/login"
                    element={
                      <PublicRoute>
                        <Suspense fallback={<LoadingSpinner size="large" />}>
                          <PageTransition>
                            <Login />
                          </PageTransition>
                        </Suspense>
                      </PublicRoute>
                    }
                  />
                  <Route
                    path="/register"
                    element={
                      <PublicRoute>
                        <Suspense fallback={<LoadingSpinner size="large" />}>
                          <PageTransition>
                            <Register />
                          </PageTransition>
                        </Suspense>
                      </PublicRoute>
                    }
                  />
                  
                  {/* Protected routes */}
                  <Route
                    path="/*"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Suspense fallback={<LoadingSpinner size="large" />}>
                            <AnimatePresence mode="wait">
                              <Routes>
                                <Route
                                  path="/dashboard"
                                  element={
                                    <PageTransition>
                                      <Dashboard />
                                    </PageTransition>
                                  }
                                />
                                <Route
                                  path="/gifts/*"
                                  element={
                                    <PageTransition>
                                      <GiftManagement />
                                    </PageTransition>
                                  }
                                />
                                <Route
                                  path="/recipients/*"
                                  element={
                                    <PageTransition>
                                      <Recipients />
                                    </PageTransition>
                                  }
                                />
                                <Route
                                  path="/stores/*"
                                  element={
                                    <PageTransition>
                                      <StoreFinder />
                                    </PageTransition>
                                  }
                                />
                                <Route
                                  path="/profile/*"
                                  element={
                                    <PageTransition>
                                      <Profile />
                                    </PageTransition>
                                  }
                                />
                                <Route
                                  path="/settings/*"
                                  element={
                                    <PageTransition>
                                      <Settings />
                                    </PageTransition>
                                  }
                                />
                                <Route
                                  path="/"
                                  element={<Navigate to="/dashboard" replace />}
                                />
                              </Routes>
                            </AnimatePresence>
                          </Suspense>
                        </Layout>
                      </ProtectedRoute>
                    }
                  />
                </Routes>
                
                {/* Global toast notifications */}
                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 4000,
                    style: {
                      background: 'var(--surface)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border)',
                      borderRadius: '0.75rem',
                      padding: '1rem',
                      boxShadow: 'var(--shadow-soft)'
                    },
                    success: {
                      iconTheme: {
                        primary: 'var(--ethical-green)',
                        secondary: 'white'
                      }
                    },
                    error: {
                      iconTheme: {
                        primary: '#ef4444',
                        secondary: 'white'
                      }
                    }
                  }}
                />
                
                {/* React Query DevTools (only in development) */}
                {process.env.NODE_ENV === 'development' && (
                  <ReactQueryDevtools initialIsOpen={false} />
                )}
              </div>
            </Router>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;