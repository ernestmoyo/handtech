import { Request, Response, NextFunction } from 'express';
import * as calendarService from '../services/calendar.service.js';

export async function getEntries(req: Request, res: Response, next: NextFunction) {
  try {
    const startDateStr = req.query.startDate as string | undefined;
    const endDateStr = req.query.endDate as string | undefined;
    const technicianId = req.query.technicianId as string | undefined;

    const result = await calendarService.getEntries({
      startDate: startDateStr ? new Date(startDateStr) : undefined,
      endDate: endDateStr ? new Date(endDateStr) : undefined,
      technicianId,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function createEntry(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await calendarService.createEntry(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateEntry(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await calendarService.updateEntry(req.params.id as string, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function deleteEntry(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await calendarService.deleteEntry(req.params.id as string);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getAvailability(req: Request, res: Response, next: NextFunction) {
  try {
    const date = req.query.date as string;
    const technicianId = req.query.technicianId as string;

    const result = await calendarService.getAvailability(technicianId, new Date(date));
    res.json(result);
  } catch (err) {
    next(err);
  }
}
