// ==========================================
// FIXED: The "Sign in with Google" / "Sign in with GitHub" buttons existed
// in the UI but had nothing real behind them — there were no backend
// routes for them at all, and the frontend redirected to a relative
// `/api/auth/google` path, which hits the Vite dev server (port 5173,
// which has no such route) instead of the API (port 5000). Clicking the
// buttons therefore did nothing but land on a 404 page.
//
// This implements the real OAuth2 "authorization code" flow for both
// providers using plain `fetch` calls (no extra npm packages needed).
//
// IMPORTANT: for this to actually work you must create OAuth apps and put
// real credentials in metalearn-backend/.env — see the comments in that
// file. No amount of code can substitute for a real registered OAuth
// client id/secret; that part has to come from you.
// ==========================================

export interface OAuthProfile {
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
}

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
const GOOGLE_CALLBACK_URL = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback';

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID || '';
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET || '';
const GITHUB_CALLBACK_URL = process.env.GITHUB_CALLBACK_URL || 'http://localhost:5000/api/auth/github/callback';

export const isGoogleConfigured = () => Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);
export const isGithubConfigured = () => Boolean(GITHUB_CLIENT_ID && GITHUB_CLIENT_SECRET);

export function getGoogleAuthUrl(): string {
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: GOOGLE_CALLBACK_URL,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'online',
    prompt: 'select_account',
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export function getGithubAuthUrl(): string {
  const params = new URLSearchParams({
    client_id: GITHUB_CLIENT_ID,
    redirect_uri: GITHUB_CALLBACK_URL,
    scope: 'read:user user:email',
    allow_signup: 'true',
  });
  return `https://github.com/login/oauth/authorize?${params.toString()}`;
}

export async function getGoogleProfile(code: string): Promise<OAuthProfile> {
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      code,
      redirect_uri: GOOGLE_CALLBACK_URL,
      grant_type: 'authorization_code',
    }),
  });
  const tokenData: any = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(tokenData.error_description || tokenData.error || 'Failed to exchange Google authorization code');
  }

  const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const profile: any = await profileRes.json();
  if (!profileRes.ok || !profile.email) {
    throw new Error('Failed to fetch Google profile');
  }

  return {
    email: profile.email,
    firstName: profile.given_name || profile.name?.split(' ')[0] || 'Google',
    lastName: profile.family_name || profile.name?.split(' ').slice(1).join(' ') || 'User',
    avatar: profile.picture,
  };
}

export async function getGithubProfile(code: string): Promise<OAuthProfile> {
  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({
      client_id: GITHUB_CLIENT_ID,
      client_secret: GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: GITHUB_CALLBACK_URL,
    }),
  });
  const tokenData: any = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(tokenData.error_description || tokenData.error || 'Failed to exchange GitHub authorization code');
  }

  const headers = {
    Authorization: `Bearer ${tokenData.access_token}`,
    'User-Agent': 'MetaLearn-App',
    Accept: 'application/vnd.github+json',
  };

  const profileRes = await fetch('https://api.github.com/user', { headers });
  const profile: any = await profileRes.json();
  if (!profileRes.ok) throw new Error('Failed to fetch GitHub profile');

  // GitHub only returns a public email if the user has one set; otherwise
  // we need to look it up via the emails endpoint (requires user:email scope).
  let email = profile.email;
  if (!email) {
    const emailsRes = await fetch('https://api.github.com/user/emails', { headers });
    const emails: any = await emailsRes.json();
    const primary = Array.isArray(emails) ? emails.find((e: any) => e.primary && e.verified) || emails[0] : null;
    email = primary?.email;
  }
  if (!email) throw new Error('Your GitHub account has no accessible email address. Please add one on GitHub and try again.');

  const [firstName, ...rest] = (profile.name || profile.login || 'GitHub User').split(' ');
  return {
    email,
    firstName: firstName || 'GitHub',
    lastName: rest.join(' ') || 'User',
    avatar: profile.avatar_url,
  };
}