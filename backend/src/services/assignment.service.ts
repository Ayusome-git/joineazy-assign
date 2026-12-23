import { Role, SubmissionType } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';

export interface CreateAssignmentInput {
  title: string;
  description: string;
  deadline: string;
  oneDriveLink: string;
  submissionType: SubmissionType;
}

export type UpdateAssignmentInput = Partial<CreateAssignmentInput>;

async function ensureProfessorOwnsCourse(professorId: string, courseId: string) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, professorId: true, name: true, code: true },
  });
  if (!course) {
    throw new AppError('Course not found.', 404);
  }
  if (course.professorId !== professorId) {
    throw new AppError('You do not have permission to manage this course.', 403);
  }
  return course;
}

async function ensureStudentEnrolled(studentId: string, courseId: string) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId, courseId } },
    select: { id: true },
  });
  if (!enrollment) {
    throw new AppError('You are not enrolled in this course.', 403);
  }
}

export async function listCourseAssignments(
  courseId: string,
  userId: string,
  role: Role
) {
  if (role === Role.PROFESSOR) {
    await ensureProfessorOwnsCourse(userId, courseId);

    const [assignments, enrolledCount, groupCount] = await Promise.all([
      prisma.assignment.findMany({
        where: { courseId },
        orderBy: { deadline: 'asc' },
        include: {
          _count: {
            select: {
              acknowledgements: true,
              groupAcknowledgements: true,
            },
          },
        },
      }),
      prisma.enrollment.count({ where: { courseId } }),
      prisma.group.count({ where: { courseId } }),
    ]);

    return assignments.map((a) => {
      const isGroup = a.submissionType === SubmissionType.GROUP;
      const totalCount = isGroup ? groupCount : enrolledCount;
      const submittedCount = isGroup
        ? a._count.groupAcknowledgements
        : a._count.acknowledgements;
      const percentage =
        totalCount === 0 ? 0 : Math.round((submittedCount / totalCount) * 100);

      return {
        id: a.id,
        title: a.title,
        description: a.description,
        deadline: a.deadline,
        oneDriveLink: a.oneDriveLink,
        submissionType: a.submissionType,
        courseId: a.courseId,
        createdById: a.createdById,
        createdAt: a.createdAt,
        updatedAt: a.updatedAt,
        progress: {
          submittedCount,
          totalCount,
          percentage,
          unit: isGroup ? 'groups' : 'students',
        },
      };
    });
  }

  // Student view
  await ensureStudentEnrolled(userId, courseId);

  const [assignments, myMembership] = await Promise.all([
    prisma.assignment.findMany({
      where: { courseId },
      orderBy: { deadline: 'asc' },
      include: {
        acknowledgements: {
          where: { studentId: userId },
          select: { id: true, acknowledgedAt: true },
        },
        groupAcknowledgements: {
          include: {
            acknowledgedBy: { select: { id: true, name: true } },
            group: { select: { id: true, name: true } },
          },
        },
      },
    }),
    prisma.groupMember.findUnique({
      where: { courseId_studentId: { courseId, studentId: userId } },
      include: {
        group: { select: { id: true, name: true, leaderId: true } },
      },
    }),
  ]);

  const myGroup = myMembership?.group ?? null;

  return assignments.map((a) => {
    const individualAck = a.acknowledgements[0] ?? null;
    const groupAck =
      myGroup && a.submissionType === SubmissionType.GROUP
        ? a.groupAcknowledgements.find((ga) => ga.groupId === myGroup.id) ?? null
        : null;

    const isAcknowledged =
      a.submissionType === SubmissionType.INDIVIDUAL
        ? Boolean(individualAck)
        : Boolean(groupAck);

    return {
      id: a.id,
      title: a.title,
      description: a.description,
      deadline: a.deadline,
      oneDriveLink: a.oneDriveLink,
      submissionType: a.submissionType,
      courseId: a.courseId,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
      isAcknowledged,
      acknowledgement: individualAck
        ? { acknowledgedAt: individualAck.acknowledgedAt }
        : null,
      groupAcknowledgement: groupAck
        ? {
            groupId: groupAck.group.id,
            groupName: groupAck.group.name,
            acknowledgedBy: groupAck.acknowledgedBy,
            acknowledgedAt: groupAck.acknowledgedAt,
          }
        : null,
      myGroup: myGroup
        ? {
            id: myGroup.id,
            name: myGroup.name,
            isLeader: myGroup.leaderId === userId,
          }
        : null,
    };
  });
}

