import { Request, Response, NextFunction } from 'express';
import { QuoteStatus, ServiceType } from '@prisma/client';
import * as quoteService from '../services/quote.service.js';

export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const status = req.query.status as QuoteStatus | undefined;
    const serviceType = req.query.serviceType as ServiceType | undefined;

    const result = await quoteService.getAll({ page, limit, status, serviceType });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await quoteService.getById(req.params.id as string);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await quoteService.create(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await quoteService.update(req.params.id as string, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    // Quote service doesn't have a remove function; return 404
    res.status(404).json({ message: 'Delete not supported for quotes' });
  } catch (err) {
    next(err);
  }
}

export async function updateStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await quoteService.updateStatus(req.params.id as string, req.body.status as QuoteStatus);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function convertToJob(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await quoteService.convertToJob(req.params.id as string, req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function duplicate(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await quoteService.duplicate(req.params.id as string);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}
