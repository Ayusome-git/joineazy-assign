import { Role } from '@prisma/client';
import { Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../middleware/error.middleware';
import { getUserById, loginUser, registerUser } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
    email: z.string().trim().email('Please enter a valid email address.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
    role: z.enum([Role.STUDENT, Role.PROFESSOR], {
      errorMap: () => ({ message: 'Role must be STUDENT or PROFESSOR.' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export const registerController = asyncHandler(
  async (req: Request, res: Response) => {
    const parsed = registerSchema.parse(req.body);
    const result = await registerUser({
      name: parsed.name,
      email: parsed.email,
      password: parsed.password,
      role: parsed.role,
    });
    res.status(201).json(result);
  }
);

export const loginController = asyncHandler(
  async (req: Request, res: Response) => {
    const parsed = loginSchema.parse(req.body);
    const result = await loginUser(parsed);
    res.status(200).json(result);
  }
);

export const meController = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required.', 401);
  }
  const user = await getUserById(req.user.userId);
  res.status(200).json({ user });
});
