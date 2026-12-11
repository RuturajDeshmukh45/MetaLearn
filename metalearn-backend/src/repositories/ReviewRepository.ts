import Review, { ReviewAttributes, ReviewCreationAttributes } from '../models/Review';
import User from '../models/User';

class ReviewRepository {
  async findByUserAndCourse(userId: string, courseId: string): Promise<Review | null> {
    return Review.findOne({ where: { userId, courseId } });
  }

  async findByCourse(courseId: string): Promise<Review[]> {
    return Review.findAll({
      where: { courseId },
      include: [{ model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'avatar'] }],
      order: [['createdAt', 'DESC']],
    });
  }

  async create(data: ReviewCreationAttributes): Promise<Review> {
    return Review.create(data);
  }

  async update(id: string, data: Partial<ReviewAttributes>): Promise<[number, Review[]]> {
    return Review.update(data, { where: { id }, returning: true });
  }

  async delete(id: string): Promise<number> {
    return Review.destroy({ where: { id } });
  }
}

export default new ReviewRepository();
