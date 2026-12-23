import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient, Role, SubmissionType } from '@prisma/client';

const prisma = new PrismaClient();

const DEMO_PASSWORD = 'Password@123';

function daysFromNow(days: number, hour: number, minute: number = 0): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date;
}

async function main() {
  console.log('Seeding Joineazy Assign database...');
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // Professors
  const profA = await prisma.user.upsert({
    where: { email: 'professor1@joineazy.demo' },
    update: {},
    create: {
      name: 'Dr. Arvind Mehta',
      email: 'professor1@joineazy.demo',
      passwordHash,
      role: Role.PROFESSOR,
    },
  });

  const profB = await prisma.user.upsert({
    where: { email: 'professor2@joineazy.demo' },
    update: {},
    create: {
      name: 'Prof. Sunita Rao',
      email: 'professor2@joineazy.demo',
      passwordHash,
      role: Role.PROFESSOR,
    },
  });

  // Students
  const studentSeed = [
    { name: 'Aarav Sharma', email: 'student1@joineazy.demo' },
    { name: 'Ananya Singh', email: 'student2@joineazy.demo' },
    { name: 'Rohan Verma', email: 'student3@joineazy.demo' },
    { name: 'Priya Das', email: 'student4@joineazy.demo' },
    { name: 'Neha Gupta', email: 'student5@joineazy.demo' },
  ];

  const students = [];
  for (const s of studentSeed) {
    const created = await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        name: s.name,
        email: s.email,
        passwordHash,
        role: Role.STUDENT,
      },
    });
    students.push(created);
  }

  const [s1, s2, s3, s4, s5] = students;

  // Courses
  const dbms = await prisma.course.upsert({
    where: { code: 'MCA-503' },
    update: {},
    create: {
      name: 'Database Management Systems',
      code: 'MCA-503',
      semester: 'Fall 2026',
      professorId: profA.id,
    },
  });

  const webEng = await prisma.course.upsert({
    where: { code: 'CS-412' },
    update: {},
    create: {
      name: 'Modern Web Engineering',
      code: 'CS-412',
      semester: 'Fall 2026',
      professorId: profA.id,
    },
  });

  const softwareArch = await prisma.course.upsert({
    where: { code: 'SE-520' },
    update: {},
    create: {
      name: 'Software Architecture & Design',
      code: 'SE-520',
      semester: 'Fall 2026',
      professorId: profB.id,
    },
  });

  // Enrollments (varied across courses to demonstrate isolation)
  const enrollmentPairs = [
    // DBMS: all 5 students
    ...students.map((st) => ({ studentId: st.id, courseId: dbms.id })),
    // Web Engineering: students 1, 2, 3, 4
    { studentId: s1.id, courseId: webEng.id },
    { studentId: s2.id, courseId: webEng.id },
    { studentId: s3.id, courseId: webEng.id },
    { studentId: s4.id, courseId: webEng.id },
    // Software Architecture: students 1, 4, 5
    { studentId: s1.id, courseId: softwareArch.id },
    { studentId: s4.id, courseId: softwareArch.id },
    { studentId: s5.id, courseId: softwareArch.id },
  ];

  for (const pair of enrollmentPairs) {
    await prisma.enrollment.upsert({
      where: {
        studentId_courseId: {
          studentId: pair.studentId,
          courseId: pair.courseId,
        },
      },
      update: {},
      create: pair,
    });
  }

  // Groups for DBMS
  const groupAlpha = await prisma.group.upsert({
    where: { courseId_name: { courseId: dbms.id, name: 'Group Alpha' } },
    update: {},
    create: {
      name: 'Group Alpha',
      courseId: dbms.id,
      leaderId: s1.id,
    },
  });

  const groupBeta = await prisma.group.upsert({
    where: { courseId_name: { courseId: dbms.id, name: 'Group Beta' } },
    update: {},
    create: {
      name: 'Group Beta',
      courseId: dbms.id,
      leaderId: s4.id,
    },
  });

  const alphaMembers = [s1, s2, s3];
  for (const member of alphaMembers) {
    await prisma.groupMember.upsert({
      where: { courseId_studentId: { courseId: dbms.id, studentId: member.id } },
      update: {},
      create: {
        groupId: groupAlpha.id,
        courseId: dbms.id,
        studentId: member.id,
      },
    });
  }

  // Leave s5 without a group in DBMS so evaluators can immediately test the "no group" UI
  await prisma.groupMember.upsert({
    where: { courseId_studentId: { courseId: dbms.id, studentId: s4.id } },
    update: {},
    create: {
      groupId: groupBeta.id,
      courseId: dbms.id,
      studentId: s4.id,
    },
  });

  // Seed Assignments (idempotent check by title + courseId)
  async function ensureAssignment(data: {
    title: string;
    description: string;
    deadline: Date;
    oneDriveLink: string;
    submissionType: SubmissionType;
    courseId: string;
    createdById: string;
  }) {
    const existing = await prisma.assignment.findFirst({
      where: { title: data.title, courseId: data.courseId },
    });
    if (existing) return existing;
    return prisma.assignment.create({ data });
  }

  const a1 = await ensureAssignment({
    title: 'Normalization & BCNF Design Report',
    description:
      'Analyze the provided university schema, eliminate transitive and partial dependencies up to BCNF, and upload the ER diagram PDF to the OneDrive folder.',
    deadline: daysFromNow(4, 23, 59),
    oneDriveLink: 'https://onedrive.live.com/?id=joineazy-dbms-bcnf',
    submissionType: SubmissionType.INDIVIDUAL,
    courseId: dbms.id,
    createdById: profA.id,
  });

  const a2 = await ensureAssignment({
    title: 'Distributed Query Optimization Case Study',
    description:
      'Work with your course group to benchmark indexing strategies and submit a single consolidated report with query execution plans.',
    deadline: daysFromNow(7, 17, 30),
    oneDriveLink: 'https://onedrive.live.com/?id=joineazy-dbms-group',
    submissionType: SubmissionType.GROUP,
    courseId: dbms.id,
    createdById: profA.id,
  });

  const a3 = await ensureAssignment({
    title: 'SQL Transactions & Isolation Lab',
    description:
      'Demonstrate READ COMMITTED, REPEATABLE READ, and SERIALIZABLE anomalies using PostgreSQL scripts and submit your recorded log output.',
    deadline: daysFromNow(-2, 18, 0),
    oneDriveLink: 'https://onedrive.live.com/?id=joineazy-dbms-tx',
    submissionType: SubmissionType.INDIVIDUAL,
    courseId: dbms.id,
    createdById: profA.id,
  });

  const a4 = await ensureAssignment({
    title: 'Accessible React Component Library',
    description:
      'Build keyboard-accessible modal, tabs, and filter bar components with TypeScript and Tailwind CSS. Upload your build archive and documentation.',
    deadline: daysFromNow(5, 16, 0),
    oneDriveLink: 'https://onedrive.live.com/?id=joineazy-web-a11y',
    submissionType: SubmissionType.INDIVIDUAL,
    courseId: webEng.id,
    createdById: profA.id,
  });

  const a5 = await ensureAssignment({
    title: 'REST API Design & Security Review',
    description:
      'Review the sample microservices specification for authentication, RBAC, and input validation gaps. Submit a structured architecture memo.',
    deadline: daysFromNow(-1, 14, 30),
    oneDriveLink: 'https://onedrive.live.com/?id=joineazy-se-review',
    submissionType: SubmissionType.INDIVIDUAL,
    courseId: softwareArch.id,
    createdById: profB.id,
  });

  // Seed Individual Acknowledgements
  const individualAcks = [
    { assignmentId: a1.id, studentId: s1.id },
    { assignmentId: a1.id, studentId: s3.id },
    { assignmentId: a3.id, studentId: s1.id }, // submitted on time (not overdue)
    { assignmentId: a4.id, studentId: s2.id },
    { assignmentId: a5.id, studentId: s4.id },
  ];

  for (const ack of individualAcks) {
    await prisma.assignmentAcknowledgement.upsert({
      where: {
        assignmentId_studentId: {
          assignmentId: ack.assignmentId,
          studentId: ack.studentId,
        },
      },
      update: {},
      create: ack,
    });
  }

  // Seed Group Acknowledgement (Group Alpha acknowledged by leader s1)
  await prisma.groupAssignmentAcknowledgement.upsert({
    where: {
      assignmentId_groupId: {
        assignmentId: a2.id,
        groupId: groupAlpha.id,
      },
    },
    update: {},
    create: {
      assignmentId: a2.id,
      groupId: groupAlpha.id,
      acknowledgedById: s1.id,
    },
  });

  console.log('Seed completed successfully.');
  console.log('Demo credentials (password for all accounts):', DEMO_PASSWORD);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
