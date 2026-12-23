import { Request, Response } from 'express';
import { z } from 'zod';
import {
  createCourse,
  deleteCourse,
  enrollStudentInCourse,
  enrollStudentsInCourse,
  getCourseStudents,
  getProfessorCourseById,
  getProfessorCourses,
  getStudentCourseById,
  getStudentCourses,
  unenrollStudentFromCourse,
  updateCourse,
} from '../services/course.service';
import { asyncHandler } from '../utils/asyncHandler';

const createCourseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Course name must be at least 2 characters.')
    .max(120, 'Course name must be 120 characters or fewer.'),
  code: z
    .string()
    .trim()
    .min(2, 'Course code must be at least 2 characters.')
    .max(24, 'Course code must be 24 characters or fewer.'),
  semester: z.string().trim().max(40).optional(),
});

const updateCourseSchema = createCourseSchema.partial();

export const createCourseController = asyncHandler(
  async (req: Request, res: Response) => {
    const parsed = createCourseSchema.parse(req.body);
    const course = await createCourse(req.user!.userId, parsed);
    res.status(201).json({ course });
  }
);

export const updateCourseController = asyncHandler(
  async (req: Request, res: Response) => {
    const parsed = updateCourseSchema.parse(req.body);
    const course = await updateCourse(
      req.user!.userId,
      req.params.courseId,
      parsed
    );
    res.json({ course });
  }
);

export const deleteCourseController = asyncHandler(
  async (req: Request, res: Response) => {
    await deleteCourse(req.user!.userId, req.params.courseId);
    res.status(204).send();
  }
);

const enrollStudentSchema = z
  .object({
    studentId: z.string().min(1).optional(),
    studentIds: z.array(z.string().min(1)).min(1).optional(),
    email: z.string().trim().email('Please enter a valid email.').optional(),
  })
  .refine(
    (data) =>
      Boolean(
        data.studentId ||
          data.email ||
          (data.studentIds && data.studentIds.length > 0)
      ),
    {
      message: 'Provide studentIds, studentId, or email to enroll.',
    }
  );

export const listCourseStudentsController = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await getCourseStudents(
      req.user!.userId,
      req.params.courseId
    );
    res.json(result);
  }
);

export const enrollStudentController = asyncHandler(
  async (req: Request, res: Response) => {
    const parsed = enrollStudentSchema.parse(req.body);
    if (parsed.studentIds && parsed.studentIds.length > 0) {
      const students = await enrollStudentsInCourse(
        req.user!.userId,
        req.params.courseId,
        parsed.studentIds
      );
      res.status(201).json({ students });
      return;
    }
    const student = await enrollStudentInCourse(
      req.user!.userId,
      req.params.courseId,
      parsed
    );
    res.status(201).json({ student });
  }
);

export const unenrollStudentController = asyncHandler(
  async (req: Request, res: Response) => {
    await unenrollStudentFromCourse(
      req.user!.userId,
      req.params.courseId,
      req.params.studentId
    );
    res.status(204).send();
  }
);

export const listProfessorCourses = asyncHandler(
  async (req: Request, res: Response) => {
    const courses = await getProfessorCourses(req.user!.userId);
    res.json({ courses });
  }
);

export const getProfessorCourse = asyncHandler(
  async (req: Request, res: Response) => {
    const course = await getProfessorCourseById(
      req.user!.userId,
      req.params.courseId
    );
    res.json({ course });
  }
);

export const listStudentCourses = asyncHandler(
  async (req: Request, res: Response) => {
    const courses = await getStudentCourses(req.user!.userId);
    res.json({ courses });
  }
);

export const getStudentCourse = asyncHandler(
  async (req: Request, res: Response) => {
    const course = await getStudentCourseById(
      req.user!.userId,
      req.params.courseId
    );
    res.json({ course });
  }
);
