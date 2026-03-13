import { Request, Response, NextFunction } from 'express';
import { ClientType, ServiceType } from '@prisma/client';
import * as clientService from '../services/client.service.js';

export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const search = req.query.search as string | undefined;
    const clientType = req.query.clientType as ClientType | undefined;
    const serviceType = req.query.serviceType as ServiceType | undefined;

    const result = await clientService.getAll({ page, limit, search, clientType, serviceType });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await clientService.getById(req.params.id as string);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await clientService.create(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await clientService.update(req.params.id as string, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await clientService.remove(req.params.id as string);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function addCommunication(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await clientService.addCommunication(req.params.id as string, req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getCommunications(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await clientService.getCommunications(req.params.id as string);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
