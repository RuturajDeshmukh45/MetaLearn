import { Request, Response, NextFunction } from 'express';
import CourseService from '../services/CourseService';
import { AuthRequest } from '../middleware/auth';

export const getCourses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { search, categoryId, level, minPrice, maxPrice, page, limit } = req.query;
    const result = await CourseService.getAllCourses({
      search: search as string,
      categoryId: categoryId as string,
      level: level as string,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 12,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getCourseById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const course = await CourseService.getCourseById(req.params.id);
    res.json({ success: true, data: course });
  } catch (err) {
    next(err);
  }
};

export const getFeaturedCourses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const courses = await CourseService.getFeaturedCourses();
    res.json({ success: true, data: courses });
  } catch (err) {
    next(err);
  }
};

export const createCourse = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const course = await CourseService.createCourse(req.user!.id, req.body);
    res.status(201).json({ success: true, data: course });
  } catch (err) {
    next(err);
  }
};

export const updateCourse = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const course = await CourseService.updateCourse(req.params.id, req.user!.id, req.body);
    res.json({ success: true, data: course });
  } catch (err) {
    next(err);
  }
};

export const deleteCourse = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await CourseService.deleteCourse(req.params.id, req.user!.id);
    res.json({ success: true, message: 'Course deleted' });
  } catch (err) {
    next(err);
  }
};

export const publishCourse = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const course = await CourseService.publishCourse(req.params.id, req.user!.id);
    res.json({ success: true, data: course });
  } catch (err) {
    next(err);
  }
};

export const getInstructorCourses = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const courses = await CourseService.getInstructorCourses(req.user!.id);
    res.json({ success: true, data: courses });
  } catch (err) {
    next(err);
  }
};

export const getInstructorStats = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stats = await CourseService.getInstructorStats(req.user!.id);
    res.json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
};
