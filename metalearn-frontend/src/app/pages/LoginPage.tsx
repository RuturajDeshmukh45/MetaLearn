import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
import { motion } from 'motion/react';
import {
  Eye,
  EyeOff,
  GraduationCap,
  Mail,
  Lock,
  ArrowRight,
  Radio,
  BarChart3,
  Award,
  Users,
  Bookmark,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getOAuthUrl } from '../lib/api';
import { toast } from 'sonner';

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<'google' | 'github' | null>(null);
  const [remember, setRemember] = useState(true);
  const [form, setForm] = useState({ email: '', password: '' });
  const { login, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from;

  useEffect(() => {
    if (!authLoading && user) {
      if (user.role === 'instructor') {
        navigate('/instructor/dashboard', { replace: true });
      } else {
        navigate(from || '/', { replace: true });
      }
    }
  }, [user, authLoading, navigate, from]);

  // ==========================================
  // FIXED: surface the ?oauthError= message the backend sends back to
  // /login when Google/GitHub sign-in isn't configured yet or fails,
  // instead of the button silently doing nothing.
  // ==========================================
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const oauthError = params.get('oauthError');
    if (oauthError) toast.error(oauthError);
  }, [location.search]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
    } catch (err: any) {
      toast.error(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  // Full-page redirect to the backend's OAuth entry point — this can't be
  // an in-page async call, the browser has to actually navigate to
  // Google/GitHub's consent screen and back.
  const handleGoogleLogin = () => {
    setOauthLoading('google');
    window.location.href = getOAuthUrl('google');
  };

  const handleGithubLogin = () => {
    setOauthLoading('github');
    window.location.href = getOAuthUrl('github');
  };

  if (authLoading) return null;

  return (
    <div className="min-h-screen w-full flex bg-white">
      {/* LEFT — dark brand panel */}
      <div className="relative hidden lg:flex lg:w-1/2 flex-col justify-between overflow-hidden bg-[#150a30] px-14 py-10 text-white">
        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="rounded-xl bg-white/10 p-2">
            <GraduationCap size={45} />
          </div>
          <span className="text-3xl font-bold">MetaLearn</span>
        </Link>

        <div className="relative z-10 flex flex-1 items-center gap-8">
          <div className="max-w-md">
            <h1 className="text-6xl font-extrabold leading-[1.1]">
              Learn Today,
              <br />
              <span className="bg-gradient-to-r from-fuchsia-500 to-orange-400 bg-clip-text text-transparent">
                Lead Tomorrow.
              </span>
            </h1>
            <p className="mt-4 max-w-xs text-sm text-indigo-100/70">
              Join thousands of learners and experts on the path to success.
            </p>

            <ul className="mt-8 space-y-5">
              {[
                { icon: GraduationCap, label: 'Expert Guidance', sub: 'Learn from industry experts' },
                { icon: Radio, label: 'Live Interactive Classes', sub: 'Engage in real-time' },
                { icon: BarChart3, label: 'Track Progress', sub: 'Monitor your learning journey' },
                { icon: Award, label: 'Earn Certificates', sub: 'Showcase your achievements' },
              ].map(({ icon: Icon, label, sub }) => (
                <li key={label} className="flex items-center gap-3">
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/10">
                    <Icon size={18} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold leading-none">{label}</p>
                    <p className="mt-1 text-xs text-indigo-200/50">{sub}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* illustration (original recreation, same spot/style as reference) */}
          <div className="relative hidden h-[26rem] flex-1 xl:block">
            <DeskIllustration />

            <motion.div
              className="absolute right-2 top-2 w-36 rounded-2xl bg-[#1e1240] p-4 ring-1 ring-white/10"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <p className="text-[10px] text-indigo-200/60">Your Progress</p>
              <p className="mt-1 text-2xl font-bold text-fuchsia-400">78%</p>
              <p className="mt-1 text-[10px] text-indigo-200/40">Keep learning!</p>
            </motion.div>

            <motion.div
              className="absolute left-0 top-32 w-40 rounded-2xl bg-[#1e1240] p-3 ring-1 ring-white/10"
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <p className="text-[10px] text-indigo-200/60">Upcoming Class</p>
              <p className="mt-1 text-sm font-semibold">Angular Basics</p>
              <p className="text-[10px] text-indigo-200/40">Today, 07:00 PM</p>
            </motion.div>
          </div>
        </div>

        {/* stats bar */}
        <div className="relative z-10 flex items-center gap-10 rounded-2xl bg-white/5 px-6 py-4 ring-1 ring-white/10">
          {[
            { icon: Users, value: '50K+', label: 'Students' },
            { icon: Bookmark, value: '120+', label: 'Courses' },
            { icon: UserCheck, value: '250+', label: 'Experts' },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-fuchsia-500/20 text-fuchsia-300">
                <Icon size={16} />
              </span>
              <div>
                <p className="text-sm font-bold leading-none">{value}</p>
                <p className="text-[11px] text-indigo-200/50">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT — form panel */}
      <div className="relative flex w-full flex-1 items-center justify-center bg-white px-6 py-12 lg:w-1/2">
        {/* dot grid decoration, top right */}
        <div className="pointer-events-none absolute right-10 top-10 hidden grid-cols-4 gap-2 lg:grid">
          {[...Array(16)].map((_, i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full bg-gray-200" />
          ))}
        </div>
        <div className="pointer-events-none absolute -bottom-10 right-0 hidden h-40 w-40 rounded-full bg-gray-50 lg:block" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative z-10 w-full max-w-sm"
        >
          <Link to="/" className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-indigo-600 p-2 text-white">
              <GraduationCap size={22} />
            </div>
            <span className="text-lg font-bold text-gray-900">MetaLearn</span>
          </Link>

          <h1 className="text-3xl font-bold text-gray-900">Welcome back! 👋</h1>
          <p className="mt-2 text-sm text-gray-500">Sign in to continue your learning journey</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  className="w-full rounded-xl border border-gray-300 py-3 pl-11 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  placeholder="name@gmail.com"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  required
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-gray-300 py-3 pl-11 pr-11 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
             
              <Link to="/forgot-password" className="font-medium text-indigo-600 hover:underline">
                Forgot password ?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 py-3 text-base font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
              {!loading && <ArrowRight size={18} />}
            </button>

            <div className="relative py-2 text-center">
              <span className="relative z-10 bg-white px-3 text-xs text-gray-400">or continue with</span>
              <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gray-200" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={oauthLoading !== null}
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
              >
                <GoogleIcon />
                {oauthLoading === 'google' ? 'Connecting...' : 'Google'}
              </button>
              <button
                type="button"
                onClick={handleGithubLogin}
                disabled={oauthLoading !== null}
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
              >
                <GithubIcon />
                {oauthLoading === 'github' ? 'Connecting...' : 'GitHub'}
              </button>
            </div>

            <p className="text-center text-sm text-gray-500">
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold text-indigo-600 hover:underline">
                Create account
              </Link>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
}

function DeskIllustration() {
  return (
    <svg viewBox="0 0 320 320" className="h-full w-full" fill="none">
      <circle cx="160" cy="230" r="110" fill="#a855f7" opacity="0.12" />
      <rect x="70" y="70" width="110" height="72" rx="8" fill="#241755" stroke="#3d2a7a" strokeWidth="2" />
      <rect x="82" y="82" width="86" height="48" rx="4" fill="#3d2a7a" />
      <path d="M100 106 L118 96 L118 116 Z" fill="#e879f9" />
      <rect x="115" y="142" width="20" height="10" fill="#241755" />
      <rect x="100" y="150" width="50" height="6" rx="3" fill="#3d2a7a" />
      <rect x="40" y="60" width="70" height="6" rx="2" fill="#3d2a7a" />
      <rect x="45" y="30" width="14" height="28" rx="2" fill="#e879f9" opacity="0.8" />
      <rect x="61" y="24" width="14" height="34" rx="2" fill="#818cf8" opacity="0.8" />
      <rect x="77" y="34" width="14" height="24" rx="2" fill="#f472b6" opacity="0.8" />
      <rect x="20" y="230" width="280" height="10" rx="3" fill="#3d2a7a" />
      <rect x="35" y="240" width="8" height="60" fill="#241755" />
      <rect x="265" y="240" width="8" height="60" fill="#241755" />
      <rect x="130" y="196" width="90" height="6" rx="2" fill="#241755" />
      <path d="M120 196 L230 196 L215 230 L135 230 Z" fill="#3d2a7a" />
      <rect x="145" y="150" width="60" height="46" rx="4" fill="#241755" stroke="#4c3392" strokeWidth="2" />
      <rect x="150" y="155" width="50" height="34" rx="2" fill="#4c3392" />
      <circle cx="175" cy="255" r="16" fill="#f0abfc" />
      <path d="M150 300 C150 270 200 270 200 300 Z" fill="#818cf8" />
      <rect x="150" y="255" width="50" height="8" rx="4" fill="#241755" />
      <rect x="250" y="210" width="16" height="20" rx="2" fill="#4c3392" />
      <circle cx="258" cy="196" r="16" fill="#22c55e" opacity="0.7" />
      <circle cx="248" cy="204" r="12" fill="#22c55e" opacity="0.6" />
      <circle cx="268" cy="204" r="12" fill="#22c55e" opacity="0.6" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.6v3h3.86c2.26-2.08 3.58-5.15 3.58-8.63z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.86-3c-1.08.73-2.46 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.95H1.29v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.3a7.2 7.2 0 0 1 0-4.6v-3.1H1.29a12 12 0 0 0 0 10.8z" />
      <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.6 4.58 1.79l3.43-3.43C17.94 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.6l3.98 3.1C6.22 6.86 8.87 4.75 12 4.75z" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58v-2.02c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.49 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.8 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}