import { Outlet, Link, useLocation, useNavigate } from "react-router";
import { GraduationCap, BarChart3, Plus, Users, LogOut, ChevronDown, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState, useRef } from "react";
import { toast } from "sonner";

export function InstructorLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isInstructor, logout, loading } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [showLogoutPopup, setShowLogoutPopup] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && (!isAuthenticated || !isInstructor)) {
      toast.error("Access denied. Instructor account required.");
      navigate("/login");
    }
  }, [loading, isAuthenticated, isInstructor, navigate]);

  // ==========================================
  // FIXED: same bug as the student header — this dropdown had no way to
  // close itself except clicking its own toggle button again. Scrolling
  // the page or clicking a link inside it to jump to another instructor
  // page left it stuck open, floating over the new page. Now it closes on
  // route change, on scroll, and on clicking outside it.
  // ==========================================
  useEffect(() => {
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!profileOpen) return;
    const handleScroll = () => setProfileOpen(false);
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileOpen]);

  const navLinks = [
    { name: "Dashboard", path: "/instructor/dashboard", icon: BarChart3 },
    { name: "Students", path: "/instructor/students", icon: Users },
    { name: "Analytics", path: "/instructor/analytics", icon: BarChart3 },
    { name: "Create Course", path: "/instructor/create-course", icon: Plus },
  ];

  const isActive = (path: string) => {
    if (path === "/instructor/dashboard") return location.pathname === "/instructor" || location.pathname === "/instructor/dashboard";
    return location.pathname.startsWith(path);
  };

  const confirmLogout = async () => {
    setLoggingOut(true);
    await logout();
    toast.success("Logged out");
    navigate("/login");
    setShowLogoutPopup(false);
    setLoggingOut(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">

      {/* ── Logout Confirmation Popup ── */}
      <AnimatePresence>
        {showLogoutPopup && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={e => e.target === e.currentTarget && !loggingOut && setShowLogoutPopup(false)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.85, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl p-7 max-w-sm w-full mx-4 text-center"
            >
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <LogOut className="text-red-500" size={30} />
              </div>
              <h3 className="text-xl font-bold mb-2">Log Out?</h3>
              <p className="text-gray-500 text-sm mb-6">Are you sure you want to log out of your instructor account?</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLogoutPopup(false)}
                  disabled={loggingOut}
                  className="flex-1 py-2.5 border border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmLogout}
                  disabled={loggingOut}
                  className="flex-1 py-2.5 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {loggingOut
                    ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Logging out...</>
                    : <><LogOut size={16} /> Log Out</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/instructor/dashboard" className="flex items-center gap-2">
              <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-lg">
                <GraduationCap className="text-white" size={24} />
              </div>
              <div>
                <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">MetaLearn</span>
                <span className="block text-xs text-gray-500">Instructor Portal</span>
              </div>
            </Link>

            {/* Nav */}
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map(link => (
                <Link key={link.path} to={link.path} className={`relative font-medium transition-colors flex items-center gap-2 ${isActive(link.path) ? "text-blue-600" : "text-gray-600 hover:text-blue-600"}`}>
                  <link.icon size={18} />
                  {link.name}
                  {isActive(link.path) && (
                    <motion.div layoutId="activeInstructorTab" className="absolute -bottom-[21px] left-0 right-0 h-0.5 bg-blue-600" transition={{ type: "spring", stiffness: 300, damping: 30 }} />
                  )}
                </Link>
              ))}
            </nav>

            {/* Profile dropdown — no Student View, no Settings */}
            <div className="relative" ref={profileMenuRef}>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.firstName} className="w-9 h-9 rounded-full object-cover" />
                ) : (
                  <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </div>
                )}
                <span className="hidden md:block text-sm font-medium text-gray-700">{user?.firstName}</span>
                <ChevronDown size={16} className="text-gray-500" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50"
                  >
                    {/* Profile info section */}
                    <div className="p-4 border-b bg-gradient-to-br from-blue-50 to-purple-50">
                      <div className="flex items-center gap-3">
                        {user?.avatar ? (
                          <img src={user.avatar} alt={user?.firstName} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow" />
                        ) : (
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                            {user?.firstName?.[0]}{user?.lastName?.[0]}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-gray-900">{user?.firstName} {user?.lastName}</p>
                          <p className="text-xs text-gray-500">{user?.email}</p>
                          <span className="inline-block mt-1 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-medium capitalize">{user?.role}</span>
                        </div>
                      </div>
                    </div>

                    {/* Logout */}
                    <button
                      onClick={() => { setProfileOpen(false); setShowLogoutPopup(true); }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={16} /> Log Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1"><Outlet /></main>

      <footer className="bg-gray-900 text-gray-300 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-lg">
                <GraduationCap className="text-white" size={20} />
              </div>
              <span className="text-lg font-bold text-white">MetaLearn Instructor</span>
            </div>
            <p className="text-sm">&copy; 2026 MetaLearn. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}