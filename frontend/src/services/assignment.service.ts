import type {
  AssignmentFormValues,
  AssignmentTrackingResponse,
  ProfessorAssignment,
  StudentAssignment,
} from '../types';
import { api } from './api';

export async function fetchProfessorAssignments(
  courseId: string
): Promise<ProfessorAssignment[]> {
  const { data } = await api.get<{ assignments: ProfessorAssignment[] }>(
    `/courses/${courseId}/assignments`
  );
  return data.assignments;
}

export async function fetchStudentAssignments(
  courseId: string
): Promise<StudentAssignment[]> {
  const { data } = await api.get<{ assignments: StudentAssignment[] }>(
    `/courses/${courseId}/assignments`
  );
  return data.assignments;
}

export async function createAssignmentRequest(
  courseId: string,
  values: AssignmentFormValues
): Promise<void> {
  await api.post(`/courses/${courseId}/assignments`, values);
}

export async function updateAssignmentRequest(
  assignmentId: string,
  values: Partial<AssignmentFormValues>
): Promise<void> {
  await api.put(`/assignments/${assignmentId}`, values);
}

export async function deleteAssignmentRequest(
  assignmentId: string
): Promise<void> {
  await api.delete(`/assignments/${assignmentId}`);
}

export async function fetchAssignmentTracking(
  assignmentId: string
): Promise<AssignmentTrackingResponse> {
  const { data } = await api.get<AssignmentTrackingResponse>(
    `/assignments/${assignmentId}/tracking`
  );
  return data;
}

export async function acknowledgeIndividualRequest(
  assignmentId: string
): Promise<void> {
  await api.post(`/assignments/${assignmentId}/acknowledge`);
}

export async function acknowledgeGroupRequest(
  assignmentId: string
): Promise<void> {
  await api.post(`/assignments/${assignmentId}/group-acknowledge`);
}
