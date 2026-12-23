import { Router } from 'express';
import {
  createCourseController,
  deleteCourseController,
  getProfessorCourse,
  getStudentCourse,
  listProfessorCourses,
  listStudentCourses,
  updateCourseController,
} from '../controllers/course.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';

const router = Router();

router.post(
  '/professor/courses',
  authenticate,
  requireRole('PROFESSOR'),
  createCourseController
);
router.get(
  '/professor/courses',
  authenticate,
  requireRole('PROFESSOR'),
  listProfessorCourses
);
router.get(
  '/professor/courses/:courseId',
  authenticate,
  requireRole('PROFESSOR'),
  getProfessorCourse
);
router.put(
  '/professor/courses/:courseId',
  authenticate,
  requireRole('PROFESSOR'),
  updateCourseController
);
router.delete(
  '/professor/courses/:courseId',
  authenticate,
  requireRole('PROFESSOR'),
  deleteCourseController
);

router.get(
  '/student/courses',
  authenticate,
  requireRole('STUDENT'),
  listStudentCourses
);
router.get(
  '/student/courses/:courseId',
  authenticate,
  requireRole('STUDENT'),
  getStudentCourse
);

export default router;
