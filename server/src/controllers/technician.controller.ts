import { Request, Response, NextFunction } from 'express';
import { ServiceType } from '@prisma/client';
import * as technicianService from '../services/technician.service.js';

export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const specialization = req.query.specialization as ServiceType | undefined;
    const isAvailableStr = req.query.isAvailable as string | undefined;
    const isAvailable = isAvailableStr !== undefined ? isAvailableStr === 'true' : undefined;

    const result = await technicianService.getAll({ specialization, isAvailable });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await technicianService.getById(req.params.id as string);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await technicianService.create(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await technicianService.update(req.params.id as string, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getJobs(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await technicianService.getJobs(req.params.id as string);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getSchedule(req: Request, res: Response, next: NextFunction) {
  try {
    const startDateStr = req.query.startDate as string | undefined;
    const endDateStr = req.query.endDate as string | undefined;

    const result = await technicianService.getSchedule(
      req.params.id as string,
      startDateStr ? new Date(startDateStr) : undefined,
      endDateStr ? new Date(endDateStr) : undefined,
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}
