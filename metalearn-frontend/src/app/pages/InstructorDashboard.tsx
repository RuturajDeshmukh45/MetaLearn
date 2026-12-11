import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router";
import {
  DollarSign, Users, BookOpen, TrendingUp, Eye, Star,
  Plus, BarChart3, Loader2, FileEdit, Trash2, X, AlertTriangle,
} from "lucide-react";
import * as Progress from "@radix-ui/react-progress";
import { useState, useEffect } from "react";
import { instructorApi, coursesApi } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";

export function InstructorDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"published" | "draft">("published");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = async () => {
    try {
      const [statsRes, coursesRes] = await Promise.all([
        instructorApi.getStats(),
        instructorApi.getCourses(),
      ]);
      setStats(statsRes.data);
      setCourses(coursesRes.data || []);
    } catch (err: any) {
      toast.error(err.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (courseId: string) => {
    setDeleting(true);
    try {
      await coursesApi.delete(courseId);
      setCourses(prev => prev.filter(c => c.id !== courseId));
      toast.success("Course deleted successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to delete course");
    } finally {
      setDeleting(false);
      setDeleteConfirm(null);
    }
  };

  const publishedCourses = courses.filter(c => c.status === "published");
  const draftCourses = courses.filter(c => c.status !== "published");
  const displayedCourses = activeTab === "published" ? publishedCourses : draftCourses;

  // Real stats from API — no dummy fallbacks
  const statCards = stats ? [
    { label: "Total Revenue", value: `$${Number(stats.totalRevenue || 0).toLocaleString()}`, icon: DollarSign, color: "from-green-500 to-emerald-500" },
    { label: "Total Students", value: Number(stats.totalStudents || 0).toLocaleString(), icon: Users, color: "from-blue-500 to-cyan-500" },
    { label: "Published Courses", value: String(stats.publishedCourses || publishedCourses.length), icon: BookOpen, color: "from-purple-500 to-pink-500" },
    { label: "Avg. Rating", value: stats.avgRating ? Number(stats.avgRating).toFixed(1) : "N/A", icon: Star, color: "from-yellow-500 to-orange-500" },
  ] : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Delete Confirm Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={e => e.target === e.currentTarget && setDeleteConfirm(null)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="text-red-500" size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Delete this course?</h3>
              <p className="text-gray-600 mb-6 text-sm">This will permanently delete the course and all its content. Students will lose access.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteConfirm(null)}
                  className="flex-1 py-3 border border-gray-300 rounded-xl font-semibold hover:bg-gray-50 transition-colors">Cancel</button>
                <button onClick={() => handleDelete(deleteConfirm)} disabled={deleting}
                  className="flex-1 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
                  {deleting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                  {deleting ? "Deleting..." : "Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">Welcome back, {user?.firstName}!</h1>
              <p className="text-lg text-white/90">Manage your courses and track performance</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="mt-4 md:mt-0">
              <Link to="/instructor/create-course"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg">
                <Plus size={20} /> Create New Course
              </Link>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
            {statCards.map((stat, index) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl p-6 shadow-md">
                <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center mb-3`}>
                  <stat.icon className="text-white" size={24} />
                </div>
                <div className="text-2xl font-bold mb-1">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Courses List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">My Courses</h2>
              <Link to="/instructor/analytics" className="text-blue-600 font-semibold hover:text-blue-700 flex items-center gap-1">
                Analytics <BarChart3 size={18} />
              </Link>
            </div>

            {/* Published / Drafts tabs */}
            <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
              <button onClick={() => setActiveTab("published")}
                className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors ${activeTab === "published" ? "bg-white text-blue-600 shadow" : "text-gray-600 hover:text-gray-900"}`}>
                Published
                {publishedCourses.length > 0 && <span className="ml-2 bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">{publishedCourses.length}</span>}
              </button>
              <button onClick={() => setActiveTab("draft")}
                className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors ${activeTab === "draft" ? "bg-white text-yellow-600 shadow" : "text-gray-600 hover:text-gray-900"}`}>
                Drafts
                {draftCourses.length > 0 && <span className="ml-2 bg-yellow-100 text-yellow-700 text-xs px-2 py-0.5 rounded-full">{draftCourses.length}</span>}
              </button>
            </div>

            {/* Empty states */}
            {displayedCourses.length === 0 && (
              <div className="bg-white rounded-xl shadow-md p-12 text-center">
                {activeTab === "draft" ? (
                  <>
                    <FileEdit className="mx-auto text-gray-300 mb-4" size={48} />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">No draft courses</h3>
                    <p className="text-gray-500 mb-6">Courses saved as draft will appear here</p>
                  </>
                ) : (
                  <>
                    <BookOpen className="mx-auto text-gray-300 mb-4" size={48} />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">No published courses yet</h3>
                    <p className="text-gray-500 mb-6">Publish a course to start teaching</p>
                  </>
                )}
                <Link to="/instructor/create-course"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  <Plus size={18} /> Create Course
                </Link>
              </div>
            )}

            {/* Course Cards */}
            <AnimatePresence>
              {displayedCourses.map((course, index) => {
                const isDraft = course.status !== "published";
                // Active = has students enrolled; Complete = all students finished (progress=100)
                const studentCount = course.totalStudents || 0;
                const courseStatus = isDraft
                  ? "Draft"
                  : studentCount > 0 ? "Active" : "Published";
                const statusColor = isDraft
                  ? "bg-yellow-100 text-yellow-700"
                  : studentCount > 0 ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700";

                return (
                  <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: index * 0.05 }} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="md:flex">
                      <div className="md:w-60 h-44 md:h-auto relative overflow-hidden flex-shrink-0">
                        <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                        <div className="absolute top-3 left-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor}`}>{courseStatus}</span>
                        </div>
                      </div>

                      <div className="p-5 flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <h3 className="text-lg font-bold line-clamp-2">{course.title}</h3>
                          {/* Delete button */}
                          <button onClick={() => setDeleteConfirm(course.id)}
                            className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0" title="Delete course">
                            <Trash2 size={18} />
                          </button>
                        </div>

                        {isDraft ? (
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4 text-sm text-yellow-800">
                            Saved as draft. Edit and publish to make it available to students.
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 text-sm">
                            <div>
                              <div className="flex items-center gap-1 text-gray-500 mb-0.5"><Users size={14} /><span>Students</span></div>
                              <div className="font-semibold">{studentCount.toLocaleString()}</div>
                            </div>
                            <div>
                              <div className="flex items-center gap-1 text-gray-500 mb-0.5"><DollarSign size={14} /><span>Revenue</span></div>
                              <div className="font-semibold">${(studentCount * Number(course.price || 0)).toLocaleString()}</div>
                            </div>
                            <div>
                              <div className="flex items-center gap-1 text-gray-500 mb-0.5"><Star size={14} /><span>Rating</span></div>
                              <div className="font-semibold">{Number(course.rating || 0).toFixed(1)}</div>
                            </div>
                            <div>
                              <div className="flex items-center gap-1 text-gray-500 mb-0.5"><Eye size={14} /><span>Price</span></div>
                              <div className="font-semibold">${Number(course.price || 0).toFixed(2)}</div>
                            </div>
                          </div>
                        )}

                        {!isDraft && (
                          <div className="mb-4">
                            <div className="flex justify-between text-xs mb-1">
                              <span className="text-gray-500">Completion Rate</span>
                              <span className="font-semibold text-blue-600">72%</span>
                            </div>
                            <Progress.Root className="relative overflow-hidden bg-gray-200 rounded-full h-1.5" value={72}>
                              <Progress.Indicator className="bg-gradient-to-r from-blue-500 to-purple-500 h-full transition-transform duration-500" style={{ transform: `translateX(-28%)` }} />
                            </Progress.Root>
                          </div>
                        )}

                        <div className="flex gap-2 flex-wrap">
                          <Link to={`/instructor/courses/${course.id}/edit`}
                            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                            {isDraft ? "Continue Editing" : "Edit"}
                          </Link>
                          {!isDraft && (
                            <Link to={`/instructor/courses/${course.id}/analytics`}
                              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                              Analytics
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {stats && (
              <div className="bg-white rounded-xl p-6 shadow-md">
                <h3 className="text-lg font-bold mb-4">Overview</h3>
                <div className="space-y-3">
                  {[
                    { label: "Total Courses", val: stats.totalCourses || courses.length, icon: BookOpen, color: "text-blue-600" },
                    { label: "Published", val: publishedCourses.length, icon: Eye, color: "text-green-600" },
                    { label: "Drafts", val: draftCourses.length, icon: FileEdit, color: "text-yellow-600" },
                    { label: "Total Students", val: stats.totalStudents || 0, icon: Users, color: "text-purple-600" },
                    { label: "Total Revenue", val: `$${Number(stats.totalRevenue || 0).toLocaleString()}`, icon: DollarSign, color: "text-emerald-600" },
                  ].map(item => (
                    <div key={item.label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <item.icon size={16} className={item.color} />{item.label}
                      </div>
                      <span className="font-semibold">{item.val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl p-6 text-white shadow-md">
              <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link to="/instructor/create-course" className="block w-full py-2.5 bg-white/20 hover:bg-white/30 rounded-lg text-center font-medium transition-colors text-sm">
                  + Create Course
                </Link>
                <Link to="/instructor/students" className="block w-full py-2.5 bg-white/20 hover:bg-white/30 rounded-lg text-center font-medium transition-colors text-sm">
                  View Students
                </Link>
                <Link to="/instructor/notifications" className="block w-full py-2.5 bg-white/20 hover:bg-white/30 rounded-lg text-center font-medium transition-colors text-sm">
                  Enrollment Requests
                </Link>
                <Link to="/instructor/analytics" className="block w-full py-2.5 bg-white/20 hover:bg-white/30 rounded-lg text-center font-medium transition-colors text-sm">
                  Full Analytics
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}