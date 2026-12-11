import Enrollment, { EnrollmentAttributes, EnrollmentCreationAttributes } from '../models/Enrollment';
import Course from '../models/Course';
import User from '../models/User';
import Category from '../models/Category';

class EnrollmentRepository {
  // ==========================================
  // FIXED: findById and delete were declared as `any` properties and were
  // never implemented, so calling them was always undefined -> the DELETE
  // request silently failed/threw on the backend, the enrollment was never
  // removed from the database, and the course reappeared in "My Learning"
  // whenever the page was re-fetched.
  // ==========================================
  async findById(id: string): Promise<Enrollment | null> {
    return Enrollment.findByPk(id);
  }

  async delete(id: string): Promise<number> {
    return Enrollment.destroy({ where: { id } });
  }

  async findByUserAndCourse(userId: string, courseId: string): Promise<Enrollment | null> {
    return Enrollment.findOne({ where: { userId, courseId } });
  }

  // ==========================================
  // FIXED: this only returned enrollments with status: 'active', so the
  // moment a course reached 100% progress and flipped to 'completed'
  // (see EnrollmentService.updateProgress), it disappeared from My
  // Learning entirely. That's why "Courses Completed", "Total Learning
  // Hours", "Avg. Progress", and the achievement badges always looked
  // stuck at 0/default — the completed course wasn't in the list being
  // used to compute any of those numbers anymore. Now it returns all of
  // a user's enrollments regardless of status, so completed courses stay
  // visible and get counted correctly.
  // ==========================================
  async findAllByUser(userId: string): Promise<Enrollment[]> {
    return Enrollment.findAll({
      where: { userId },
      include: [
        {
          model: Course,
          as: 'course',
          include: [
            { model: User, as: 'instructor', attributes: ['id', 'firstName', 'lastName', 'avatar'] },
            { model: Category, as: 'category' },
          ],
        },
      ],
      order: [['lastAccessedAt', 'DESC']],
    });
  }

  async findAllByCourse(courseId: string): Promise<Enrollment[]> {
    return Enrollment.findAll({
      where: { courseId },
      include: [
        { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'avatar', 'email'] },
      ],
      order: [['enrolledAt', 'DESC']],
    });
  }

  async create(data: EnrollmentCreationAttributes): Promise<Enrollment> {
    return Enrollment.create(data);
  }

  async update(id: string, data: Partial<EnrollmentAttributes>): Promise<[number, Enrollment[]]> {
    return Enrollment.update(data, { where: { id }, returning: true });
  }

  async countByCourse(courseId: string): Promise<number> {
    return Enrollment.count({ where: { courseId, status: 'active' } });
  }

  async getInstructorStudents(instructorId: string): Promise<Enrollment[]> {
    return Enrollment.findAll({
      include: [
        {
          model: Course,
          as: 'course',
          where: { instructorId },
          attributes: ['id', 'title', 'thumbnail'],
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'avatar', 'email', 'createdAt'],
        },
      ],
      order: [['enrolledAt', 'DESC']],
    });
  }
}

export default new EnrollmentRepository();