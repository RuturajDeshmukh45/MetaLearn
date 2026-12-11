import { Router } from 'express';
import * as EnrollmentController from '../controllers/EnrollmentController';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

// User: get my enrollments (my learning)
router.get('/my', authenticate, EnrollmentController.getMyEnrollments);

// User: delete/remove an enrollment from my learning
router.delete('/:enrollmentId', authenticate, EnrollmentController.deleteEnrollment);

// Instructor: approve a student's enrollment request (actually grants access)
router.post(
  '/courses/:courseId/students/:userId/approve',
  authenticate,
  requireRole('instructor'),
  EnrollmentController.approveEnrollmentRequest
);

// Instructor: get all students in their courses
router.get('/instructor/students', authenticate, requireRole('instructor'), EnrollmentController.getInstructorStudents);

export default router;