import { NextFunction, Request, Response } from 'express';
import type { UserRole } from '../types';
import { AppError } from './error.middleware';

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required.', 401));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError(
          'You do not have permission to perform this action.',
          403
        )
      );
      return;
    }

    next();
  };
}
