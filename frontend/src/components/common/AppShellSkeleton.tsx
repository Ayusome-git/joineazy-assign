export function AppShellSkeleton() {
  return (
    <div
      className="min-h-screen bg-slate-50 dark:bg-slate-950"
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      {/* Desktop Sidebar Skeleton */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-60 lg:flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 justify-between">
        <div className="space-y-6 animate-pulse">
          <div className="px-2 space-y-2">
            <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="h-9 w-full rounded-md bg-slate-100 dark:bg-slate-800" />
        </div>
        <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4 px-2 animate-pulse">
          <div className="space-y-1.5">
            <div className="h-3.5 w-28 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-36 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="h-9 w-full rounded-md bg-slate-100 dark:bg-slate-800" />
        </div>
      </aside>

      {/* Main Content Skeleton */}
      <div className="lg:pl-60 flex flex-col min-h-screen">
        <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 h-14 animate-pulse">
            <div className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="flex items-center gap-2.5">
              <div className="hidden sm:block h-4 w-28 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-8 w-8 rounded-md bg-slate-200 dark:bg-slate-800" />
              <div className="hidden sm:block h-8 w-16 rounded-md bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-pulse">
          <div className="space-y-2">
            <div className="h-7 w-40 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-72 max-w-full rounded bg-slate-200 dark:bg-slate-800" />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
              >
                <div className="space-y-2">
                  <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