export async function getAssignmentById(
  assignmentId: string,
  userId: string,
  role: Role
) {
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: {
      course: {
        select: { id: true, name: true, code: true, professorId: true },
      },
    },
  });

  if (!assignment) {
    throw new AppError('Assignment not found.', 404);
  }

  if (role === Role.PROFESSOR) {
    if (assignment.course.professorId !== userId) {
      throw new AppError('You do not have access to this assignment.', 403);
    }
  } else {
    await ensureStudentEnrolled(userId, assignment.courseId);
  }

  return assignment;
}

export async function createAssignment(
  courseId: string,
  professorId: string,
  input: CreateAssignmentInput
) {
  await ensureProfessorOwnsCourse(professorId, courseId);

  const deadlineDate = new Date(input.deadline);
  if (Number.isNaN(deadlineDate.getTime())) {
    throw new AppError('Invalid deadline date and time.', 400);
  }

  return prisma.assignment.create({
    data: {
      title: input.title.trim(),
      description: input.description.trim(),
      deadline: deadlineDate,
      oneDriveLink: input.oneDriveLink.trim(),
      submissionType: input.submissionType,
      courseId,
      createdById: professorId,
    },
  });
}

export async function updateAssignment(
  assignmentId: string,
  professorId: string,
  input: UpdateAssignmentInput
) {
  const existing = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: { course: { select: { professorId: true } } },
  });

  if (!existing) {
    throw new AppError('Assignment not found.', 404);
  }
  if (existing.course.professorId !== professorId) {
    throw new AppError('You do not have permission to edit this assignment.', 403);
  }

  let deadlineDate: Date | undefined;
  if (input.deadline !== undefined) {
    deadlineDate = new Date(input.deadline);
    if (Number.isNaN(deadlineDate.getTime())) {
      throw new AppError('Invalid deadline date and time.', 400);
    }
  }

  return prisma.assignment.update({
    where: { id: assignmentId },
    data: {
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.description !== undefined
        ? { description: input.description.trim() }
        : {}),
      ...(deadlineDate ? { deadline: deadlineDate } : {}),
      ...(input.oneDriveLink !== undefined
        ? { oneDriveLink: input.oneDriveLink.trim() }
        : {}),
      ...(input.submissionType !== undefined
        ? { submissionType: input.submissionType }
        : {}),
    },
  });
}

export async function deleteAssignment(
  assignmentId: string,
  professorId: string
) {
  const existing = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: { course: { select: { professorId: true } } },
  });

  if (!existing) {
    throw new AppError('Assignment not found.', 404);
  }
  if (existing.course.professorId !== professorId) {
    throw new AppError(
      'You do not have permission to delete this assignment.',
      403
    );
  }

  await prisma.assignment.delete({ where: { id: assignmentId } });
}

