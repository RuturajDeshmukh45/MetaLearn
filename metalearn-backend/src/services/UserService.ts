import bcrypt from 'bcryptjs';
import UserRepository from '../repositories/UserRepository';
import { AppError } from '../utils/AppError';

class UserService {
  async getProfile(userId: string) {
    const user = await UserRepository.findById(userId);
    if (!user) throw new AppError('User not found', 404);
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
      createdAt: user.createdAt,
    };
  }

  async updateProfile(userId: string, data: { firstName?: string; lastName?: string; bio?: string; avatar?: string }) {
    const [, [updated]] = await UserRepository.update(userId, data);
    return {
      id: updated.id,
      email: updated.email,
      firstName: updated.firstName,
      lastName: updated.lastName,
      role: updated.role,
      avatar: updated.avatar,
      bio: updated.bio,
    };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await UserRepository.findById(userId);
    if (!user) throw new AppError('User not found', 404);

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) throw new AppError('Current password is incorrect', 400);

    const hashed = await bcrypt.hash(newPassword, 12);
    await UserRepository.update(userId, { password: hashed });
  }

  async getAllInstructors(page = 1, limit = 12) {
    const offset = (page - 1) * limit;
    const { rows, count } = await UserRepository.findAllInstructors({ limit, offset });
    return {
      instructors: rows,
      total: count,
      page,
      totalPages: Math.ceil(count / limit),
    };
  }
}

export default new UserService();
