import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  Eye,
  EyeOff,
  GraduationCap,
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Users,
  Award,
  Star,
  User,
  Mail,
  Lock,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getOAuthUrl } from '../lib/api';
import { toast } from 'sonner';


const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z][a-zA-Z.-]*\.[a-zA-Z]{2,}$/;

function validateEmail(email: string): string {
  if (!email) return '';
  const [, domain] = email.split('@');
  if (!domain) return 'Enter a valid email address';
  if (/^[0-9]/.test(domain)) return 'Email domain cannot start with a number after @';
  if (!EMAIL_REGEX.test(email)) return 'Enter a valid email (e.g. name@gmail.com)';
  return '';
}

export function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<'google' | 'github' | null>(null);
  const [emailError, setEmailError] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    role: 'user' as 'user' | 'instructor',
    email: '',
    password: '',
  });

  const { register, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && user) {
      navigate(user.role === 'instructor' ? '/instructor/dashboard' : '/', { replace: true });
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get('oauthError');
    if (oauthError) toast.error(oauthError);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (name === 'email') setEmailError(validateEmail(value));
    if (name === 'password' && confirmPassword) {
      setConfirmError(value !== confirmPassword ? 'Passwords do not match' : '');
    }
  };

  const handleConfirmChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setConfirmPassword(value);
    setConfirmError(value !== form.password ? 'Passwords do not match' : '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateEmail(form.email);
    if (err) { setEmailError(err); return; }
    if (form.password !== confirmPassword) {
      setConfirmError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to MetaLearn.');
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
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
      {/* LEFT — light brand panel */}
      <div className="relative hidden lg:flex lg:w-1/2 flex-col justify-between overflow-hidden bg-white px-14 py-10">
        {/* dot grid + blob decoration, matches reference */}
        <div className="pointer-events-none absolute right-10 top-10 grid grid-cols-4 gap-2">
          {[...Array(16)].map((_, i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full bg-gray-200" />
          ))}
        </div>
        <div className="pointer-events-none absolute -bottom-16 -right-10 h-56 w-56 rounded-full bg-fuchsia-50" />

        {/* scattered outline shapes, matches reference */}
        <svg className="pointer-events-none absolute left-[30%] top-[10%] h-6 w-6 text-indigo-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3 L21 19 L3 19 Z" />
        </svg>
        <svg className="pointer-events-none absolute left-[46%] top-[6%] h-7 w-7 text-indigo-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
        </svg>
        <svg className="pointer-events-none absolute left-[57%] top-[10%] h-5 w-5 text-indigo-200" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 4 L20 12 L6 20 Z" />
        </svg>
        <svg className="pointer-events-none absolute left-[26%] top-[24%] h-32 w-40 text-indigo-200" viewBox="0 0 160 130" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4">
          <path d="M4 10 C 60 4, 130 20, 150 90 C 155 105, 130 120, 100 118" />
        </svg>

        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-500 p-2 text-white">
            <GraduationCap size={45} />
          </div>
          <span className="text-3xl font-bold text-gray-700">MetaLearn</span>
          
        </Link>
          <br />
        <div className="relative z-10 flex flex-1 items-stretch gap-8">
          <div className="max-w-md">
            <h1 className="text-5xl font-bold leading-[1.1] text-gray-600">
              Make Learning
              <br />
              <span className="bg-gradient-to-r from-indigo-600 to-fuchsia-400 bg-clip-text text-transparent">
                Simple, Effective
              </span>
              <br />
              <span className="bg-gradient-to-r from-indigo-400 to-fuchsia-600 bg-clip-text text-transparent">
                &amp; Enjoyable.
              </span>
            </h1>
            <p className="mt-10 max-w-xs text-lm text-gray-800">
              Learn from experts, practice with real-world projects, track your progress, and unlock your full potential—all in one place.
            </p>

            <ul className="mt-12 space-y-6">
              {[
                { icon: BookOpen, label: 'High quality courses' },
                { icon: CheckCircle2, label: 'Learn at your own pace' },
                { icon: Users, label: 'Community support' },
                { icon: Award, label: 'Lifetime access' },
              ].map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-3">
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon size={30} />
                  </span>
                  <p className="text-lm font-medium text-gray-700">{label}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* illustration — fills the blank space between text content and the form */}
          <div className="relative hidden flex-1 items-center xl:flex">
            <img
              src='src\app\assets\images\register-illustration.png'
              alt="Student learning with laptop, books, and progress dashboard"
              className="h-auto w-full max-w-none scale-200 pl-18 pr-8 object-contain"
            />
          </div>
        </div>

        {/* avatar row + rating */}
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex -space-x-2">
            {[
              'https://i.pravatar.cc/64?img=12',
              'https://i.pravatar.cc/64?img=32',
              'https://i.pravatar.cc/64?img=45',
              'https://i.pravatar.cc/64?img=5',
            ].map((src, i) => (
              <img
                key={i}
                src={src}
                alt="Student avatar"
                className="h-8 w-8 rounded-full border-2 border-white object-cover"
              />
            ))}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">Loved by 50K+ students</p>
            <div className="mt-0.5 flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={11} className="fill-amber-400 text-amber-400" />
              ))}
              <span className="ml-1 text-xs text-gray-500">4.9/5</span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT — form panel */}
      <div className="flex w-full flex-1 items-center justify-center bg-white px-6 py-10 lg:w-1/2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <Link to="/" className="mb-6 flex items-center gap-2 lg:hidden">
            <div className="rounded-xl bg-indigo-600 p-2 text-white">
              <GraduationCap size={25} />
            </div>
            <span className="text-lg font-bold text-gray-900">MetaLearn</span>
          </Link>

          <h1 className="text-4xl font-bold text-gray-1000">Create your account 🚀</h1>
          <p className="mt-2 text-base text-gray-500">Start your learning journey with MetaLearn</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">First Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    required
                    autoComplete="off"
                    className="w-full rounded-xl border border-gray-300 py-3 pl-10 pr-3 text-base focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    placeholder="First Name"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Last Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    required
                    autoComplete="off"
                    className="w-full rounded-xl border border-gray-300 py-3 pl-10 pr-3 text-base focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    placeholder="surname"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">I want to</label>
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1">
                {[
                  { value: 'user', label: 'Learn (Student)' },
                  { value: 'instructor', label: 'Teach (Instructor)' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm(prev => ({ ...prev, role: opt.value as 'user' | 'instructor' }))}
                    className={`rounded-lg py-2.5 text-sm font-semibold transition-colors ${form.role === opt.value
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                      }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="off"
                  className={`w-full rounded-xl border py-3 pl-10 pr-3 text-base transition-colors focus:outline-none focus:ring-2 ${emailError
                    ? 'border-red-400 bg-red-50 focus:ring-red-400/30'
                    : 'border-gray-300 focus:border-indigo-500 focus:ring-indigo-500/30'
                    }`}
                  placeholder="name@gmail.com"
                />
              </div>
              {emailError && (
                <div className="mt-1 flex items-center gap-1">
                  <AlertCircle size={13} className="flex-shrink-0 text-red-500" />
                  <p className="text-xs text-red-500">{emailError}</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-gray-300 py-3 pl-10 pr-9 text-base focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    placeholder="Create a password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Confirm Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={handleConfirmChange}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    className={`w-full rounded-xl border py-3 pl-10 pr-9 text-base transition-colors focus:outline-none focus:ring-2 ${confirmError
                      ? 'border-red-400 bg-red-50 focus:ring-red-400/30'
                      : 'border-gray-300 focus:border-indigo-500 focus:ring-indigo-500/30'
                      }`}
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>
            {confirmError && (
              <div className="-mt-2 flex items-center gap-1">
                <AlertCircle size={13} className="flex-shrink-0 text-red-500" />
                <p className="text-xs text-red-500">{confirmError}</p>
              </div>
            )}
            <p className="-mt-2 text-xs text-gray-400">Minimum 6 characters</p>

            <button
              type="submit"
              disabled={loading || !!emailError || !!confirmError}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 py-3.5 text-base font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Create Account'}
              {!loading && <ArrowRight size={18} />}
            </button>

            <div className="relative py-2 text-center">
              <span className="relative z-10 bg-white px-3 text-xs text-gray-400">or sign up with</span>
              <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gray-200" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={oauthLoading !== null}
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
              >
                <GoogleIcon />
                {oauthLoading === 'google' ? 'Connecting...' : 'Google'}
              </button>
              <button
                type="button"
                onClick={handleGithubLogin}
                disabled={oauthLoading !== null}
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
              >
                <GithubIcon />
                {oauthLoading === 'github' ? 'Connecting...' : 'GitHub'}
              </button>
            </div>

            <p className="text-center text-sm text-gray-500">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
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