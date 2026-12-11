import { Request, Response, NextFunction } from 'express';
import ReviewService from '../services/ReviewService';
import { AuthRequest } from '../middleware/auth';

export const createReview = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { rating, comment } = req.body;
    const review = await ReviewService.createReview(req.user!.id, req.params.courseId, rating, comment);
    res.status(201).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
};

export const getCourseReviews = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const reviews = await ReviewService.getCourseReviews(req.params.courseId);
    res.json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
};
