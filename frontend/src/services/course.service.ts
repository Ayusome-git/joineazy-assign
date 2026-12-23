import type { CourseSummary } from '../types';
import { api } from './api';

export async function fetchProfessorCourses(): Promise<CourseSummary[]> {
  const { data } = await api.get<{ courses: CourseSummary[] }>(
    '/professor/courses'
  );
  return data.courses;
}

export async function fetchProfessorCourse(
  courseId: string
): Promise<CourseSummary> {
  const { data } = await api.get<{ course: CourseSummary }>(
    `/professor/courses/${courseId}`
  );
  return data.course;
}

export async function fetchStudentCourses(): Promise<CourseSummary[]> {
  const { data } = await api.get<{ courses: CourseSummary[] }>(
    '/student/courses'
  );
  return data.courses;
}

export async function fetchStudentCourse(
  courseId: string
): Promise<CourseSummary> {
  const { data } = await api.get<{ course: CourseSummary }>(
    `/student/courses/${courseId}`
  );
  return data.course;
}
