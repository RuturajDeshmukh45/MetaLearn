import Category, { CategoryAttributes, CategoryCreationAttributes } from '../models/Category';

class CategoryRepository {
  async findAll(): Promise<Category[]> {
    return Category.findAll({ order: [['name', 'ASC']] });
  }

  async findById(id: string): Promise<Category | null> {
    return Category.findByPk(id);
  }

  async create(data: CategoryCreationAttributes): Promise<Category> {
    return Category.create(data);
  }

  async update(id: string, data: Partial<CategoryAttributes>): Promise<[number, Category[]]> {
    return Category.update(data, { where: { id }, returning: true });
  }

  async incrementCourseCount(id: string): Promise<void> {
    await Category.increment('courseCount', { where: { id } });
  }
}

export default new CategoryRepository();
