import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/async.middleware';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth.middleware';
import { projectService } from '../services/project.service';
import { BadRequestException, NotFoundException } from '../exceptions';
import { CreateProjectDto, UpdateProjectDto, BuildNumberIncrementDto } from '@shipkit/shared';

const router = Router();

// ============================================
// AUTHENTICATED ROUTES
// ============================================

// GET /api/projects - List all projects for user
router.get(
  '/',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const projects = await projectService.findAllByUser(authReq.user.id);
    res.json({ success: true, data: projects });
  })
);

// GET /api/projects/tree - Get project tree structure
router.get(
  '/tree',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const tree = await projectService.getProjectTree(authReq.user.id);
    res.json({ success: true, data: tree });
  })
);

// GET /api/projects/:uuid - Get single project
router.get(
  '/:uuid',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { uuid } = req.params;
    const project = await projectService.findByUuid(uuid, authReq.user.id);
    res.json({ success: true, data: project });
  })
);

// POST /api/projects - Create project
router.post(
  '/',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const dto: CreateProjectDto = req.body;

    if (!dto.name || typeof dto.name !== 'string') {
      throw new BadRequestException('Name is required');
    }

    const project = await projectService.create(dto, authReq.user.id);
    res.status(201).json({ success: true, data: project });
  })
);

// PUT /api/projects/:uuid - Update project
router.put(
  '/:uuid',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { uuid } = req.params;
    const dto: UpdateProjectDto = req.body;

    const project = await projectService.update(uuid, dto, authReq.user.id);
    res.json({ success: true, data: project });
  })
);

// DELETE /api/projects/:uuid - Delete project
router.delete(
  '/:uuid',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { uuid } = req.params;

    await projectService.delete(uuid, authReq.user.id);
    res.json({ success: true, message: 'Project deleted' });
  })
);

// GET /api/projects/:uuid/build-logs - Get build number audit log
router.get(
  '/:uuid/build-logs',
  authMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { uuid } = req.params;

    const logs = await projectService.getBuildNumberLogs(uuid, authReq.user.id);
    res.json({ success: true, data: logs });
  })
);

// ============================================
// PUBLIC ROUTES
// ============================================

// POST /api/projects/:uuid/build/increment - Increment build number (public)
router.post(
  '/:uuid/build/increment',
  asyncHandler(async (req: Request, res: Response) => {
    const { uuid } = req.params;
    const dto: BuildNumberIncrementDto = req.body || {};

    // Collect client info
    const clientInfo = JSON.stringify({
      ip: req.ip || req.headers['x-forwarded-for'] || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
      ...(dto.clientInfo ? { custom: dto.clientInfo } : {}),
    });

    const result = await projectService.incrementBuildNumber(uuid, clientInfo);
    res.json({ success: true, data: result });
  })
);

// GET /api/projects/:uuid/build - Get current build number (public)
router.get(
  '/:uuid/build',
  asyncHandler(async (req: Request, res: Response) => {
    const { uuid } = req.params;

    const result = await projectService.getBuildNumber(uuid);
    res.json({ success: true, data: result });
  })
);

export default router;
