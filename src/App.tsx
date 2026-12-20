import { LoadingState } from './components/common/LoadingState';
import { AppLayout } from './components/layout/AppLayout';
import { AppProvider, useApp } from './context/AppContext';
import { LoginPage } from './pages/LoginPage';

function AppContent() {
  const { currentUser, isLoading } = useApp();

  if (!currentUser) {
    return <LoginPage />;
  }

  return (
    <AppLayout>
      {isLoading ? (
        <LoadingState />
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-sm text-slate-600 dark:text-slate-400">
          Dashboard content for {currentUser.role} will be rendered here.
        </div>
      )}
    </AppLayout>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