export async function getAssignmentTracking(
  assignmentId: string,
  professorId: string
) {
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: {
      course: {
        select: { id: true, name: true, code: true, professorId: true },
      },
    },
  });

  if (!assignment) {
    throw new AppError('Assignment not found.', 404);
  }
  if (assignment.course.professorId !== professorId) {
    throw new AppError(
      'You do not have permission to view tracking for this assignment.',
      403
    );
  }

  if (assignment.submissionType === SubmissionType.INDIVIDUAL) {
    const [enrollments, acknowledgements] = await Promise.all([
      prisma.enrollment.findMany({
        where: { courseId: assignment.courseId },
        include: {
          student: { select: { id: true, name: true, email: true } },
        },
        orderBy: { student: { name: 'asc' } },
      }),
      prisma.assignmentAcknowledgement.findMany({
        where: { assignmentId },
      }),
    ]);

    const ackByStudent = new Map(
      acknowledgements.map((ack) => [ack.studentId, ack])
    );

    const students = enrollments.map(({ student }) => {
      const ack = ackByStudent.get(student.id);
      return {
        id: student.id,
        name: student.name,
        email: student.email,
        status: ack ? 'SUBMITTED' : 'PENDING',
        acknowledgedAt: ack?.acknowledgedAt ?? null,
      };
    });

    const totalCount = students.length;
    const submittedCount = students.filter((s) => s.status === 'SUBMITTED').length;
    const percentage =
      totalCount === 0 ? 0 : Math.round((submittedCount / totalCount) * 100);

    return {
      assignment: {
        id: assignment.id,
        title: assignment.title,
        description: assignment.description,
        deadline: assignment.deadline,
        oneDriveLink: assignment.oneDriveLink,
        submissionType: assignment.submissionType,
        course: assignment.course,
      },
      type: 'INDIVIDUAL' as const,
      totalCount,
      submittedCount,
      percentage,
      students,
    };
  }

  // GROUP assignment tracking (counted by groups, NOT individual members)
  const [groups, groupAcks] = await Promise.all([
    prisma.group.findMany({
      where: { courseId: assignment.courseId },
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
    }),
    prisma.groupAssignmentAcknowledgement.findMany({
      where: { assignmentId },
      include: {
        acknowledgedBy: { select: { id: true, name: true, email: true } },
      },
    }),
  ]);

  const ackByGroup = new Map(groupAcks.map((ack) => [ack.groupId, ack]));

  const groupRows = groups.map((group) => {
    const ack = ackByGroup.get(group.id);
    return {
      id: group.id,
      name: group.name,
      leader: group.leader,
      members: group.members.map((m) => m.student),
      status: ack ? 'SUBMITTED' : 'PENDING',
      acknowledgedBy: ack?.acknowledgedBy ?? null,
      acknowledgedAt: ack?.acknowledgedAt ?? null,
    };
  });

  const totalCount = groupRows.length;
  const submittedCount = groupRows.filter((g) => g.status === 'SUBMITTED').length;
  const percentage =
    totalCount === 0 ? 0 : Math.round((submittedCount / totalCount) * 100);

  return {
    assignment: {
      id: assignment.id,
      title: assignment.title,
      description: assignment.description,
      deadline: assignment.deadline,
      oneDriveLink: assignment.oneDriveLink,
      submissionType: assignment.submissionType,
      course: assignment.course,
    },
    type: 'GROUP' as const,
    totalCount,
    submittedCount,
    percentage,
    groups: groupRows,
  };
}

export async function acknowledgeIndividualAssignment(
  assignmentId: string,
  studentId: string
) {
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    select: { id: true, courseId: true, submissionType: true },
  });

  if (!assignment) {
    throw new AppError('Assignment not found.', 404);
  }
  if (assignment.submissionType !== SubmissionType.INDIVIDUAL) {
    throw new AppError(
      'This is a group assignment. Only the group leader can acknowledge it.',
      400
    );
  }

  await ensureStudentEnrolled(studentId, assignment.courseId);

  const existing = await prisma.assignmentAcknowledgement.findUnique({
    where: { assignmentId_studentId: { assignmentId, studentId } },
  });

  if (existing) {
    throw new AppError('You have already acknowledged this assignment.', 409);
  }

  return prisma.assignmentAcknowledgement.create({
    data: { assignmentId, studentId },
  });
}

export async function acknowledgeGroupAssignment(
  assignmentId: string,
  studentId: string
) {
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    select: { id: true, courseId: true, submissionType: true },
  });

  if (!assignment) {
    throw new AppError('Assignment not found.', 404);
  }
  if (assignment.submissionType !== SubmissionType.GROUP) {
    throw new AppError(
      'This is an individual assignment. Use individual acknowledgement.',
      400
    );
  }

  await ensureStudentEnrolled(studentId, assignment.courseId);

  const membership = await prisma.groupMember.findUnique({
    where: {
      courseId_studentId: {
        courseId: assignment.courseId,
        studentId,
      },
    },
    include: {
      group: { select: { id: true, name: true, leaderId: true } },
    },
  });

  if (!membership) {
    throw new AppError(
      'You are not part of any group. Create or join one to submit this assignment.',
      400
    );
  }

  if (membership.group.leaderId !== studentId) {
    throw new AppError(
      'Only the group leader can acknowledge submission for this group.',
      403
    );
  }

  const existing = await prisma.groupAssignmentAcknowledgement.findUnique({
    where: {
      assignmentId_groupId: {
        assignmentId,
        groupId: membership.group.id,
      },
    },
  });

  if (existing) {
    throw new AppError(
      'Your group has already acknowledged this assignment.',
      409
    );
  }

  return prisma.groupAssignmentAcknowledgement.create({
    data: {
      assignmentId,
      groupId: membership.group.id,
      acknowledgedById: studentId,
    },
    include: {
      acknowledgedBy: { select: { id: true, name: true } },
      group: { select: { id: true, name: true } },
    },
  });
}
