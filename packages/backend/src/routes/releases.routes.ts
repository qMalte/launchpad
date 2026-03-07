import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/async.middleware';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth.middleware';
import { releaseService } from '../services/release.service';
import { BadRequestException } from '../exceptions';
import {
  CreateReleaseDto,
  UpdateReleaseDto,
  AttachProjectsDto,
  DetachProjectsDto,
} from '@shipkit/shared';

const router = Router();

// ============================================
// AUTHENTICATED ROUTES (all routes require auth)
// ============================================

// GET /api/releases - List all releases for user
router.get(
  '/',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const releases = await releaseService.findAllByUser(authReq.user.id);
    res.json({ success: true, data: releases });
  })
);

// GET /api/releases/:uuid - Get single release with projects
router.get(
  '/:uuid',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { uuid } = req.params;
    const release = await releaseService.findByUuidWithProjects(uuid, authReq.user.id);
    res.json({ success: true, data: release });
  })
);

// POST /api/releases - Create release
router.post(
  '/',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const dto: CreateReleaseDto = req.body;

    if (!dto.version || typeof dto.version !== 'string') {
      throw new BadRequestException('Version is required');
    }

    const release = await releaseService.create(dto, authReq.user.id);
    res.status(201).json({ success: true, data: release });
  })
);

// PUT /api/releases/:uuid - Update release
router.put(
  '/:uuid',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { uuid } = req.params;
    const dto: UpdateReleaseDto = req.body;

    const release = await releaseService.update(uuid, dto, authReq.user.id);
    res.json({ success: true, data: release });
  })
);

// DELETE /api/releases/:uuid - Delete release
router.delete(
  '/:uuid',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { uuid } = req.params;

    await releaseService.delete(uuid, authReq.user.id);
    res.json({ success: true, message: 'Release deleted' });
  })
);

// POST /api/releases/:uuid/projects - Attach projects to release
router.post(
  '/:uuid/projects',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { uuid } = req.params;
    const dto: AttachProjectsDto = req.body;

    if (!dto.projectUuids || !Array.isArray(dto.projectUuids)) {
      throw new BadRequestException('projectUuids array is required');
    }

    const release = await releaseService.attachProjects(uuid, dto.projectUuids, authReq.user.id);
    res.json({ success: true, data: release });
  })
);

// DELETE /api/releases/:uuid/projects - Detach projects from release
router.delete(
  '/:uuid/projects',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { uuid } = req.params;
    const dto: DetachProjectsDto = req.body;

    if (!dto.projectUuids || !Array.isArray(dto.projectUuids)) {
      throw new BadRequestException('projectUuids array is required');
    }

    const release = await releaseService.detachProjects(uuid, dto.projectUuids, authReq.user.id);
    res.json({ success: true, data: release });
  })
);

export default router;
