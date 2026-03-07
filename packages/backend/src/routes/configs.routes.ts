import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/async.middleware';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth.middleware';
import { configService } from '../services/config.service';
import { BadRequestException, NotFoundException } from '../exceptions';
import { CreateConfigDto, UpdateConfigDto } from '@shipkit/shared';

const router = Router();

// ============================================
// PUBLIC ROUTES (must be defined before param routes)
// ============================================

// GET /api/configs/public/:uuid/:tag - Get config JSON directly (public)
router.get(
  '/public/:uuid/:tag',
  asyncHandler(async (req: Request, res: Response) => {
    const { uuid, tag } = req.params;

    const config = await configService.getPublicConfig(uuid, tag);
    if (!config) {
      throw new NotFoundException('Config not found');
    }

    // Return content directly as JSON
    res.json(config.content);
  })
);

// GET /api/configs/public/:uuid/:tag/full - Get config with metadata (public)
router.get(
  '/public/:uuid/:tag/full',
  asyncHandler(async (req: Request, res: Response) => {
    const { uuid, tag } = req.params;

    const config = await configService.getPublicConfigFull(uuid, tag);
    if (!config) {
      throw new NotFoundException('Config not found');
    }

    res.json({ success: true, data: config });
  })
);

// ============================================
// AUTHENTICATED ROUTES
// ============================================

// GET /api/configs - List all configs for user (grouped by UUID)
router.get(
  '/',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const configs = await configService.findAllByUser(authReq.user.id);
    res.json({ success: true, data: configs });
  })
);

// GET /api/configs/by-uuid/:uuid - Get all configs for a UUID
router.get(
  '/by-uuid/:uuid',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { uuid } = req.params;

    const configs = await configService.findAllByUuid(uuid, authReq.user.id);
    res.json({ success: true, data: configs });
  })
);

// POST /api/configs - Create config
router.post(
  '/',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const dto: CreateConfigDto = req.body;

    if (!dto.tag || typeof dto.tag !== 'string') {
      throw new BadRequestException('Tag is required');
    }

    if (!dto.content || typeof dto.content !== 'object') {
      throw new BadRequestException('Content must be a valid JSON object');
    }

    const config = await configService.create(dto, authReq.user.id);
    res.status(201).json({ success: true, data: config });
  })
);

// PUT /api/configs/:uuid/:tag - Update config
router.put(
  '/:uuid/:tag',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { uuid, tag } = req.params;
    const dto: UpdateConfigDto = req.body;

    if (!dto.content || typeof dto.content !== 'object') {
      throw new BadRequestException('Content must be a valid JSON object');
    }

    const config = await configService.update(uuid, tag, dto, authReq.user.id);
    res.json({ success: true, data: config });
  })
);

// DELETE /api/configs/:uuid/:tag - Delete single config
router.delete(
  '/:uuid/:tag',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { uuid, tag } = req.params;

    await configService.delete(uuid, tag, authReq.user.id);
    res.json({ success: true, message: 'Config deleted' });
  })
);

// DELETE /api/configs/by-uuid/:uuid - Delete all configs for a UUID
router.delete(
  '/by-uuid/:uuid',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { uuid } = req.params;

    await configService.deleteAllByUuid(uuid, authReq.user.id);
    res.json({ success: true, message: 'All configs deleted' });
  })
);

export default router;
