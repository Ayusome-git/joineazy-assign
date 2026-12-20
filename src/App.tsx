import { AppProvider, useApp } from './context/AppContext';
import { LoginPage } from './pages/LoginPage';

function AppContent() {
  const { currentUser, logout } = useApp();

  if (!currentUser) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Signed in as <strong className="text-slate-900 dark:text-slate-100">{currentUser.name}</strong> ({currentUser.role})
        </p>
        <button
          type="button"
          onClick={logout}
          className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium cursor-pointer"
        >
          Switch User
        </button>
      </div>
    </div>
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
