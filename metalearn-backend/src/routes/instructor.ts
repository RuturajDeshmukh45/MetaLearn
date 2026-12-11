import { Router } from 'express';
import * as CourseController from '../controllers/CourseController';
import * as EnrollmentController from '../controllers/EnrollmentController';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

// All instructor routes require authentication + instructor role
router.use(authenticate, requireRole('instructor'));

router.get('/courses', CourseController.getInstructorCourses);
router.get('/stats', CourseController.getInstructorStats);
router.get('/students', EnrollmentController.getInstructorStudents);

export default router;
