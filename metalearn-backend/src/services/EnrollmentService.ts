import EnrollmentRepository from '../repositories/EnrollmentRepository';
import CourseRepository from '../repositories/CourseRepository';
import { AppError } from '../utils/AppError';
import Course from '../models/Course';

class EnrollmentService {
  async enrollInCourse(userId: string, courseId: string) {
    const course = await CourseRepository.findById(courseId);
    if (!course) throw new AppError('Course not found', 404);
    if (course.status !== 'published') throw new AppError('Course is not available', 400);

    const existing = await EnrollmentRepository.findByUserAndCourse(userId, courseId);
    if (existing) throw new AppError('Already enrolled in this course', 409);

    const enrollment = await EnrollmentRepository.create({
      userId,
      courseId,
      enrolledAt: new Date(),
    });

    // Increment totalStudents on course
    await CourseRepository.update(courseId, {
      totalStudents: course.totalStudents + 1,
    });

    return enrollment;
  }

  async getUserEnrollments(userId: string) {
    return EnrollmentRepository.findAllByUser(userId);
  }

  // ==========================================
  // FIXED: New method so an instructor can grant a *specific* student
  // access after approving their enrollment request. Previously the
  // "Approve" button on the instructor side called the regular
  // enrollInCourse() endpoint using the INSTRUCTOR's own auth token,
  // which enrolled the instructor instead of the requesting student,
  // so the student never actually got access to the videos.
  // ==========================================
  async approveEnrollmentRequest(instructorId: string, courseId: string, studentUserId: string) {
    const course = await CourseRepository.findById(courseId);
    if (!course) throw new AppError('Course not found', 404);
    if (course.instructorId !== instructorId) {
      throw new AppError('Unauthorized: this course does not belong to you', 403);
    }

    const existing = await EnrollmentRepository.findByUserAndCourse(studentUserId, courseId);
    if (existing) return existing; // already enrolled, nothing to do

    const enrollment = await EnrollmentRepository.create({
      userId: studentUserId,
      courseId,
      enrolledAt: new Date(),
    });

    await CourseRepository.update(courseId, {
      totalStudents: course.totalStudents + 1,
    });

    return enrollment;
  }

  // ==========================================
  // FIXED: Added missing deleteEnrollment method
  // ==========================================
  async deleteEnrollment(userId: string, enrollmentId: string) {
    // 1. Find the enrollment and make sure it belongs to the requesting user
    const enrollment = await EnrollmentRepository.findById(enrollmentId);
    if (!enrollment || enrollment.userId !== userId) {
      throw new AppError('Enrollment not found or unauthorized', 404);
    }

    // 2. Fetch the corresponding course to update student count
    const course = await CourseRepository.findById(enrollment.courseId);

    // 3. Delete the enrollment record from the repository
    await EnrollmentRepository.delete(enrollmentId);

    // 4. Decrement totalStudents on the course (ensure it doesn't drop below 0)
    if (course) {
      await CourseRepository.update(course.id, {
        totalStudents: Math.max(0, course.totalStudents - 1),
      });
    }

    return true;
  }

  async updateProgress(userId: string, courseId: string, lessonId: string) {
    const enrollment = await EnrollmentRepository.findByUserAndCourse(userId, courseId);
    if (!enrollment) throw new AppError('Not enrolled in this course', 404);

    const completedLessons = enrollment.completedLessons || [];
    if (!completedLessons.includes(lessonId)) {
      completedLessons.push(lessonId);
    }

    const course = await CourseRepository.findById(courseId);
    const totalLessons = course?.totalLessons || 1;
    const progress = Math.round((completedLessons.length / totalLessons) * 100);

    const [, [updated]] = await EnrollmentRepository.update(enrollment.id, {
      completedLessons,
      progress,
      lastAccessedAt: new Date(),
      status: progress === 100 ? 'completed' : 'active',
      ...(progress === 100 && { completedAt: new Date() }),
    });

    return updated;
  }

  // ==========================================
  // FIXED: this returned each student's enrollments under the key
  // `enrolledCourses`, but the InstructorStudents page (and its "avg
  // progress" / "completed" stats) reads `student.enrollments`. Because of
  // that name mismatch, enrollCount/avgProgress/completedCount were always
  // computed against `undefined`, so every student card showed 0 courses
  // and 0% progress no matter how much a student had actually completed.
  // Renamed to `enrollments` to match what the frontend expects. Also
  // stopped spreading the raw Sequelize `dataValues` (which included the
  // hashed password) directly into the API response.
  // ==========================================
  async getInstructorStudents(instructorId: string) {
    const enrollments = await EnrollmentRepository.getInstructorStudents(instructorId);

    // De-duplicate students across courses
    const studentMap = new Map();
    for (const enrollment of enrollments) {
      const user = (enrollment as any).user;
      if (!user) continue;

      if (!studentMap.has(user.id)) {
        const { password, ...safeUser } = user.dataValues;
        studentMap.set(user.id, {
          ...safeUser,
          enrollments: [],
        });
      }
      studentMap.get(user.id).enrollments.push({
        course: (enrollment as any).course,
        progress: enrollment.progress,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt,
      });
    }

    return Array.from(studentMap.values());
  }
}

export default new EnrollmentService();