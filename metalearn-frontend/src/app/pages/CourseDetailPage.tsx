import { useParams, Link, useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  Star, Users, Clock, Award, Play, FileText, Download, Globe,
  CheckCircle2, Heart, Share2, X, ShoppingCart, Zap, BookOpen, Lock, Send,
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { coursesApi, cartApi, wishlistApi, notificationsApi, enrollmentsApi } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export function CourseDetailPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [inWishlist, setInWishlist] = useState(false);
  const [inCart, setInCart] = useState(false);
  const [showSharePopup, setShowSharePopup] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState<'pending'|'approved'|'rejected'|null>(null);
  // FIXED: real enrollment status (from the backend), used to gate video
  // access in the curriculum tab. Previously the curriculum tab never
  // checked enrollment at all, and lessons were plain text with no way to
  // actually watch the uploaded videos.
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [playingLesson, setPlayingLesson] = useState<{ id: string; title: string; videoUrl: string } | null>(null);

  const [course, setCourse] = useState<any>(null);
  const [courseLoading, setCourseLoading] = useState(true);
  const [avatarError, setAvatarError] = useState(false);

  // ==========================================
  // FIXED: the Reviews tab used to be 100% fake — a hardcoded 85/12/2%
  // star-distribution and three identical "Student 1/2/3" reviews with
  // the same canned text, regardless of the actual course. There was also
  // no way for a student to leave a rating at all, even though the backend
  // already supported creating/fetching real reviews. Now we load the
  // real reviews for this course and let enrolled students submit one.
  // ==========================================
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [myReview, setMyReview] = useState<any>(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Fetch real course data from API
  useEffect(() => {
    if (!courseId) return;
    setCourseLoading(true);
    setAvatarError(false);
    coursesApi.getById(courseId)
      .then((res: any) => setCourse(res.data))
      .catch((err: any) => toast.error(err.message || "Failed to load course"))
      .finally(() => setCourseLoading(false));
  }, [courseId]);

  // Initialise cart/wishlist/approval state from localStorage on mount
  useEffect(() => {
    setInCart(cartApi.get().some((c: any) => c.id === courseId));
    setInWishlist(wishlistApi.has(courseId!));
    if (user) setApprovalStatus(notificationsApi.getApprovalStatus(courseId!, user.id));
  }, [courseId, user]);

  // Check real backend enrollment so we know whether to unlock videos
  useEffect(() => {
    if (!user || !courseId) { setIsEnrolled(false); return; }
    enrollmentsApi.getMy()
      .then((res: any) => {
        const list = res.data || [];
        setIsEnrolled(list.some((e: any) => (e.courseId === courseId) || (e.course?.id === courseId)));
      })
      .catch(() => setIsEnrolled(false));
  }, [user, courseId]);

  // Load real reviews for this course (replaces the old hardcoded fake reviews)
  const loadReviews = () => {
    if (!courseId) return;
    setReviewsLoading(true);
    coursesApi.getReviews(courseId)
      .then((res: any) => {
        const list = res.data || [];
        setReviews(list);
        setMyReview(user ? list.find((r: any) => r.userId === user.id || r.user?.id === user.id) : null);
      })
      .catch(() => {})
      .finally(() => setReviewsLoading(false));
  };
  useEffect(loadReviews, [courseId, user]);

  const handleSubmitReview = async () => {
    if (!user) { toast.error("Please log in first"); navigate("/login"); return; }
    if (reviewRating < 1) { toast.error("Please select a star rating"); return; }
    setSubmittingReview(true);
    try {
      await coursesApi.createReview(courseId!, { rating: reviewRating, comment: reviewComment.trim() });
      toast.success("✅ Thanks for your review!");
      setReviewRating(0);
      setReviewComment("");
      loadReviews();
      // Refresh course so the updated average rating shows immediately
      coursesApi.getById(courseId!).then((res: any) => setCourse(res.data)).catch(() => {});
    } catch (err: any) {
      toast.error(err.message || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  // ── Enroll / Buy Now ─────────────────────────────────────────────
  // ==========================================
  // FIXED: "Buy Now" used to call the backend enroll endpoint directly and
  // jump straight to My Learning — completely bypassing the Cart/payment
  // page and the instructor-approval flow that "Add to Cart" → Checkout
  // uses. That meant a purchase made via "Buy Now" never created an
  // enrollment-request notification for the instructor either. Now both
  // "Buy Now" and "Add to Cart" add the course to the cart and send the
  // student to the Cart page, which is the single real payment/checkout
  // section for this app.
  // ==========================================
  const handleBuyNow = () => {
    if (!user) { toast.error("Please log in to enroll"); navigate("/login"); return; }
    if (isEnrolled) { toast.info("You're already enrolled. Redirecting..."); navigate("/my-learning"); return; }
    if (!course) return;
    cartApi.add(course);
    setInCart(true);
    window.dispatchEvent(new Event('cart:updated'));
    navigate("/cart");
  };

  // ── Add to Cart ──────────────────────────────────────────────────
  const handleAddToCart = () => {
    if (!user) { toast.error("Please log in first"); navigate("/login"); return; }
    if (!course) return;
    cartApi.add(course);
    setInCart(true);
    window.dispatchEvent(new Event('cart:updated'));
    toast.success("Added to cart!");
    navigate("/cart");
  };

  // ── Wishlist ──────────────────────────────────────────────────────
  const handleLike = () => {
    if (!user) { toast.error("Please log in first"); navigate("/login"); return; }
    if (inWishlist) {
      wishlistApi.remove(courseId!);
      setInWishlist(false);
      toast.success("Removed from wishlist");
    } else {
      if (!course) return;
      wishlistApi.add(course);
      setInWishlist(true);
      toast.success("❤️ Saved to wishlist!");
    }
    window.dispatchEvent(new Event('wishlist:updated'));
  };

  // ── Video progress ────────────────────────────────────────────────
  // ==========================================
  // FIXED: coursesApi.updateProgress() existed and the backend endpoint
  // was fully implemented, but nothing in the frontend ever called it, so
  // a student's progress bar in My Learning never moved even after
  // finishing every video. Now finishing a lesson's video marks it complete.
  // ==========================================
  const handleVideoEnded = async () => {
    if (!playingLesson || !courseId || !isEnrolled) return;
    try {
      await coursesApi.updateProgress(courseId, playingLesson.id);
      toast.success("✅ Progress updated!");
    } catch (err: any) {
      toast.error(err.message || "Failed to update progress");
    }
  };

  // ── Share ─────────────────────────────────────────────────────────
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
      toast.success("📋 Link copied to clipboard!");
    } catch {
      toast.error("Failed to copy link");
    }
    setShowSharePopup(false);
  };

  // ── Derived display values from real API data ──────────────────
  const title         = course?.title          || "";
  const subtitle      = course?.shortDescription || course?.description || "";
  const description   = course?.description    || subtitle;
  const rating        = Number(course?.rating  || 0).toFixed(1);
  const totalRatings  = Number(course?.totalRatings || 0);
  const students      = Number(course?.totalStudents || 0);
  const price         = Number(course?.price   || 0);
  const level         = course?.level          || "Beginner";
  const duration      = course?.duration       || "";
  const language      = course?.language       || "English";
  const thumbnail     = course?.thumbnail      || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&q=80";
  const category      = course?.category?.name || "";
  const lastUpdated   = course?.updatedAt ? new Date(course.updatedAt).toLocaleDateString("en-US",{month:"long",year:"numeric"}) : "";
  const instructorObj = course?.instructor;
  const instructorName  = instructorObj ? `${instructorObj.firstName} ${instructorObj.lastName}`.trim() : "";
  const instructorAvatar = instructorObj?.avatar || "";
  const instructorInitials =
    `${instructorObj?.firstName?.[0] || ""}${instructorObj?.lastName?.[0] || ""}`.toUpperCase() || "I";
  const avatarGradients = [
    "from-blue-500 to-indigo-600",
    "from-purple-500 to-pink-500",
    "from-emerald-500 to-teal-600",
    "from-orange-500 to-red-500",
    "from-cyan-500 to-blue-600",
    "from-rose-500 to-purple-600",
  ];
  const avatarSeed = `${instructorObj?.id || ""}${instructorName}`;
  const avatarGradient =
    avatarGradients[
      avatarSeed.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % avatarGradients.length
    ];
  const renderInstructorAvatar = (sizeClass: string, textClass: string) =>
    instructorAvatar && !avatarError ? (
      <img
        src={instructorAvatar}
        alt={instructorName}
        onError={() => setAvatarError(true)}
        className={`${sizeClass} rounded-full object-cover flex-shrink-0`}
      />
    ) : (
      <div
        aria-label={instructorName || "Instructor"}
        className={`${sizeClass} rounded-full bg-gradient-to-br ${avatarGradient} flex items-center justify-center text-white font-bold flex-shrink-0 ${textClass}`}
      >
        {instructorInitials}
      </div>
    );
  const whatYouWillLearn: string[] = course?.whatYouLearn?.length ? course.whatYouLearn : [];
  const requirements: string[]    = course?.requirements?.length  ? course.requirements  : [];
  // Build curriculum from sections/lessons stored in course, or empty
  // FIXED: previously this only kept the lesson *title* as a plain string,
  // discarding videoUrl/id/isFree entirely, so there was no way to ever
  // play a video even after the backend actually persisted one.
  const curriculum: { section: string; lectures: number; duration: string; lessons: { id: string; title: string; videoUrl: string; isFree: boolean }[] }[] =
    course?.sections?.length
      ? course.sections.map((s: any) => ({
          section: s.title || s.section || "Section",
          lectures: s.lessons?.length || 0,
          duration: s.duration || "",
          lessons: (s.lessons || []).map((l: any) => ({
            id: l.id,
            title: l.title || "Untitled lecture",
            videoUrl: l.videoUrl || "",
            isFree: !!l.isFree,
          })),
        }))
      : [];

  if (courseLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Course not found</h2>
          <Link to="/courses" className="text-blue-600 hover:underline">Browse all courses</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Share popup */}
      <AnimatePresence>
        {showSharePopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={e => e.target === e.currentTarget && setShowSharePopup(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm mx-4"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold">Share this course</h3>
                <button onClick={() => setShowSharePopup(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                  <X size={20} />
                </button>
              </div>
              <p className="text-sm text-gray-500 mb-4 break-all bg-gray-50 rounded-lg px-3 py-2">{window.location.href}</p>
              <div className="grid grid-cols-2 gap-3">
                {/* Copy Link */}
                <button onClick={handleCopyLink}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  Copy Link
                </button>
                {/* WhatsApp */}
                <button onClick={() => { window.open(`https://wa.me/?text=${encodeURIComponent(title + ' ' + window.location.href)}`); setShowSharePopup(false); }}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 border border-gray-200 rounded-xl text-sm font-medium hover:bg-green-50 hover:border-green-300 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="#25D366">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                  </svg>
                  WhatsApp
                </button>
                {/* Instagram */}
                <button onClick={() => { window.open(`https://www.instagram.com/`); setShowSharePopup(false); }}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 border border-gray-200 rounded-xl text-sm font-medium hover:bg-pink-50 hover:border-pink-300 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                    <defs>
                      <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#f09433"/>
                        <stop offset="25%" stopColor="#e6683c"/>
                        <stop offset="50%" stopColor="#dc2743"/>
                        <stop offset="75%" stopColor="#cc2366"/>
                        <stop offset="100%" stopColor="#bc1888"/>
                      </linearGradient>
                    </defs>
                    <path fill="url(#ig-grad)" d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                  Instagram
                </button>
                {/* LinkedIn */}
                <button onClick={() => { window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`); setShowSharePopup(false); }}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 border border-gray-200 rounded-xl text-sm font-medium hover:bg-blue-50 hover:border-blue-300 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="#0A66C2">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                  LinkedIn
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero */}
      <div className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="flex items-center gap-2 mb-4">
                  <span className="bg-yellow-500 text-black px-3 py-1 rounded text-sm font-semibold">Bestseller</span>
                  {category && <span className="text-gray-300">{category}</span>}
                </div>
                <h1 className="text-3xl md:text-4xl font-bold mb-4">{title}</h1>
                <p className="text-xl text-gray-300 mb-6">{subtitle}</p>
                <div className="flex flex-wrap items-center gap-4 text-sm mb-6">
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-400 font-semibold">{rating}</span>
                    <Star className="fill-yellow-400 text-yellow-400" size={16} />
                    <span className="text-gray-300">({totalRatings.toLocaleString()} rating{totalRatings !== 1 ? "s" : ""})</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-300">
                    <Users size={16} />
                    <span>{students.toLocaleString()} students</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 mb-6">
                  {renderInstructorAvatar("w-12 h-12", "text-base")}
                  <div>
                    <p className="text-sm text-gray-400">Created by</p>
                    <p className="font-semibold">{instructorName}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-300">
                  {duration && <div className="flex items-center gap-1"><Clock size={16} /><span>{duration} total</span></div>}
                  {level && <div className="flex items-center gap-1"><Award size={16} /><span>{level}</span></div>}
                  {language && <div className="flex items-center gap-1"><Globe size={16} /><span>{language}</span></div>}
                  {lastUpdated && <span>Last updated {lastUpdated}</span>}
                </div>
              </motion.div>
            </div>

            {/* Purchase Card */}
            <div className="lg:col-span-1 relative z-10">
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white text-gray-900 rounded-xl overflow-hidden shadow-2xl sticky top-20">
                <div className="relative">
                  <img src={thumbnail} alt={title} className="w-full h-48 object-cover" />
                  <button type="button" className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-colors">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg">
                      <Play className="fill-blue-600 text-blue-600 ml-1" size={24} />
                    </div>
                  </button>
                </div>
                <div className="p-6">
                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-3xl font-bold">${price.toFixed(2)}</span>
                  </div>
                  <div className="space-y-3 mb-4">
                    {/* Add to Cart */}
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={inCart}
                      className={`w-full py-3 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 ${inCart ? "bg-gray-100 text-gray-500 cursor-not-allowed" : "bg-purple-600 text-white hover:bg-purple-700 cursor-pointer"}`}
                    >
                      <ShoppingCart size={18} /> {inCart ? "Already in Cart" : "Add to Cart"}
                    </button>
                    {/* Buy Now / Enroll */}
                    <button
                      type="button"
                      onClick={handleBuyNow}
                      disabled={isEnrolled}
                      className="w-full py-3 border-2 border-gray-900 font-semibold rounded-lg hover:bg-gray-900 hover:text-white transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <Zap size={18} /> {isEnrolled ? "Already Enrolled" : "Buy Now"}
                    </button>
                  </div>
                  {/* Like + Share */}
                  <div className="flex gap-3 mb-6">
                    <button
                      type="button"
                      onClick={handleLike}
                      className={`flex-1 py-2 border rounded-lg transition-colors flex items-center justify-center gap-2 text-sm font-medium cursor-pointer ${inWishlist ? "border-red-400 bg-red-50 text-red-500" : "border-gray-300 hover:bg-gray-50"}`}
                    >
                      <Heart size={18} className={inWishlist ? "fill-red-500 text-red-500" : ""} />
                      {inWishlist ? "Saved" : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSharePopup(true)}
                      className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 text-sm font-medium cursor-pointer"
                    >
                      <Share2 size={18} /> Share
                    </button>
                  </div>
                  <div className="text-sm space-y-2">
                    <p className="font-semibold mb-3">This course includes:</p>
                    {duration && <div className="flex items-center gap-2 text-gray-600"><Clock size={16} /><span>{duration} on-demand video</span></div>}
                    <div className="flex items-center gap-2 text-gray-600"><FileText size={16} /><span>Downloadable resources</span></div>
                    <div className="flex items-center gap-2 text-gray-600"><Award size={16} /><span>Certificate of completion</span></div>
                    {language && <div className="flex items-center gap-2 text-gray-600"><Globe size={16} /><span>{language}</span></div>}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="lg:grid lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-2">
            <div className="flex gap-6 border-b mb-8 overflow-x-auto">
              {["overview","curriculum","instructor","reviews"].map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`pb-4 px-2 font-semibold capitalize whitespace-nowrap transition-colors ${activeTab === tab ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-600 hover:text-gray-900"}`}>{tab}</button>
              ))}
            </div>

            {activeTab === "overview" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                {whatYouWillLearn.length > 0 && (
                  <div className="bg-white p-8 rounded-xl shadow-sm">
                    <h2 className="text-2xl font-bold mb-6">What you'll learn</h2>
                    <div className="grid md:grid-cols-2 gap-4">
                      {whatYouWillLearn.map((item: string, i: number) => (
                        <div key={i} className="flex gap-3"><CheckCircle2 className="text-green-600 flex-shrink-0 mt-1" size={20} /><span>{item}</span></div>
                      ))}
                    </div>
                  </div>
                )}
                {description && (
                  <div className="bg-white p-8 rounded-xl shadow-sm">
                    <h2 className="text-2xl font-bold mb-4">Description</h2>
                    <p className="text-gray-700 leading-relaxed">{description}</p>
                  </div>
                )}
                {requirements.length > 0 && (
                  <div className="bg-white p-8 rounded-xl shadow-sm">
                    <h2 className="text-2xl font-bold mb-4">Requirements</h2>
                    <ul className="space-y-2">
                      {requirements.map((req: string, i: number) => (
                        <li key={i} className="flex gap-3"><span className="text-gray-400 mt-1">•</span><span className="text-gray-700">{req}</span></li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "curriculum" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <div className="bg-white p-6 rounded-xl shadow-sm mb-6">
                  <h2 className="text-2xl font-bold mb-2">Course Curriculum</h2>
                  <p className="text-gray-600">
                    {curriculum.reduce((a, s) => a + s.lectures, 0)} lectures
                    {duration && ` • ${duration}`}
                  </p>
                  {!isEnrolled && (
                    <p className="text-sm text-blue-600 mt-2 flex items-center gap-1">
                      <Lock size={14} /> Enroll in this course to unlock all videos
                    </p>
                  )}
                </div>
                {curriculum.length === 0 && (
                  <div className="bg-white p-8 rounded-xl shadow-sm text-center text-gray-500">
                    Curriculum details not available yet.
                  </div>
                )}
                {curriculum.map((section, i) => (
                  <div key={i} className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="bg-gray-50 p-4 border-b flex justify-between items-center">
                      <h3 className="font-semibold text-lg">{section.section}</h3>
                      <span className="text-sm text-gray-600">{section.lectures} lectures{section.duration ? ` • ${section.duration}` : ""}</span>
                    </div>
                    <div className="p-4 space-y-2">
                      {section.lessons.map((lesson, li) => {
                        const canPlay = (isEnrolled || lesson.isFree) && !!lesson.videoUrl;
                        return (
                          <button
                            key={lesson.id || li}
                            type="button"
                            onClick={() => {
                              if (!lesson.videoUrl) { toast.info("No video uploaded for this lecture yet."); return; }
                              if (!canPlay) { toast.error("Enroll in this course to watch this video."); return; }
                              setPlayingLesson({ id: lesson.id, title: lesson.title, videoUrl: lesson.videoUrl });
                            }}
                            className="w-full flex items-center gap-3 py-2 hover:bg-gray-50 rounded px-2 transition-colors text-left"
                          >
                            {canPlay ? (
                              <Play size={16} className="text-blue-600 flex-shrink-0" />
                            ) : (
                              <Lock size={16} className="text-gray-400 flex-shrink-0" />
                            )}
                            <span className={`flex-1 ${canPlay ? "text-gray-900" : "text-gray-500"}`}>{lesson.title}</span>
                            {lesson.isFree && <span className="text-xs font-semibold text-green-600">Preview</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === "instructor" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-8 rounded-xl shadow-sm">
                <h2 className="text-2xl font-bold mb-6">About the Instructor</h2>
                <div className="flex items-start gap-6 mb-6">
                  {renderInstructorAvatar("w-24 h-24", "text-2xl")}
                  <div>
                    <h3 className="text-xl font-bold mb-1">{instructorName}</h3>
                    {instructorObj?.bio && <p className="text-gray-600 mb-4">{instructorObj.bio}</p>}
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-2"><Star className="fill-yellow-400 text-yellow-400" size={16} /><span>{Number(instructorObj?.rating || 0).toFixed(1)} Rating</span></div>
                      <div className="flex items-center gap-2"><Users size={16} /><span>{Number(instructorObj?.totalStudents || 0).toLocaleString()} Students</span></div>
                      <div className="flex items-center gap-2"><BookOpen size={16} /><span>Instructor</span></div>
                    </div>
                  </div>
                </div>
                {instructorObj?.bio && <p className="text-gray-700 leading-relaxed">{instructorObj.bio}</p>}
              </motion.div>
            )}

            {activeTab === "reviews" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="bg-white p-8 rounded-xl shadow-sm">
                  <h2 className="text-2xl font-bold mb-6">Student Reviews</h2>
                  <div className="flex items-center gap-8 mb-8 flex-wrap">
                    <div className="text-center">
                      <div className="text-5xl font-bold mb-2">{rating}</div>
                      <div className="flex items-center justify-center gap-1 mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={20} className={i < Math.round(Number(rating)) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"} />
                        ))}
                      </div>
                      <p className="text-gray-600">{totalRatings} rating{totalRatings !== 1 ? "s" : ""}</p>
                    </div>
                    <div className="flex-1 min-w-[220px]">
                      {[5,4,3,2,1].map(stars => {
                        const count = reviews.filter(r => Math.round(Number(r.rating)) === stars).length;
                        const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
                        return (
                          <div key={stars} className="flex items-center gap-3 mb-2">
                            <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div className="h-full bg-yellow-400" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-sm text-gray-600">{stars} stars</span>
                            <span className="text-xs text-gray-400">({count})</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Write a review — only enrolled students who haven't already reviewed can submit one */}
                {user && isEnrolled && !myReview && (
                  <div className="bg-white p-6 rounded-xl shadow-sm">
                    <h3 className="font-semibold text-lg mb-3">Rate this course</h3>
                    <div className="flex items-center gap-1 mb-4">
                      {[1,2,3,4,5].map(star => (
                        <button key={star} type="button" onClick={() => setReviewRating(star)} className="p-0.5">
                          <Star size={26} className={star <= reviewRating ? "fill-yellow-400 text-yellow-400" : "text-gray-300 hover:text-yellow-300"} />
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={reviewComment}
                      onChange={e => setReviewComment(e.target.value)}
                      placeholder="Share your experience with this course (optional)"
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={handleSubmitReview}
                      disabled={submittingReview}
                      className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-60"
                    >
                      {submittingReview ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send size={16} />}
                      Submit Review
                    </button>
                  </div>
                )}
                {user && !isEnrolled && (
                  <div className="bg-white p-6 rounded-xl shadow-sm text-sm text-gray-500">
                    Enroll in this course to leave a rating and review.
                  </div>
                )}
                {user && isEnrolled && myReview && (
                  <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-sm text-blue-700">
                    You've already reviewed this course. Thanks for your feedback!
                  </div>
                )}

                {reviewsLoading ? (
                  <div className="flex justify-center py-10">
                    <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="bg-white p-8 rounded-xl shadow-sm text-center text-gray-500">
                    No reviews yet. Be the first to review this course!
                  </div>
                ) : (
                  reviews.map((r: any) => (
                    <div key={r.id} className="bg-white p-6 rounded-xl shadow-sm">
                      <div className="flex items-start gap-4">
                        {r.user?.avatar ? (
                          <img src={r.user.avatar} alt={r.user?.firstName || "Reviewer"} className="w-12 h-12 rounded-full object-cover" />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                            {r.user?.firstName?.[0] || "S"}
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold">{r.user ? `${r.user.firstName} ${r.user.lastName}` : "Student"}</h4>
                            <span className="text-sm text-gray-500">{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ""}</span>
                          </div>
                          <div className="flex gap-1 mb-3">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} size={16} className={i < Number(r.rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"} />
                            ))}
                          </div>
                          {r.comment && <p className="text-gray-700">{r.comment}</p>}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </motion.div>
            )}
          </div>
          <div className="hidden lg:block" />
        </div>
      </div>

      {/* Video player modal — FIXED: there was previously no way at all to
          actually watch a lesson's uploaded video. */}
      <AnimatePresence>
        {playingLesson && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 p-4"
            onClick={e => e.target === e.currentTarget && setPlayingLesson(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-black rounded-xl overflow-hidden w-full max-w-3xl"
            >
              <div className="flex justify-between items-center p-3 bg-gray-900 text-white">
                <p className="font-medium truncate pr-4">{playingLesson.title}</p>
                <button onClick={() => setPlayingLesson(null)} className="p-1 hover:bg-white/10 rounded-lg">
                  <X size={20} />
                </button>
              </div>
              <video
                key={playingLesson.videoUrl}
                src={playingLesson.videoUrl}
                controls
                autoPlay
                onEnded={handleVideoEnded}
                className="w-full max-h-[70vh] bg-black"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}