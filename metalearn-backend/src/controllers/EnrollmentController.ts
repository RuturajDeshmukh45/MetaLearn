import { Request, Response, NextFunction } from 'express';
import EnrollmentService from '../services/EnrollmentService';
import { AuthRequest } from '../middleware/auth';

export const enroll = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const enrollment = await EnrollmentService.enrollInCourse(req.user!.id, req.params.courseId);
    res.status(201).json({ success: true, data: enrollment });
  } catch (err) {
    next(err);
  }
};

export const getMyEnrollments = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const enrollments = await EnrollmentService.getUserEnrollments(req.user!.id);
    res.json({ success: true, data: enrollments });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/enrollments/:enrollmentId — student removes a course from My Learning
export const deleteEnrollment = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await EnrollmentService.deleteEnrollment(req.user!.id, req.params.enrollmentId);
    res.json({ success: true, message: 'Enrollment removed' });
  } catch (err) {
    next(err);
  }
};

// POST /api/courses/:courseId/students/:userId/enroll — instructor approves a
// student's enrollment request and actually grants them access
export const approveEnrollmentRequest = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { courseId, userId } = req.params;
    const enrollment = await EnrollmentService.approveEnrollmentRequest(req.user!.id, courseId, userId);
    res.json({ success: true, data: enrollment, message: 'Student enrolled' });
  } catch (err) {
    next(err);
  }
};

export const updateProgress = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { courseId } = req.params;
    const { lessonId } = req.body;
    const enrollment = await EnrollmentService.updateProgress(req.user!.id, courseId, lessonId);
    res.json({ success: true, data: enrollment });
  } catch (err) {
    next(err);
  }
};

export const getInstructorStudents = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const students = await EnrollmentService.getInstructorStudents(req.user!.id);
    res.json({ success: true, data: students });
  } catch (err) {
    next(err);
  }
};