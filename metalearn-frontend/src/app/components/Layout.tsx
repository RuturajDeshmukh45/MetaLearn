import { Outlet, Link, useLocation, useNavigate } from "react-router";
import { BookOpen, GraduationCap, Menu, X, LogOut, Camera, ChevronDown, AlertTriangle, ShoppingCart, Heart, Bell } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";
import { usersApi, cartApi, wishlistApi, notificationsApi } from "../lib/api";
import { toast } from "sonner";

export function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showLogoutPopup, setShowLogoutPopup] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, updateUser } = useAuth();

  // ==========================================
  // FIXED: Cart and Wishlist pages/routes already existed, but there was
  // no link or icon anywhere in the header to reach them, so students had
  // no way of finding or opening Cart/Wishlist. This keeps the counts in
  // sync with the localStorage-backed cart/wishlist.
  // ==========================================
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  // ==========================================
  // FIXED: students had no way to find out an instructor had published a
  // new course, or that an enrollment request they made was approved —
  // there was no notification bell anywhere for students. This mirrors the
  // instructor-side notification bell using the same localStorage-backed
  // notifications, filtered to what's relevant to the logged-in student.
  // ==========================================
  const [notifCount, setNotifCount] = useState(0);

  useEffect(() => {
    const refreshCounts = () => {
      setCartCount(cartApi.count());
      setWishlistCount(wishlistApi.get().length);
      const relevant = notificationsApi.get().filter((n: any) =>
        n.type === 'new_course' || (n.type === 'enrollment_request' && n.userId === user?.id)
      );
      setNotifCount(relevant.filter((n: any) => !n.read).length);
    };
    refreshCounts();
    window.addEventListener('cart:updated', refreshCounts);
    window.addEventListener('wishlist:updated', refreshCounts);
    window.addEventListener('notifications:updated', refreshCounts);
    return () => {
      window.removeEventListener('cart:updated', refreshCounts);
      window.removeEventListener('wishlist:updated', refreshCounts);
      window.removeEventListener('notifications:updated', refreshCounts);
    };
  }, [user?.id]);

  const confirmLogout = async () => {
    setLoggingOut(true);
    await logout();
    toast.success("Logged out successfully");
    navigate("/login");
    setUserMenuOpen(false);
    setShowLogoutPopup(false);
    setLoggingOut(false);
  };

  // ==========================================
  // FIXED: the profile dropdown had no way to close itself except
  // clicking its own toggle button again. Scrolling the page, clicking a
  // link inside it to jump to another page, or clicking anywhere else on
  // the page all left it stuck open (it would just float there, detached,
  // over whatever page you navigated to). It now closes when the route
  // changes, when the page is scrolled, or when you click outside it.
  // ==========================================
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!userMenuOpen) return;
    const handleScroll = () => setUserMenuOpen(false);
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [userMenuOpen]);

  // Profile image upload
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please select an image file"); return; }
    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          await usersApi.updateProfile({ avatar: base64 });
          updateUser({ avatar: base64 });
          toast.success("Profile photo updated!");
        } catch {
          // Still show locally even if API fails
          updateUser({ avatar: base64 });
          toast.success("Profile photo updated!");
        } finally {
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setUploading(false);
      toast.error("Failed to update photo");
    }
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Courses", path: "/courses" },
    { name: "My Learning", path: "/my-learning" },
    { name: "Instructors", path: "/instructors" },
    { name: "About", path: "/about" },
  ];

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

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
              <p className="text-gray-500 text-sm mb-6">Are you sure you want to log out of your account?</p>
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
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-lg">
                <GraduationCap className="text-white" size={24} />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">MetaLearn</span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map(link => (
                <Link key={link.path} to={link.path} className={`relative font-medium transition-colors ${isActive(link.path) ? "text-blue-600" : "text-gray-600 hover:text-blue-600"}`}>
                  {link.name}
                  {isActive(link.path) && (
                    <motion.div layoutId="activeTab" className="absolute -bottom-[21px] left-0 right-0 h-0.5 bg-blue-600" transition={{ type: "spring", stiffness: 300, damping: 30 }} />
                  )}
                </Link>
              ))}
            </nav>

            {/* Right — Wishlist, Cart, profile dropdown with image */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated && (
                <>
                  <Link to="/notifications" className="relative p-2 text-gray-600 hover:text-purple-600 hover:bg-gray-100 rounded-lg transition-colors" title="Notifications">
                    <Bell size={22} className={isActive("/notifications") ? "text-purple-600" : ""} />
                    {notifCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-purple-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                        {notifCount > 9 ? "9+" : notifCount}
                      </span>
                    )}
                  </Link>
                  <Link to="/wishlist" className="relative p-2 text-gray-600 hover:text-red-500 hover:bg-gray-100 rounded-lg transition-colors" title="Wishlist">
                    <Heart size={22} className={isActive("/wishlist") ? "fill-red-500 text-red-500" : ""} />
                    {wishlistCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                        {wishlistCount > 9 ? "9+" : wishlistCount}
                      </span>
                    )}
                  </Link>
                  <Link to="/cart" className="relative p-2 text-gray-600 hover:text-blue-600 hover:bg-gray-100 rounded-lg transition-colors" title="Cart">
                    <ShoppingCart size={22} className={isActive("/cart") ? "text-blue-600" : ""} />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                        {cartCount > 9 ? "9+" : cartCount}
                      </span>
                    )}
                  </Link>
                </>
              )}
              {isAuthenticated && user ? (
                <div className="relative" ref={userMenuRef}>
                  <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                    <div className="relative">
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.firstName} className="w-9 h-9 rounded-full object-cover border-2 border-blue-200" />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-bold">
                          {user.firstName[0]}{user.lastName[0]}
                        </div>
                      )}
                    </div>
                    <span className="text-sm font-medium text-gray-700">{user.firstName}</span>
                    <ChevronDown size={15} className="text-gray-500" />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50"
                      >
                        {/* Profile section with image upload */}
                        <div className="p-5 border-b bg-gradient-to-br from-blue-50 to-purple-50">
                          <div className="flex items-center gap-4">
                            {/* Avatar with camera button */}
                            <div className="relative flex-shrink-0">
                              {user.avatar ? (
                                <img src={user.avatar} alt={user.firstName} className="w-16 h-16 rounded-full object-cover border-3 border-white shadow-md" />
                              ) : (
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xl font-bold shadow-md">
                                  {user.firstName[0]}{user.lastName[0]}
                                </div>
                              )}
                              <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploading}
                                className="absolute -bottom-1 -right-1 w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 transition-colors shadow-md border-2 border-white"
                                title="Change profile photo"
                              >
                                {uploading ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Camera size={13} />}
                              </button>
                              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-gray-900 truncate">{user.firstName} {user.lastName}</p>
                              <p className="text-xs text-gray-500 truncate">{user.email}</p>
                              <span className="inline-block mt-1 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-medium capitalize">{user.role}</span>
                            </div>
                          </div>
                          <p className="text-xs text-gray-400 mt-2 text-center">Click the camera icon to change photo</p>
                        </div>

                        {/* Links */}
                        <Link to="/my-learning" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-5 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                          <BookOpen size={16} className="text-blue-600" /> My Learning
                        </Link>
                        <Link to="/notifications" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-5 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                          <Bell size={16} className="text-purple-600" /> Notifications
                          {notifCount > 0 && <span className="ml-auto text-xs bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full font-semibold">{notifCount}</span>}
                        </Link>
                        <Link to="/wishlist" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-5 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                          <Heart size={16} className="text-red-500" /> Wishlist
                          {wishlistCount > 0 && <span className="ml-auto text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-semibold">{wishlistCount}</span>}
                        </Link>
                        <Link to="/cart" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-5 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                          <ShoppingCart size={16} className="text-blue-600" /> Cart
                          {cartCount > 0 && <span className="ml-auto text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-semibold">{cartCount}</span>}
                        </Link>

                        <div className="border-t">
                          <button onClick={() => { setUserMenuOpen(false); setShowLogoutPopup(true); }} className="w-full flex items-center gap-3 px-5 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors">
                            <LogOut size={16} /> Log Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <>
                  <Link to="/login" className="px-4 py-2 text-blue-600 font-medium hover:bg-blue-50 rounded-lg transition-colors">Log In</Link>
                  <Link to="/register" className="px-4 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded-lg transition-colors">Sign Up</Link>
                </>
              )}
            </div>

            {/* Mobile toggle */}
            <button className="md:hidden p-2 hover:bg-gray-100 rounded-lg" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="md:hidden border-t bg-white overflow-hidden">
              <div className="px-4 py-4 space-y-2">
                {navLinks.map(link => (
                  <Link key={link.path} to={link.path} onClick={() => setMobileMenuOpen(false)} className={`block px-4 py-2 rounded-lg font-medium ${isActive(link.path) ? "bg-blue-50 text-blue-600" : "text-gray-600 hover:bg-gray-50"}`}>{link.name}</Link>
                ))}
                {isAuthenticated && (
                  <>
                    <Link to="/notifications" onClick={() => setMobileMenuOpen(false)} className={`flex items-center justify-between px-4 py-2 rounded-lg font-medium ${isActive("/notifications") ? "bg-blue-50 text-blue-600" : "text-gray-600 hover:bg-gray-50"}`}>
                      <span className="flex items-center gap-2"><Bell size={18} /> Notifications</span>
                      {notifCount > 0 && <span className="text-xs bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full font-semibold">{notifCount}</span>}
                    </Link>
                    <Link to="/wishlist" onClick={() => setMobileMenuOpen(false)} className={`flex items-center justify-between px-4 py-2 rounded-lg font-medium ${isActive("/wishlist") ? "bg-blue-50 text-blue-600" : "text-gray-600 hover:bg-gray-50"}`}>
                      <span className="flex items-center gap-2"><Heart size={18} /> Wishlist</span>
                      {wishlistCount > 0 && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-semibold">{wishlistCount}</span>}
                    </Link>
                    <Link to="/cart" onClick={() => setMobileMenuOpen(false)} className={`flex items-center justify-between px-4 py-2 rounded-lg font-medium ${isActive("/cart") ? "bg-blue-50 text-blue-600" : "text-gray-600 hover:bg-gray-50"}`}>
                      <span className="flex items-center gap-2"><ShoppingCart size={18} /> Cart</span>
                      {cartCount > 0 && <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-semibold">{cartCount}</span>}
                    </Link>
                  </>
                )}
                <div className="flex gap-2 pt-3 border-t">
                  {isAuthenticated ? (
                    <button onClick={() => { setMobileMenuOpen(false); setShowLogoutPopup(true); }} className="flex-1 px-4 py-2 text-red-600 font-medium border border-red-200 rounded-lg">Log Out</button>
                  ) : (
                    <>
                      <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="flex-1 px-4 py-2 text-blue-600 font-medium border border-blue-600 rounded-lg text-center">Log In</Link>
                      <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="flex-1 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg text-center">Sign Up</Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1"><Outlet /></main>

      <footer className="bg-gray-900 text-gray-300 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-lg"><GraduationCap className="text-white" size={20} /></div>
                <span className="text-xl font-bold text-white">MetaLearn</span>
              </div>
              <p className="text-sm text-gray-400">Empowering learners worldwide with cutting-edge digital education.</p>
            </div>
            <div><h3 className="font-semibold text-white mb-4">Company</h3><ul className="space-y-2 text-sm"><li><Link to="/about" className="hover:text-white">About Us</Link></li><li><a href="#" className="hover:text-white">Careers</a></li><li><a href="#" className="hover:text-white">Blog</a></li></ul></div>
            <div><h3 className="font-semibold text-white mb-4">Resources</h3><ul className="space-y-2 text-sm"><li><Link to="/courses" className="hover:text-white">All Courses</Link></li><li><Link to="/instructors" className="hover:text-white">Instructors</Link></li><li><a href="#" className="hover:text-white">Help Center</a></li></ul></div>
            <div><h3 className="font-semibold text-white mb-4">Connect</h3><ul className="space-y-2 text-sm"><li><a href="#" className="hover:text-white">Twitter</a></li><li><a href="#" className="hover:text-white">LinkedIn</a></li><li><a href="#" className="hover:text-white">Instagram</a></li></ul></div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-sm text-center text-gray-400"><p>&copy; 2026 MetaLearn. All rights reserved.</p></div>
        </div>
      </footer>
    </div>
  );
}