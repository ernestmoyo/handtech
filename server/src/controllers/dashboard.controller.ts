import { Request, Response, NextFunction } from 'express';
import * as dashboardService from '../services/dashboard.service.js';

export async function getStats(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await dashboardService.getStats();
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getJobsByService(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await dashboardService.getJobsByService();
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getMonthlyRevenue(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await dashboardService.getMonthlyRevenue();
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getLeadConversion(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await dashboardService.getLeadConversion();
    res.json(result);
  } catch (err) {
    next(err);
  }
}
