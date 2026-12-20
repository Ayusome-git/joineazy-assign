import { ErrorBoundary } from './components/common/ErrorBoundary';
import { LoadingState } from './components/common/LoadingState';
import { AppLayout } from './components/layout/AppLayout';
import { AppProvider, useApp } from './context/AppContext';
import { AdminDashboard } from './pages/AdminDashboard';
import { LoginPage } from './pages/LoginPage';
import { StudentDashboard } from './pages/StudentDashboard';

function AppContent() {
  const { currentUser, isLoading } = useApp();

  if (!currentUser) {
    return <LoginPage />;
  }

  return (
    <AppLayout>
      {isLoading ? (
        <LoadingState />
      ) : currentUser.role === 'student' ? (
        <StudentDashboard />
      ) : (
        <AdminDashboard />
      )}
    </AppLayout>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
