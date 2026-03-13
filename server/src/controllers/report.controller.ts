import { Request, Response, NextFunction } from 'express';
import * as reportService from '../services/report.service.js';

export async function getRevenue(req: Request, res: Response, next: NextFunction) {
  try {
    const startDateStr = req.query.startDate as string | undefined;
    const endDateStr = req.query.endDate as string | undefined;

    const result = await reportService.getRevenue({
      startDate: startDateStr ? new Date(startDateStr) : undefined,
      endDate: endDateStr ? new Date(endDateStr) : undefined,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getJobsSummary(req: Request, res: Response, next: NextFunction) {
  try {
    const startDateStr = req.query.startDate as string | undefined;
    const endDateStr = req.query.endDate as string | undefined;

    const result = await reportService.getJobsSummary({
      startDate: startDateStr ? new Date(startDateStr) : undefined,
      endDate: endDateStr ? new Date(endDateStr) : undefined,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getLeadSources(req: Request, res: Response, next: NextFunction) {
  try {
    const startDateStr = req.query.startDate as string | undefined;
    const endDateStr = req.query.endDate as string | undefined;

    const result = await reportService.getLeadSources({
      startDate: startDateStr ? new Date(startDateStr) : undefined,
      endDate: endDateStr ? new Date(endDateStr) : undefined,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getTechnicianPerformance(req: Request, res: Response, next: NextFunction) {
  try {
    const startDateStr = req.query.startDate as string | undefined;
    const endDateStr = req.query.endDate as string | undefined;

    const result = await reportService.getTechnicianPerformance({
      startDate: startDateStr ? new Date(startDateStr) : undefined,
      endDate: endDateStr ? new Date(endDateStr) : undefined,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getComplianceReport(req: Request, res: Response, next: NextFunction) {
  try {
    const startDateStr = req.query.startDate as string | undefined;
    const endDateStr = req.query.endDate as string | undefined;

    const result = await reportService.getComplianceReport({
      startDate: startDateStr ? new Date(startDateStr) : undefined,
      endDate: endDateStr ? new Date(endDateStr) : undefined,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}
