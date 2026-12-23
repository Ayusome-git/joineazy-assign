import { Request, Response } from 'express';
import {
  getProfessorCourseById,
  getProfessorCourses,
  getStudentCourseById,
  getStudentCourses,
} from '../services/course.service';
import { asyncHandler } from '../utils/asyncHandler';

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
