import { Request, Response, NextFunction } from 'express';
import { JobStatus, ServiceType } from '@prisma/client';
import * as jobService from '../services/job.service.js';

export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const status = req.query.status as JobStatus | undefined;
    const serviceType = req.query.serviceType as ServiceType | undefined;

    const result = await jobService.getAll({ page, limit, status, serviceType });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await jobService.getById(req.params.id as string);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await jobService.create(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await jobService.update(req.params.id as string, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await jobService.updateStatus(req.params.id as string, req.body.status as JobStatus);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateCompliance(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await jobService.updateCompliance(req.params.id as string, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function assignTechnician(req: Request, res: Response, next: NextFunction) {
  try {
    const { technicianId } = req.body;
    const result = await jobService.assignTechnician(req.params.id as string, technicianId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
