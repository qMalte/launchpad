import { Request, Response, NextFunction } from 'express';
import { auth } from '../auth';
import { UnauthorizedException } from '../exceptions';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  createdAt: Date;
  updatedAt: Date;
  isAnonymous: boolean | null;
}

export interface AuthenticatedSession {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
  ipAddress: string | null;
  userAgent: string | null;
}

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
  session: AuthenticatedSession;
}

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const session = await auth.api.getSession({
      headers: req.headers as Record<string, string>,
    });

    if (!session || !session.user) {
      throw new UnauthorizedException('Authentication required');
    }

    (req as AuthenticatedRequest).user = session.user as AuthenticatedUser;
    (req as AuthenticatedRequest).session = session.session as AuthenticatedSession;

    next();
  } catch (error) {
    if (error instanceof UnauthorizedException) {
      next(error);
    } else {
      next(new UnauthorizedException('Authentication failed'));
    }
  }
}
