import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AppLayout } from './components/layout/AppLayout';
import { AuthProvider } from './context/AuthContext';
import { UIProvider } from './context/UIContext';
import { useAuth } from './hooks/useAuth';
import { LoginPage } from './pages/LoginPage';
import { ProfessorCourseAssignmentsPage } from './pages/ProfessorCourseAssignmentsPage';
import { ProfessorCoursesPage } from './pages/ProfessorCoursesPage';
import { RegisterPage } from './pages/RegisterPage';
import { StudentCourseAssignmentsPage } from './pages/StudentCourseAssignmentsPage';
import { StudentCoursesPage } from './pages/StudentCoursesPage';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { RoleRoute } from './routes/RoleRoute';

function HomeRedirect() {
  const { user, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Loading...
        </p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={user.role === 'PROFESSOR' ? '/professor' : '/student'}
      replace
    />
  );
}

function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { user, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Loading...
        </p>
      </div>
    );
  }

  if (user) {
    return (
      <Navigate
        to={user.role === 'PROFESSOR' ? '/professor' : '/student'}
        replace
      />
    );
  }

  return <>{children}</>;
}

export function App() {
  return (
    <ErrorBoundary>
      <UIProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <LoginPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <RegisterPage />
                  </PublicOnlyRoute>
                }
              />

              <Route element={<ProtectedRoute />}>
                <Route element={<RoleRoute allowedRole="PROFESSOR" />}>
                  <Route
                    path="/professor"
                    element={
                      <AppLayout>
                        <ProfessorCoursesPage />
                      </AppLayout>
                    }
                  />
                  <Route
                    path="/professor/courses/:courseId/assignments"
                    element={
                      <AppLayout>
                        <ProfessorCourseAssignmentsPage />
                      </AppLayout>
                    }
                  />
                </Route>

                <Route element={<RoleRoute allowedRole="STUDENT" />}>
                  <Route
                    path="/student"
                    element={
                      <AppLayout>
                        <StudentCoursesPage />
                      </AppLayout>
                    }
                  />
                  <Route
                    path="/student/courses/:courseId/assignments"
                    element={
                      <AppLayout>
                        <StudentCourseAssignmentsPage />
                      </AppLayout>
                    }
                  />
                </Route>
              </Route>

              <Route path="*" element={<HomeRedirect />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </UIProvider>
    </ErrorBoundary>
  );
}

export default App;
