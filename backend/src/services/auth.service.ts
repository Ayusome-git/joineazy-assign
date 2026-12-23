import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { signToken } from '../utils/jwt';

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
};

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface LoginInput {
  email: string;
  password: string;
}

export async function registerUser(input: RegisterInput) {
  const normalizedEmail = input.email.trim().toLowerCase();

  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true },
  });

  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  const user = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: input.role,
    },
    select: safeUserSelect,
  });

  const token = signToken({ userId: user.id, role: user.role });
  return { token, user };
}

export async function loginUser(input: LoginInput) {
  const normalizedEmail = input.email.trim().toLowerCase();

  const userWithPassword = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!userWithPassword) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isValid = await bcrypt.compare(
    input.password,
    userWithPassword.passwordHash
  );

  if (!isValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const user = {
    id: userWithPassword.id,
    name: userWithPassword.name,
    email: userWithPassword.email,
    role: userWithPassword.role,
    createdAt: userWithPassword.createdAt,
  };

  const token = signToken({ userId: user.id, role: user.role });
  return { token, user };
}

export async function getUserById(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: safeUserSelect,
  });

  if (!user) {
    throw new AppError('User account not found.', 404);
  }

  return user;
}
