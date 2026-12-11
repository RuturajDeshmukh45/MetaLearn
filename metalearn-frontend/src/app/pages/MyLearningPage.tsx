import { motion, AnimatePresence } from "motion/react";
import { Play, Clock, CheckCircle2, TrendingUp, Award, BookOpen, Loader2, Trash2, AlertTriangle } from "lucide-react";
import { Link } from "react-router";
import * as Progress from "@radix-ui/react-progress";
import { useState, useEffect } from "react";
import { enrollmentsApi } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";

export function MyLearningPage() {
  const { user, isAuthenticated } = useAuth();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return; }
    fetchEnrollments();
  }, [isAuthenticated]);

  const fetchEnrollments = () => {
    setLoading(true);
    enrollmentsApi.getMy()
      .then((res: any) => setEnrollments(res.data || []))
      .catch((err: any) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  // Permanently delete enrollment — calls backend DELETE so it won't reappear
  const handleDelete = async (enrollmentId: string) => {
    setDeleting(true);
    try {
      await enrollmentsApi.delete(enrollmentId);
      // Only remove from local state once the backend confirms deletion —
      // FIXED: previously this also removed the course from local state
      // inside the catch block, which made the UI show "removed" even when
      // the backend request had actually failed. Combined with the missing
      // EnrollmentRepository.delete() implementation, the course was never
      // really deleted, so it reappeared after navigating away and back.
      setEnrollments(prev => prev.filter(e => e.id !== enrollmentId));
      toast.success("Course removed from My Learning");
    } catch (err: any) {
      toast.error(err.message || "Failed to remove course. Please try again.");
    } finally {
      setDeleting(false);
      setDeleteConfirmId(null);
    }
  };

  const filtered = enrollments.filter(e => {
    if (filter === "inprogress") return e.status === "active" && e.progress < 100;
    if (filter === "completed") return e.status === "completed" || e.progress === 100;
    return true;
  });

  const completedCount = enrollments.filter(e => e.status === "completed").length;

  const achievements = [
    { title: "First Course", description: "Enrolled in your first course", earned: enrollments.length >= 1 },
    { title: "Quick Learner", description: "Enrolled in 3+ courses", earned: enrollments.length >= 3 },
    { title: "Dedicated", description: "Completed a course", earned: completedCount >= 1 },
    { title: "Master", description: "Completed 3+ courses", earned: completedCount >= 3 },
  ];

  const stats = [
    { label: "Courses Enrolled", value: enrollments.length.toString(), icon: BookOpen, color: "from-blue-500 to-cyan-500" },
    { label: "Courses Completed", value: completedCount.toString(), icon: Award, color: "from-purple-500 to-pink-500" },
    { label: "Total Learning Hours", value: enrollments.length > 0 ? `${enrollments.length * 12}h` : "0h", icon: Clock, color: "from-orange-500 to-red-500" },
    { label: "Avg. Progress", value: enrollments.length > 0 ? `${Math.round(enrollments.reduce((s, e) => s + e.progress, 0) / enrollments.length)}%` : "0%", icon: TrendingUp, color: "from-green-500 to-emerald-500" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Delete Confirm Popup ── */}
      <AnimatePresence>
        {deleteConfirmId && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={e => e.target === e.currentTarget && !deleting && setDeleteConfirmId(null)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.85, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl p-7 max-w-sm w-full mx-4 text-center"
            >
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="text-red-500" size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Remove this course?</h3>
              <p className="text-gray-500 text-sm mb-6">
                This will permanently remove the course from your learning list. Your progress will be lost.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  disabled={deleting}
                  className="flex-1 py-2.5 border border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirmId)}
                  disabled={deleting}
                  className="flex-1 py-2.5 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {deleting
                    ? <><Loader2 size={16} className="animate-spin" /> Removing...</>
                    : <><Trash2 size={16} /> Remove</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-bold mb-4">
            My Learning
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-lg md:text-xl text-white/90">
            {isAuthenticated ? `Welcome back, ${user?.firstName}! Track your progress.` : "Sign in to track your learning journey."}
          </motion.p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="bg-white rounded-xl p-6 shadow-md">
              <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center mb-3`}>
                <stat.icon className="text-white" size={24} />
              </div>
              <div className="text-2xl font-bold mb-1">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {!isAuthenticated ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <BookOpen className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">Sign in to view your courses</h3>
            <p className="text-gray-500">Create an account or log in to start learning.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Continue Learning</h2>
                <select value={filter} onChange={e => setFilter(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="all">All Courses</option>
                  <option value="inprogress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              {filtered.length === 0 ? (
                <div className="bg-white rounded-xl shadow-md p-12 text-center">
                  <BookOpen className="mx-auto text-gray-300 mb-4" size={48} />
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">No courses yet</h3>
                  <p className="text-gray-500 mb-6">Explore our catalog and enroll in a course!</p>
                  <Link to="/courses" className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                    Browse Courses
                  </Link>
                </div>
              ) : (
                <AnimatePresence>
                  {filtered.map((enrollment, index) => {
                    const course = enrollment.course;
                    const instructor = course?.instructor;
                    const instructorName = instructor ? `${instructor.firstName} ${instructor.lastName}` : "Instructor";
                    const isCompleted = enrollment.status === "completed" || enrollment.progress === 100;
                    return (
                      <motion.div
                        key={enrollment.id}
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -40, height: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                      >
                        <div className="md:flex">
                          <div className="md:w-72 h-48 md:h-auto relative overflow-hidden group flex-shrink-0">
                            <img src={course?.thumbnail} alt={course?.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                            {!isCompleted && (
                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Link to={`/courses/${course?.id}`} className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg flex items-center gap-2 hover:bg-gray-100 transition-colors">
                                  <Play size={20} /> Continue Learning
                                </Link>
                              </div>
                            )}
                            {isCompleted && (
                              <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full flex items-center gap-2">
                                <CheckCircle2 size={16} />
                                <span className="text-sm font-semibold">Completed</span>
                              </div>
                            )}
                          </div>
                          <div className="p-6 flex-1">
                            <div className="flex items-start justify-between gap-3 mb-1">
                              <h3 className="text-xl font-bold hover:text-blue-600 transition-colors">
                                <Link to={`/courses/${course?.id}`}>{course?.title}</Link>
                              </h3>
                              {/* Remove button */}
                              <button
                                onClick={() => setDeleteConfirmId(enrollment.id)}
                                className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                                title="Remove course"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                            <p className="text-gray-600 mb-4">{instructorName}</p>
                            <div className="mb-4">
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-sm text-gray-600">{enrollment.completedLessons?.length || 0} of {course?.totalLessons || 0} lessons completed</span>
                                <span className="text-sm font-semibold text-blue-600">{enrollment.progress}%</span>
                              </div>
                              <Progress.Root className="relative overflow-hidden bg-gray-200 rounded-full h-2" value={enrollment.progress}>
                                <Progress.Indicator
                                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-full transition-transform duration-500 ease-out"
                                  style={{ transform: `translateX(-${100 - enrollment.progress}%)` }}
                                />
                              </Progress.Root>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-gray-600">
                                <Clock size={16} />
                                <span className="text-sm">Enrolled {new Date(enrollment.enrolledAt).toLocaleDateString()}</span>
                              </div>
                              {!isCompleted && (
                                <Link to={`/courses/${course?.id}`} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                                  Continue
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <div className="bg-white rounded-xl p-6 shadow-md">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Award className="text-yellow-500" /> Achievements
                </h3>
                <div className="space-y-4">
                  {achievements.map((a, i) => (
                    <motion.div key={a.title} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                      className={`flex gap-3 p-3 rounded-lg border-2 ${a.earned ? "border-yellow-400 bg-yellow-50" : "border-gray-200 bg-gray-50 opacity-60"}`}>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${a.earned ? "bg-gradient-to-br from-yellow-400 to-orange-500" : "bg-gray-300"}`}>
                        <Award className={a.earned ? "text-white" : "text-gray-500"} size={20} />
                      </div>
                      <div>
                        <h4 className="font-semibold mb-1">{a.title}</h4>
                        <p className="text-sm text-gray-600">{a.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl p-6 text-white shadow-md">
                <h3 className="text-xl font-bold mb-4">Keep Learning!</h3>
                <p className="text-sm text-white/80 mb-4">Explore new courses and expand your skills.</p>
                <Link to="/courses" className="block w-full py-3 bg-white text-blue-600 font-semibold rounded-lg text-center hover:bg-gray-100 transition-colors">
                  Browse Courses
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}