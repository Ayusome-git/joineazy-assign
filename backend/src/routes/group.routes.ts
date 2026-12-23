import { Router } from 'express';
import {
  createGroupController,
  getMyGroupController,
  joinGroupController,
  listGroupsController,
} from '../controllers/group.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';

const router = Router();

router.get('/courses/:courseId/groups', authenticate, listGroupsController);
router.get(
  '/courses/:courseId/my-group',
  authenticate,
  requireRole('STUDENT'),
  getMyGroupController
);
router.post(
  '/courses/:courseId/groups',
  authenticate,
  requireRole('STUDENT'),
  createGroupController
);
router.post(
  '/groups/:groupId/join',
  authenticate,
  requireRole('STUDENT'),
  joinGroupController
);

export default router;
