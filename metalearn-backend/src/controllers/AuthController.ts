import { Request, Response, NextFunction } from 'express';
import AuthService from '../services/AuthService';
import { AuthRequest } from '../middleware/auth';
import {
  getGoogleAuthUrl, getGithubAuthUrl, getGoogleProfile, getGithubProfile,
  isGoogleConfigured, isGithubConfigured,
} from '../utils/oauth';

function getFrontendOrigin(req: Request): string {
  const configured = process.env.FRONTEND_URL?.split(',')[0]?.trim().replace(/\/+$/, '');
  if (configured) return configured;
  const host = req.get('host');
  if (process.env.VERCEL && host) {
    const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
    return `${proto}://${host}`;
  }
  return 'http://localhost:5173';
}

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await AuthService.register(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};
``
export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await AuthService.login(req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400).json({ success: false, message: 'Refresh token required' });
      return;
    }
    const result = await AuthService.refreshTokens(refreshToken);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const logout = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await AuthService.logout(req.user!.id);
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await AuthService.getMe(req.user!.id);
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// ==========================================
// FIXED: real Google/GitHub sign-in. Each provider has a "redirect" step
// (send the browser to the provider's consent screen) and a "callback"
// step (the provider sends the browser back here with a one-time code,
// which we exchange for the user's profile, then issue our own JWTs and
// send the browser on to the frontend with them in the URL).
// ==========================================
export const googleRedirect = (req: Request, res: Response): void => {
  if (!isGoogleConfigured()) {
    res.redirect(`${getFrontendOrigin(req)}/login?oauthError=${encodeURIComponent('Google sign-in is not configured on the server yet.')}`);
    return;
  }
  res.redirect(getGoogleAuthUrl());
};

export const googleCallback = async (req: Request, res: Response): Promise<void> => {
  const frontendOrigin = getFrontendOrigin(req);
  try {
    const code = req.query.code as string;
    if (!code) throw new Error('Missing authorization code from Google');
    const profile = await getGoogleProfile(code);
    const { accessToken, refreshToken } = await AuthService.loginWithOAuthProfile(profile);
    res.redirect(`${frontendOrigin}/auth/callback?accessToken=${accessToken}&refreshToken=${refreshToken}`);
  } catch (err: any) {
    res.redirect(`${frontendOrigin}/login?oauthError=${encodeURIComponent(err.message || 'Google sign-in failed')}`);
  }
};

export const githubRedirect = (req: Request, res: Response): void => {
  if (!isGithubConfigured()) {
    res.redirect(`${getFrontendOrigin(req)}/login?oauthError=${encodeURIComponent('GitHub sign-in is not configured on the server yet.')}`);
    return;
  }
  res.redirect(getGithubAuthUrl());
};

export const githubCallback = async (req: Request, res: Response): Promise<void> => {
  const frontendOrigin = getFrontendOrigin(req);
  try {
    const code = req.query.code as string;
    if (!code) throw new Error('Missing authorization code from GitHub');
    const profile = await getGithubProfile(code);
    const { accessToken, refreshToken } = await AuthService.loginWithOAuthProfile(profile);
    res.redirect(`${frontendOrigin}/auth/callback?accessToken=${accessToken}&refreshToken=${refreshToken}`);
  } catch (err: any) {
    res.redirect(`${frontendOrigin}/login?oauthError=${encodeURIComponent(err.message || 'GitHub sign-in failed')}`);
  }
};