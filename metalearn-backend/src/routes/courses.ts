import { Router } from 'express';
import { body } from 'express-validator';
import * as CourseController from '../controllers/CourseController';
import * as EnrollmentController from '../controllers/EnrollmentController';
import * as ReviewController from '../controllers/ReviewController';
import { authenticate, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// Public routes
router.get('/', CourseController.getCourses);
router.get('/featured', CourseController.getFeaturedCourses);
router.get('/:id', CourseController.getCourseById);
router.get('/:courseId/reviews', ReviewController.getCourseReviews);

// Auth required - user role
router.post('/:courseId/enroll', authenticate, requireRole('user', 'instructor'), EnrollmentController.enroll);

router.post(
  '/:courseId/reviews',
  authenticate,
  requireRole('user', 'instructor'),
  [
    body('rating').isInt({ min: 1, max: 5 }),
    body('comment').optional().trim(),
  ],
  validate,
  ReviewController.createReview
);

router.patch('/:courseId/progress', authenticate, EnrollmentController.updateProgress);

// Instructor-only routes
router.post(
  '/',
  authenticate,
  requireRole('instructor'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('shortDescription').trim().notEmpty(),
    body('categoryId').isUUID(),
    body('price').isFloat({ min: 0 }),
    body('thumbnail').notEmpty(),
    body('level').isIn(['Beginner', 'Intermediate', 'Advanced', 'All Levels']),
    body('duration').trim().notEmpty(),
  ],
  validate,
  CourseController.createCourse
);

router.put('/:id', authenticate, requireRole('instructor'), CourseController.updateCourse);
router.delete('/:id', authenticate, requireRole('instructor'), CourseController.deleteCourse);
router.patch('/:id/publish', authenticate, requireRole('instructor'), CourseController.publishCourse);

export default router;
