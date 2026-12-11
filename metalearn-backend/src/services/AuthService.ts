import bcrypt from 'bcryptjs';
import UserRepository from '../repositories/UserRepository';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { AppError } from '../utils/AppError';
import { UserRole } from '../models/User';

interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: UserRole;
}

interface LoginInput {
  email: string;
  password: string;
}

class AuthService {
  async register(input: RegisterInput) {
    const existing = await UserRepository.findByEmail(input.email);
    if (existing) {
      throw new AppError('Email already registered', 409);
    }

    const hashedPassword = await bcrypt.hash(input.password, 12);

    const user = await UserRepository.create({
      email: input.email,
      password: hashedPassword,
      firstName: input.firstName,
      lastName: input.lastName,
      role: input.role || 'user',
    });

    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    await UserRepository.saveRefreshToken(user.id, refreshToken);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatar: user.avatar,
      },
      accessToken,
      refreshToken,
    };
  }

  async login(input: LoginInput) {
    const user = await UserRepository.findByEmail(input.email);
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    if (!user.isActive) {
      throw new AppError('Account is deactivated', 403);
    }

    const isMatch = await bcrypt.compare(input.password, user.password);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    await UserRepository.saveRefreshToken(user.id, refreshToken);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatar: user.avatar,
      },
      accessToken,
      refreshToken,
    };
  }

  async refreshTokens(token: string) {
    let payload;
    try {
      payload = verifyRefreshToken(token);
    } catch {
      throw new AppError('Invalid refresh token', 401);
    }

    const user = await UserRepository.findByRefreshToken(token);
    if (!user) {
      throw new AppError('Refresh token not found or already used', 401);
    }

    const newPayload = { id: user.id, email: user.email, role: user.role };
    const newAccessToken = generateAccessToken(newPayload);
    const newRefreshToken = generateRefreshToken(newPayload);

    await UserRepository.saveRefreshToken(user.id, newRefreshToken);

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  async logout(userId: string) {
    await UserRepository.saveRefreshToken(userId, null);
  }

  // ==========================================
  // FIXED: backing method for the new Google/GitHub sign-in routes.
  // Finds an existing account by email (so someone who already registered
  // with email/password can also sign in with Google/GitHub using the same
  // email), or creates a brand-new account for a first-time OAuth user.
  // OAuth users get a random unusable password hash since they'll only
  // ever authenticate via the provider, never with a password form.
  // ==========================================
  async loginWithOAuthProfile(profile: { email: string; firstName: string; lastName: string; avatar?: string }) {
    let user = await UserRepository.findByEmail(profile.email);

    if (!user) {
      const randomPassword = await bcrypt.hash(`${Date.now()}-${Math.random()}`, 12);
      user = await UserRepository.create({
        email: profile.email,
        password: randomPassword,
        firstName: profile.firstName,
        lastName: profile.lastName,
        avatar: profile.avatar,
        role: 'user',
      });
    }

    if (!user.isActive) {
      throw new AppError('Account is deactivated', 403);
    }

    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    await UserRepository.saveRefreshToken(user.id, refreshToken);

    return { accessToken, refreshToken };
  }

  async getMe(userId: string) {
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
    };
  }
}

export default new AuthService();