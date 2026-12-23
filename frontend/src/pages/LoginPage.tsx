import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, GraduationCap, ShieldCheck, CheckCircle2, UserPlus } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import type { UserRole } from '../types';
import { RegisterStudentModal } from '../components/common/RegisterStudentModal';
import { ThemeToggle } from '../components/common/ThemeToggle';

export function LoginPage() {
  const { login, students, admins, registerStudent, isMutating } = useApp();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [selectedUserId, setSelectedUserId] = useState<string>(students[0]?.id ?? '');
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  const visibleUsers = selectedRole === 'student' ? students : admins;
  const activeUser =
    visibleUsers.find((u) => u.id === selectedUserId) ?? visibleUsers[0];

  const handleRoleChange = (role: UserRole) => {
    setSelectedRole(role);
    const list = role === 'student' ? students : admins;
    setSelectedUserId(list[0]?.id ?? '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeUser) {
      login(activeUser.id);
      navigate(activeUser.role === 'admin' ? '/admin' : '/student', { replace: true });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100 block leading-none">
              Joineazy Assign
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Assignment &amp; Review Hub
            </span>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5 text-center">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Sign in to your workspace
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Choose a role and seeded demo account to explore the dashboard.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Select user role"
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedRole === 'student'}
              onClick={() => handleRoleChange('student')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${selectedRole === 'student'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
            >
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              Student
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={selectedRole === 'admin'}
              onClick={() => handleRoleChange('admin')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${selectedRole === 'admin'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Professor
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <fieldset className="space-y-2">
              <legend className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                {selectedRole === 'student' ? 'Select Student Account' : 'Select Professor Account'}
              </legend>
              <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
                {visibleUsers.map((user) => {
                  const isSelected = activeUser?.id === user.id;
                  return (
                    <label
                      key={user.id}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all duration-150 ${isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 dark:border-indigo-500'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                        }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="radio"
                          name="demo-account"
                          value={user.id}
                          checked={isSelected}
                          onChange={() => setSelectedUserId(user.id)}
                          className="sr-only"
                        />
                        <div
                          className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                            }`}
                        >
                          {user.name
                            .split(' ')
                            .map((part) => part[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                            {user.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      {isSelected && (
                        <CheckCircle2
                          className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-medium text-sm py-2.5 px-4 shadow-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer"
            >
              Continue as {activeUser?.name}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {selectedRole === 'student' && (
            <div className="pt-1 border-t border-slate-100 dark:border-slate-800 text-center">
              <button
                type="button"
                onClick={() => setIsRegisterOpen(true)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded cursor-pointer"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Register new student
              </button>
            </div>
          )}

          <p className="text-xs text-center text-slate-500 dark:text-slate-400">
            Mock authentication for demo evaluation — no password required.
          </p>
        </div>
      </main>

      {isRegisterOpen && (
        <RegisterStudentModal
          isOpen={isRegisterOpen}
          isBusy={isMutating}
          onRegister={registerStudent}
          onSuccess={(created) => {
            setSelectedRole('student');
            setSelectedUserId(created.id);
          }}
          onClose={() => setIsRegisterOpen(false)}
        />
      )}
    </div>
  );
}
