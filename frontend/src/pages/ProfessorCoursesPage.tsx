import { useCallback, useEffect, useState } from 'react';
import { CourseCard } from '../components/courses/CourseCard';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';
import { getApiErrorMessage } from '../services/api';
import { fetchProfessorCourses } from '../services/course.service';
import type { CourseSummary } from '../types';

export function ProfessorCoursesPage() {
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchProfessorCourses();
      setCourses(data);
    } catch (err) {
      setError(getApiErrorMessage(err, "We couldn't load your courses."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          My Courses
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Select a course to manage assignments and track student or group submissions.
        </p>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-red-700 dark:text-red-300"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void load()}
            className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : courses.length === 0 ? (
        <EmptyState
          title="No courses assigned"
          description="You are not teaching any courses yet."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              role="PROFESSOR"
              to={`/professor/courses/${course.id}/assignments`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
