import { SubmissionType } from '@prisma/client';
import { Request, Response } from 'express';
import { z } from 'zod';
import {
  createAssignment,
  deleteAssignment,
  getAssignmentById,
  getAssignmentTracking,
  listCourseAssignments,
  updateAssignment,
} from '../services/assignment.service';
import { asyncHandler } from '../utils/asyncHandler';

const httpUrlSchema = z
  .string()
  .trim()
  .url('Please enter a valid URL.')
  .refine(
    (val) => val.startsWith('http://') || val.startsWith('https://'),
    'URL must start with http:// or https://'
  );

const createAssignmentSchema = z.object({
  title: z.string().trim().min(2, 'Title is required.'),
  description: z.string().trim().min(5, 'Description is required.'),
  deadline: z.string().min(1, 'Deadline date and time are required.'),
  oneDriveLink: httpUrlSchema,
  submissionType: z.enum([SubmissionType.INDIVIDUAL, SubmissionType.GROUP]),
});

const updateAssignmentSchema = createAssignmentSchema.partial();

export const listAssignmentsController = asyncHandler(
  async (req: Request, res: Response) => {
    const assignments = await listCourseAssignments(
      req.params.courseId,
      req.user!.userId,
      req.user!.role
    );
    res.json({ assignments });
  }
);

export const getAssignmentController = asyncHandler(
  async (req: Request, res: Response) => {
    const assignment = await getAssignmentById(
      req.params.assignmentId,
      req.user!.userId,
      req.user!.role
    );
    res.json({ assignment });
  }
);

export const createAssignmentController = asyncHandler(
  async (req: Request, res: Response) => {
    const parsed = createAssignmentSchema.parse(req.body);
    const assignment = await createAssignment(
      req.params.courseId,
      req.user!.userId,
      parsed
    );
    res.status(201).json({ assignment });
  }
);

export const updateAssignmentController = asyncHandler(
  async (req: Request, res: Response) => {
    const parsed = updateAssignmentSchema.parse(req.body);
    const assignment = await updateAssignment(
      req.params.assignmentId,
      req.user!.userId,
      parsed
    );
    res.json({ assignment });
  }
);

export const deleteAssignmentController = asyncHandler(
  async (req: Request, res: Response) => {
    await deleteAssignment(req.params.assignmentId, req.user!.userId);
    res.status(204).send();
  }
);

export const trackingController = asyncHandler(
  async (req: Request, res: Response) => {
    const tracking = await getAssignmentTracking(
      req.params.assignmentId,
      req.user!.userId
    );
    res.json(tracking);
  }
);
