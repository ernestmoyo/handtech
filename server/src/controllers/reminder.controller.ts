import { Request, Response, NextFunction } from 'express';
import * as reminderService from '../services/reminder.service.js';

export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await reminderService.getAll({ userId: req.user!.userId });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await reminderService.create({ ...req.body, userId: req.user!.userId });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function dismiss(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await reminderService.dismiss(req.params.id as string, req.user!.userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await reminderService.remove(req.params.id as string, req.user!.userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getUpcoming(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await reminderService.getUpcoming(req.user!.userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
