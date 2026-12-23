import type { CourseSummary } from '../types';
import { api } from './api';

export interface CreateCoursePayload {
  name: string;
  code: string;
  semester?: string;
}

export async function createCourseRequest(
  payload: CreateCoursePayload
): Promise<CourseSummary> {
  const { data } = await api.post<{ course: CourseSummary }>(
    '/professor/courses',
    payload
  );
  return data.course;
}

export async function updateCourseRequest(
  courseId: string,
  payload: Partial<CreateCoursePayload>
): Promise<CourseSummary> {
  const { data } = await api.put<{ course: CourseSummary }>(
    `/professor/courses/${courseId}`,
    payload
  );
  return data.course;
}

export async function deleteCourseRequest(courseId: string): Promise<void> {
  await api.delete(`/professor/courses/${courseId}`);
}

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
