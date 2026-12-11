import { Op, WhereOptions } from 'sequelize';
import Course, { CourseAttributes, CourseCreationAttributes } from '../models/Course';
import User from '../models/User';
import Category from '../models/Category';
import Review from '../models/Review';
import Section from '../models/Section';
import Lesson from '../models/Lesson';
import Enrollment from '../models/Enrollment';

interface CourseFilters {
  search?: string;
  categoryId?: string;
  level?: string;
  minPrice?: number;
  maxPrice?: number;
  status?: string;
  instructorId?: string;
  limit?: number;
  offset?: number;
}

class CourseRepository {
  async findById(id: string): Promise<Course | null> {
    return Course.findByPk(id, {
      include: [
        {
          model: User,
          as: 'instructor',
          attributes: ['id', 'firstName', 'lastName', 'avatar', 'bio'],
        },
        { model: Category, as: 'category' },
        {
          model: Section,
          as: 'sections',
          include: [{ model: Lesson, as: 'lessons' }],
          order: [['order', 'ASC']],
        },
        {
          model: Review,
          as: 'reviews',
          include: [{ model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'avatar'] }],
          limit: 10,
          order: [['createdAt', 'DESC']],
        },
      ],
    });
  }

  async findAll(filters: CourseFilters = {}): Promise<{ rows: Course[]; count: number }> {
    const where: WhereOptions<CourseAttributes> = { status: 'published' };

    if (filters.search) {
      (where as any)[Op.or] = [
        { title: { [Op.iLike]: `%${filters.search}%` } },
        { shortDescription: { [Op.iLike]: `%${filters.search}%` } },
      ];
    }

    if (filters.categoryId) where.categoryId = filters.categoryId;
    if (filters.level) where.level = filters.level as any;
    if (filters.status) where.status = filters.status as any;
    if (filters.instructorId) where.instructorId = filters.instructorId;

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      (where as any).price = {};
      if (filters.minPrice !== undefined) (where as any).price[Op.gte] = filters.minPrice;
      if (filters.maxPrice !== undefined) (where as any).price[Op.lte] = filters.maxPrice;
    }

    return Course.findAndCountAll({
      where,
      include: [
        { model: User, as: 'instructor', attributes: ['id', 'firstName', 'lastName', 'avatar'] },
        { model: Category, as: 'category' },
      ],
      limit: filters.limit || 12,
      offset: filters.offset || 0,
      order: [['createdAt', 'DESC']],
      distinct: true,
    });
  }

  async findByInstructor(instructorId: string): Promise<Course[]> {
    return Course.findAll({
      where: { instructorId },
      include: [
        { model: Category, as: 'category' },
        { model: Enrollment, as: 'enrollments', attributes: ['id', 'status'] },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  async create(data: CourseCreationAttributes): Promise<Course> {
    return Course.create(data);
  }

  async update(id: string, data: Partial<CourseAttributes>): Promise<[number, Course[]]> {
    return Course.update(data, { where: { id }, returning: true });
  }

  async delete(id: string): Promise<number> {
    return Course.destroy({ where: { id } });
  }

  // ==========================================
  // FIXED: Course create/update never persisted the `curriculum`
  // (sections + lectures/videos) the instructor submitted — the Course
  // model has no `curriculum` column so Sequelize silently dropped it,
  // and no Section/Lesson rows were ever created. This meant uploaded
  // videos never appeared anywhere, even after publishing or buying
  // the course. This method replaces all sections/lessons for a course
  // with the curriculum payload from the Create/Edit Course form.
  // ==========================================
  async replaceCurriculum(
    courseId: string,
    curriculum: { section: string; lectures: { title: string; duration?: string; videoUrl?: string; type?: string; isFree?: boolean; order?: number }[] }[]
  ): Promise<number> {
    // Remove old sections — lessons cascade-delete automatically (FK onDelete: CASCADE)
    await Section.destroy({ where: { courseId } });

    let totalLessons = 0;
    let sectionOrder = 0;
    for (const section of curriculum) {
      if (!section.section?.trim() && (!section.lectures || section.lectures.length === 0)) continue;

      const createdSection = await Section.create({
        courseId,
        title: section.section?.trim() || `Section ${sectionOrder + 1}`,
        order: sectionOrder,
      });
      sectionOrder++;

      let lessonOrder = 0;
      for (const lecture of section.lectures || []) {
        if (!lecture.title?.trim() && !lecture.videoUrl) continue;
        await Lesson.create({
          courseId,
          sectionId: createdSection.id,
          title: lecture.title?.trim() || `Lecture ${lessonOrder + 1}`,
          type: (lecture.type as any) || 'video',
          videoUrl: lecture.videoUrl || '',
          duration: lecture.duration || '',
          order: lessonOrder,
          isFree: !!lecture.isFree,
        });
        lessonOrder++;
        totalLessons++;
      }
    }

    await Course.update({ totalLessons }, { where: { id: courseId } });
    return totalLessons;
  }

  async updateRating(courseId: string): Promise<void> {
    const result = await Review.findOne({
      where: { courseId },
      attributes: [
        [Review.sequelize!.fn('AVG', Review.sequelize!.col('rating')), 'avgRating'],
        [Review.sequelize!.fn('COUNT', Review.sequelize!.col('id')), 'totalRatings'],
      ],
      raw: true,
    }) as any;

    if (result) {
      await Course.update(
        {
          rating: parseFloat(result.avgRating) || 0,
          totalRatings: parseInt(result.totalRatings) || 0,
        },
        { where: { id: courseId } }
      );
    }
  }

  async findFeatured(limit = 8): Promise<Course[]> {
    return Course.findAll({
      where: { status: 'published' },
      include: [
        { model: User, as: 'instructor', attributes: ['id', 'firstName', 'lastName', 'avatar'] },
        { model: Category, as: 'category' },
      ],
      order: [['totalStudents', 'DESC']],
      limit,
    });
  }
}

export default new CourseRepository();