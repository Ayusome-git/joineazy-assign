import { Router } from 'express';
import {
  acknowledgeGroupController,
  acknowledgeIndividualController,
} from '../controllers/acknowledgement.controller';
import {
  createAssignmentController,
  deleteAssignmentController,
  getAssignmentController,
  listAssignmentsController,
  trackingController,
  updateAssignmentController,
} from '../controllers/assignment.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';

const router = Router();

router.get(
  '/courses/:courseId/assignments',
  authenticate,
  listAssignmentsController
);
router.post(
  '/courses/:courseId/assignments',
  authenticate,
  requireRole('PROFESSOR'),
  createAssignmentController
);

router.get('/assignments/:assignmentId', authenticate, getAssignmentController);
router.put(
  '/assignments/:assignmentId',
  authenticate,
  requireRole('PROFESSOR'),
  updateAssignmentController
);
router.delete(
  '/assignments/:assignmentId',
  authenticate,
  requireRole('PROFESSOR'),
  deleteAssignmentController
);

router.get(
  '/assignments/:assignmentId/tracking',
  authenticate,
  requireRole('PROFESSOR'),
  trackingController
);

router.post(
  '/assignments/:assignmentId/acknowledge',
  authenticate,
  requireRole('STUDENT'),
  acknowledgeIndividualController
);
router.post(
  '/assignments/:assignmentId/group-acknowledge',
  authenticate,
  requireRole('STUDENT'),
  acknowledgeGroupController
);

export default router;
