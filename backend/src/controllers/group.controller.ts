import { Request, Response } from 'express';
import { z } from 'zod';
import {
  createCourseGroup,
  getMyGroupInCourse,
  joinGroup,
  listCourseGroups,
} from '../services/group.service';
import { asyncHandler } from '../utils/asyncHandler';

const createGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Group name must be at least 2 characters.')
    .max(60, 'Group name must be 60 characters or fewer.'),
});

export const listGroupsController = asyncHandler(
  async (req: Request, res: Response) => {
    const groups = await listCourseGroups(
      req.params.courseId,
      req.user!.userId,
      req.user!.role
    );
    res.json({ groups });
  }
);

export const getMyGroupController = asyncHandler(
  async (req: Request, res: Response) => {
    const group = await getMyGroupInCourse(
      req.params.courseId,
      req.user!.userId
    );
    res.json({ group });
  }
);

export const createGroupController = asyncHandler(
  async (req: Request, res: Response) => {
    const parsed = createGroupSchema.parse(req.body);
    const group = await createCourseGroup(
      req.params.courseId,
      req.user!.userId,
      parsed.name
    );
    res.status(201).json({ group });
  }
);

export const joinGroupController = asyncHandler(
  async (req: Request, res: Response) => {
    const group = await joinGroup(req.params.groupId, req.user!.userId);
    res.json({ group });
  }
);
