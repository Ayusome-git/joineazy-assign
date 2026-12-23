import type { CourseGroup } from '../types';
import { api } from './api';

export async function fetchCourseGroups(
  courseId: string
): Promise<CourseGroup[]> {
  const { data } = await api.get<{ groups: CourseGroup[] }>(
    `/courses/${courseId}/groups`
  );
  return data.groups;
}

export async function fetchMyGroup(
  courseId: string
): Promise<CourseGroup | null> {
  const { data } = await api.get<{ group: CourseGroup | null }>(
    `/courses/${courseId}/my-group`
  );
  return data.group;
}

export async function createGroupRequest(
  courseId: string,
  name: string
): Promise<CourseGroup> {
  const { data } = await api.post<{ group: CourseGroup }>(
    `/courses/${courseId}/groups`,
    { name }
  );
  return data.group;
}

export async function joinGroupRequest(groupId: string): Promise<CourseGroup> {
  const { data } = await api.post<{ group: CourseGroup }>(
    `/groups/${groupId}/join`
  );
  return data.group;
}
