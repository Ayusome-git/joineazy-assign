import { SubmissionType } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';

export interface CreateCourseInput {
  name: string;
  code: string;
  semester?: string;
}

export async function createCourse(
  professorId: string,
  input: CreateCourseInput
) {
  const normalizedCode = input.code.trim().toUpperCase();

  const existing = await prisma.course.findUnique({
    where: { code: normalizedCode },
    select: { id: true },
  });

  if (existing) {
    throw new AppError('A course with this code already exists.', 409);
  }

  const course = await prisma.course.create({
    data: {
      name: input.name.trim(),
      code: normalizedCode,
      semester: input.semester?.trim() || null,
      professorId,
    },
    include: {
      professor: {
        select: { id: true, name: true, email: true },
      },
      _count: {
        select: {
          enrollments: true,
          assignments: true,
          groups: true,
        },
      },
    },
  });

  return {
    id: course.id,
    name: course.name,
    code: course.code,
    semester: course.semester,
    professor: course.professor,
    studentCount: course._count.enrollments,
    assignmentCount: course._count.assignments,
    groupCount: course._count.groups,
    createdAt: course.createdAt,
  };
}

export type UpdateCourseInput = Partial<CreateCourseInput>;

export async function updateCourse(
  professorId: string,
  courseId: string,
  input: UpdateCourseInput
) {
  const existing = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, professorId: true, code: true },
  });

  if (!existing) {
    throw new AppError('Course not found.', 404);
  }
  if (existing.professorId !== professorId) {
    throw new AppError('You do not have permission to edit this course.', 403);
  }

  let normalizedCode: string | undefined;
  if (input.code !== undefined) {
    normalizedCode = input.code.trim().toUpperCase();
    if (normalizedCode !== existing.code) {
      const duplicate = await prisma.course.findUnique({
        where: { code: normalizedCode },
        select: { id: true },
      });
      if (duplicate) {
        throw new AppError('A course with this code already exists.', 409);
      }
    }
  }

  const course = await prisma.course.update({
    where: { id: courseId },
    data: {
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(normalizedCode !== undefined ? { code: normalizedCode } : {}),
      ...(input.semester !== undefined
        ? { semester: input.semester.trim() || null }
        : {}),
    },
    include: {
      professor: {
        select: { id: true, name: true, email: true },
      },
      _count: {
        select: {
          enrollments: true,
          assignments: true,
          groups: true,
        },
      },
    },
  });

  return {
    id: course.id,
    name: course.name,
    code: course.code,
    semester: course.semester,
    professor: course.professor,
    studentCount: course._count.enrollments,
    assignmentCount: course._count.assignments,
    groupCount: course._count.groups,
    createdAt: course.createdAt,
  };
}

export async function deleteCourse(professorId: string, courseId: string) {
  const existing = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, professorId: true },
  });

  if (!existing) {
    throw new AppError('Course not found.', 404);
  }
  if (existing.professorId !== professorId) {
    throw new AppError('You do not have permission to delete this course.', 403);
  }

  await prisma.course.delete({ where: { id: courseId } });
}

export async function getCourseStudents(professorId: string, courseId: string) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, professorId: true },
  });
  if (!course) throw new AppError('Course not found.', 404);
  if (course.professorId !== professorId) {
    throw new AppError('You do not have access to this course.', 403);
  }

  const [allStudents, enrollments] = await Promise.all([
    prisma.user.findMany({
      where: { role: 'STUDENT' },
      select: { id: true, name: true, email: true },
      orderBy: { name: 'asc' },
    }),
    prisma.enrollment.findMany({
      where: { courseId },
      select: { studentId: true },
    }),
  ]);

  const enrolledSet = new Set(enrollments.map((e) => e.studentId));
  return {
    enrolledStudents: allStudents.filter((s) => enrolledSet.has(s.id)),
    availableStudents: allStudents.filter((s) => !enrolledSet.has(s.id)),
  };
}

export async function enrollStudentsInCourse(
  professorId: string,
  courseId: string,
  studentIds: string[]
) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, professorId: true },
  });
  if (!course) throw new AppError('Course not found.', 404);
  if (course.professorId !== professorId) {
    throw new AppError('You do not have permission to modify enrollments.', 403);
  }

  const uniqueIds = Array.from(new Set(studentIds));
  const validStudents = await prisma.user.findMany({
    where: { id: { in: uniqueIds }, role: 'STUDENT' },
    select: { id: true, name: true, email: true },
    orderBy: { name: 'asc' },
  });

  if (validStudents.length === 0) {
    throw new AppError('No valid student accounts found to enroll.', 404);
  }

  await prisma.enrollment.createMany({
    data: validStudents.map((s) => ({ studentId: s.id, courseId })),
    skipDuplicates: true,
  });

  return validStudents;
}

