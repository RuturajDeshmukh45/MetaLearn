import { Op } from 'sequelize';
import User, { UserAttributes, UserCreationAttributes } from '../models/User';

class UserRepository {
  async findById(id: string): Promise<User | null> {
    return User.findByPk(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    return User.findOne({ where: { email } });
  }

  async findByRefreshToken(token: string): Promise<User | null> {
    return User.findOne({ where: { refreshToken: token } });
  }

  async create(data: UserCreationAttributes): Promise<User> {
    return User.create(data);
  }

  async update(id: string, data: Partial<UserAttributes>): Promise<[number, User[]]> {
    return User.update(data, { where: { id }, returning: true });
  }

  async findAllInstructors(options: { limit?: number; offset?: number } = {}): Promise<{ rows: User[]; count: number }> {
    return User.findAndCountAll({
      where: { role: 'instructor', isActive: true },
      attributes: { exclude: ['password', 'refreshToken'] },
      limit: options.limit || 20,
      offset: options.offset || 0,
      order: [['createdAt', 'DESC']],
    });
  }

  async saveRefreshToken(id: string, token: string | null): Promise<void> {
    await User.update({ refreshToken: token }, { where: { id } });
  }
}

export default new UserRepository();
