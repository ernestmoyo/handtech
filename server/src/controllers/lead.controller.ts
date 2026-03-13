import { Request, Response, NextFunction } from 'express';
import { LeadStatus, ServiceType } from '@prisma/client';
import * as leadService from '../services/lead.service.js';

export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const status = req.query.status as LeadStatus | undefined;
    const serviceType = req.query.serviceType as ServiceType | undefined;

    const result = await leadService.getAll({ page, limit, status, serviceType });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await leadService.getById(req.params.id as string);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await leadService.create(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await leadService.update(req.params.id as string, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { status, lostReason } = req.body;
    const result = await leadService.updateStatus(req.params.id as string, status as LeadStatus, lostReason);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    // Lead service doesn't have a remove function; return 404
    res.status(404).json({ message: 'Delete not supported for leads' });
  } catch (err) {
    next(err);
  }
}

export async function assignTechnician(req: Request, res: Response, next: NextFunction) {
  try {
    const { technicianId } = req.body;
    const result = await leadService.assignTechnician(req.params.id as string, technicianId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getPipeline(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await leadService.getPipeline();
    res.json(result);
  } catch (err) {
    next(err);
  }
}
