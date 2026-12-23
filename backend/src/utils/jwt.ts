import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import type { JwtPayload } from '../types';

export function signToken(payload: JwtPayload): string {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.jwtSecret, options);
}

export function verifyToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, env.jwtSecret);
  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    typeof (decoded as JwtPayload).userId !== 'string' ||
    ((decoded as JwtPayload).role !== 'STUDENT' &&
      (decoded as JwtPayload).role !== 'PROFESSOR')
  ) {
    throw new Error('Invalid token payload');
  }
  return {
    userId: (decoded as JwtPayload).userId,
    role: (decoded as JwtPayload).role,
  };
}