export async function enrollStudentInCourse(
  professorId: string,
  courseId: string,
  input: { studentId?: string; email?: string }
) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, professorId: true },
  });
  if (!course) throw new AppError('Course not found.', 404);
  if (course.professorId !== professorId) {
    throw new AppError('You do not have permission to modify enrollments.', 403);
  }

  const student = input.studentId
    ? await prisma.user.findFirst({
        where: { id: input.studentId, role: 'STUDENT' },
        select: { id: true, name: true, email: true },
      })
    : input.email
    ? await prisma.user.findFirst({
        where: { email: input.email.trim().toLowerCase(), role: 'STUDENT' },
        select: { id: true, name: true, email: true },
      })
    : null;

  if (!student) {
    throw new AppError('Student account not found.', 404);
  }

  const existing = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId: student.id, courseId } },
    select: { id: true },
  });

  if (existing) {
    throw new AppError('This student is already enrolled in this course.', 409);
  }

  await prisma.enrollment.create({
    data: { studentId: student.id, courseId },
  });

  return student;
}

export async function unenrollStudentFromCourse(
  professorId: string,
  courseId: string,
  studentId: string
) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, professorId: true },
  });
  if (!course) throw new AppError('Course not found.', 404);
  if (course.professorId !== professorId) {
    throw new AppError('You do not have permission to modify enrollments.', 403);
  }

  await prisma.$transaction([
    prisma.groupMember.deleteMany({ where: { courseId, studentId } }),
    prisma.enrollment.deleteMany({ where: { courseId, studentId } }),
  ]);
}

export async function getProfessorCourses(professorId: string) {
  const courses = await prisma.course.findMany({
    where: { professorId },
    orderBy: { createdAt: 'desc' },
    include: {
      professor: {
        select: { id: true, name: true, email: true },
      },
      _count: {
        select: {
          enrollments: true,
          assignments: true,
          groups: true,
        },
      },
    },
  });

  return courses.map((course) => ({
    id: course.id,
    name: course.name,
    code: course.code,
    semester: course.semester,
    professor: course.professor,
    studentCount: course._count.enrollments,
    assignmentCount: course._count.assignments,
    groupCount: course._count.groups,
    createdAt: course.createdAt,
  }));
}

export async function getProfessorCourseById(
  professorId: string,
  courseId: string
) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      professor: {
        select: { id: true, name: true, email: true },
      },
      _count: {
        select: {
          enrollments: true,
          assignments: true,
          groups: true,
        },
      },
    },
  });

  if (!course) {
    throw new AppError('Course not found.', 404);
  }

  if (course.professorId !== professorId) {
    throw new AppError('You do not have access to this course.', 403);
  }

  return {
    id: course.id,
    name: course.name,
    code: course.code,
    semester: course.semester,
    professor: course.professor,
    studentCount: course._count.enrollments,
    assignmentCount: course._count.assignments,
    groupCount: course._count.groups,
    createdAt: course.createdAt,
  };
}

export async function getStudentCourses(studentId: string) {
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId },
    include: {
      course: {
        include: {
          professor: {
            select: { id: true, name: true, email: true },
          },
          assignments: {
            select: {
              id: true,
              submissionType: true,
              acknowledgements: {
                where: { studentId },
                select: { id: true },
              },
              groupAcknowledgements: {
                where: {
                  group: {
                    members: {
                      some: { studentId },
                    },
                  },
                },
                select: { id: true },
              },
            },
          },
          _count: {
            select: {
              assignments: true,
              groups: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return enrollments.map(({ course }) => {
    const pendingCount = course.assignments.filter((assignment) => {
      if (assignment.submissionType === SubmissionType.INDIVIDUAL) {
        return assignment.acknowledgements.length === 0;
      }
      return assignment.groupAcknowledgements.length === 0;
    }).length;

    return {
      id: course.id,
      name: course.name,
      code: course.code,
      semester: course.semester,
      professor: course.professor,
      assignmentCount: course._count.assignments,
      pendingCount,
      groupCount: course._count.groups,
      createdAt: course.createdAt,
    };
  });
}

export async function getStudentCourseById(studentId: string, courseId: string) {
  const enrollment = await prisma.enrollment.findUnique({
    where: {
      studentId_courseId: { studentId, courseId },
    },
    include: {
      course: {
        include: {
          professor: {
            select: { id: true, name: true, email: true },
          },
          _count: {
            select: {
              assignments: true,
              groups: true,
            },
          },
        },
      },
    },
  });

  if (!enrollment) {
    throw new AppError('You are not enrolled in this course.', 403);
  }

  const { course } = enrollment;
  return {
    id: course.id,
    name: course.name,
    code: course.code,
    semester: course.semester,
    professor: course.professor,
    assignmentCount: course._count.assignments,
    groupCount: course._count.groups,
    createdAt: course.createdAt,
  };
}
