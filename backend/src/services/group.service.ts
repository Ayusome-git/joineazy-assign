import { Role } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';

async function ensureStudentEnrolled(studentId: string, courseId: string) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId, courseId } },
    select: { id: true },
  });
  if (!enrollment) {
    throw new AppError('You are not enrolled in this course.', 403);
  }
}

async function ensureCourseAccess(
  courseId: string,
  userId: string,
  role: Role
) {
  if (role === Role.PROFESSOR) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { professorId: true },
    });
    if (!course) throw new AppError('Course not found.', 404);
    if (course.professorId !== userId) {
      throw new AppError('You do not have access to this course.', 403);
    }
    return;
  }

  await ensureStudentEnrolled(userId, courseId);
}

export async function listCourseGroups(
  courseId: string,
  userId: string,
  role: Role
) {
  await ensureCourseAccess(courseId, userId, role);

  const groups = await prisma.group.findMany({
    where: { courseId },
    include: {
      leader: { select: { id: true, name: true, email: true } },
      members: {
        include: {
          student: { select: { id: true, name: true, email: true } },
        },
        orderBy: { joinedAt: 'asc' },
      },
    },
    orderBy: { name: 'asc' },
  });

  return groups.map((group) => ({
    id: group.id,
    name: group.name,
    courseId: group.courseId,
    leader: group.leader,
    members: group.members.map((m) => m.student),
    memberCount: group.members.length,
    createdAt: group.createdAt,
  }));
}

export async function getMyGroupInCourse(courseId: string, studentId: string) {
  await ensureStudentEnrolled(studentId, courseId);

  const membership = await prisma.groupMember.findUnique({
    where: { courseId_studentId: { courseId, studentId } },
    include: {
      group: {
        include: {
          leader: { select: { id: true, name: true, email: true } },
          members: {
            include: {
              student: { select: { id: true, name: true, email: true } },
            },
            orderBy: { joinedAt: 'asc' },
          },
        },
      },
    },
  });

  if (!membership) return null;

  const { group } = membership;
  return {
    id: group.id,
    name: group.name,
    courseId: group.courseId,
    leader: group.leader,
    members: group.members.map((m) => m.student),
    memberCount: group.members.length,
    isLeader: group.leaderId === studentId,
    createdAt: group.createdAt,
  };
}

export async function createCourseGroup(
  courseId: string,
  studentId: string,
  name: string
) {
  await ensureStudentEnrolled(studentId, courseId);

  const trimmedName = name.trim();

  const existingMembership = await prisma.groupMember.findUnique({
    where: { courseId_studentId: { courseId, studentId } },
    select: { id: true },
  });

  if (existingMembership) {
    throw new AppError(
      'You already belong to a group in this course.',
      409
    );
  }

  const duplicateName = await prisma.group.findUnique({
    where: { courseId_name: { courseId, name: trimmedName } },
    select: { id: true },
  });

  if (duplicateName) {
    throw new AppError(
      'A group with this name already exists in this course.',
      409
    );
  }

  const created = await prisma.$transaction(async (tx) => {
    const group = await tx.group.create({
      data: {
        name: trimmedName,
        courseId,
        leaderId: studentId,
      },
    });

    await tx.groupMember.create({
      data: {
        groupId: group.id,
        courseId,
        studentId,
      },
    });

    return tx.group.findUniqueOrThrow({
      where: { id: group.id },
      include: {
        leader: { select: { id: true, name: true, email: true } },
        members: {
          include: {
            student: { select: { id: true, name: true, email: true } },
          },
          orderBy: { joinedAt: 'asc' },
        },
      },
    });
  });

  return {
    id: created.id,
    name: created.name,
    courseId: created.courseId,
    leader: created.leader,
    members: created.members.map((m) => m.student),
    memberCount: created.members.length,
    isLeader: true,
    createdAt: created.createdAt,
  };
}

export async function joinGroup(groupId: string, studentId: string) {
  const group = await prisma.group.findUnique({
    where: { id: groupId },
    select: { id: true, courseId: true, name: true, leaderId: true },
  });

  if (!group) {
    throw new AppError('Group not found.', 404);
  }

  await ensureStudentEnrolled(studentId, group.courseId);

  const existingMembership = await prisma.groupMember.findUnique({
    where: {
      courseId_studentId: { courseId: group.courseId, studentId },
    },
    select: { id: true },
  });

  if (existingMembership) {
    throw new AppError(
      'You already belong to a group in this course.',
      409
    );
  }

  await prisma.groupMember.create({
    data: {
      groupId: group.id,
      courseId: group.courseId,
      studentId,
    },
  });

  const updated = await prisma.group.findUniqueOrThrow({
    where: { id: group.id },
    include: {
      leader: { select: { id: true, name: true, email: true } },
      members: {
        include: {
          student: { select: { id: true, name: true, email: true } },
        },
        orderBy: { joinedAt: 'asc' },
      },
    },
  });

  return {
    id: updated.id,
    name: updated.name,
    courseId: updated.courseId,
    leader: updated.leader,
    members: updated.members.map((m) => m.student),
    memberCount: updated.members.length,
    isLeader: updated.leaderId === studentId,
    createdAt: updated.createdAt,
  };
}
