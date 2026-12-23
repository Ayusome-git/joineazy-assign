import { Request, Response } from 'express';
import {
  acknowledgeGroupAssignment,
  acknowledgeIndividualAssignment,
} from '../services/assignment.service';
import { asyncHandler } from '../utils/asyncHandler';

export const acknowledgeIndividualController = asyncHandler(
  async (req: Request, res: Response) => {
    const acknowledgement = await acknowledgeIndividualAssignment(
      req.params.assignmentId,
      req.user!.userId
    );
    res.status(201).json({ acknowledgement });
  }
);

export const acknowledgeGroupController = asyncHandler(
  async (req: Request, res: Response) => {
    const acknowledgement = await acknowledgeGroupAssignment(
      req.params.assignmentId,
      req.user!.userId
    );
    res.status(201).json({ acknowledgement });
  }
);
