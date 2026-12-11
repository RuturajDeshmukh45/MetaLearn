import CourseRepository from '../repositories/CourseRepository';
import CategoryRepository from '../repositories/CategoryRepository';
import EnrollmentRepository from '../repositories/EnrollmentRepository';
import { AppError } from '../utils/AppError';
import { CourseCreationAttributes, CourseStatus } from '../models/Course';

interface CourseFilters {
  search?: string;
  categoryId?: string;
  level?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

class CourseService {
  async getAllCourses(filters: CourseFilters) {
    const limit = filters.limit || 12;
    const offset = ((filters.page || 1) - 1) * limit;

    const { rows, count } = await CourseRepository.findAll({
      ...filters,
      limit,
      offset,
    });

    return {
      courses: rows,
      total: count,
      page: filters.page || 1,
      totalPages: Math.ceil(count / limit),
    };
  }

  async getCourseById(id: string) {
    const course = await CourseRepository.findById(id);
    if (!course) throw new AppError('Course not found', 404);
    return course;
  }

  async getFeaturedCourses() {
    return CourseRepository.findFeatured(8);
  }

  async createCourse(instructorId: string, data: Omit<CourseCreationAttributes, 'instructorId'> & { curriculum?: any[] }) {
    const category = await CategoryRepository.findById(data.categoryId);
    if (!category) throw new AppError('Category not found', 404);

    // FIXED: pull `curriculum` out before saving the course row — it isn't
    // a Course column, it's the sections/lessons that need their own tables.
    const { curriculum, ...courseFields } = data as any;

    const course = await CourseRepository.create({ ...courseFields, instructorId });
    await CategoryRepository.incrementCourseCount(data.categoryId);

    if (curriculum && curriculum.length > 0) {
      await CourseRepository.replaceCurriculum(course.id, curriculum);
    }

    // Re-fetch with sections/lessons included so the instructor immediately
    // sees the videos that were just saved.
    return CourseRepository.findById(course.id);
  }

  async updateCourse(courseId: string, instructorId: string, data: Partial<CourseCreationAttributes> & { curriculum?: any[] }) {
    const course = await CourseRepository.findById(courseId);
    if (!course) throw new AppError('Course not found', 404);
    if (course.instructorId !== instructorId) throw new AppError('Unauthorized', 403);

    // FIXED: same issue as createCourse — `curriculum` must be saved into
    // Section/Lesson rows, not passed straight to Course.update().
    const { curriculum, ...courseFields } = data as any;

    if (Object.keys(courseFields).length > 0) {
      await CourseRepository.update(courseId, courseFields);
    }

    if (curriculum) {
      await CourseRepository.replaceCurriculum(courseId, curriculum);
    }

    return CourseRepository.findById(courseId);
  }

  async deleteCourse(courseId: string, instructorId: string) {
    const course = await CourseRepository.findById(courseId);
    if (!course) throw new AppError('Course not found', 404);
    if (course.instructorId !== instructorId) throw new AppError('Unauthorized', 403);

    await CourseRepository.delete(courseId);
  }

  async publishCourse(courseId: string, instructorId: string) {
    return this.updateCourse(courseId, instructorId, { status: 'published' as CourseStatus });
  }

  async getInstructorCourses(instructorId: string) {
    return CourseRepository.findByInstructor(instructorId);
  }

  async getInstructorStats(instructorId: string) {
    const courses = await CourseRepository.findByInstructor(instructorId);
    const totalCourses = courses.length;
    const publishedCourses = courses.filter(c => c.status === 'published').length;
    const totalStudents = courses.reduce((sum, c) => sum + c.totalStudents, 0);
    const totalRevenue = courses.reduce((sum, c) => sum + (c.totalStudents * Number(c.price)), 0);
    const avgRating = courses.length
      ? courses.reduce((sum, c) => sum + Number(c.rating), 0) / courses.length
      : 0;

    return {
      totalCourses,
      publishedCourses,
      totalStudents,
      totalRevenue: totalRevenue.toFixed(2),
      avgRating: avgRating.toFixed(1),
    };
  }
}

export default new CourseService();