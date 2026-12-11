import { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  DollarSign,
  Users,
  TrendingUp,
  Star,
  BookOpen,
  Loader2,
  BarChart3,
} from "lucide-react";
import { instructorApi } from "../lib/api";
import { toast } from "sonner";

// ==========================================
// FIXED: every number on this page used to be hardcoded fake data — a made
// up 9-month revenue chart, a fake "Top Performing Courses" list with
// courses that don't exist in this account, fabricated traffic sources,
// fabricated demographics, and a fabricated "Key Metrics" card (conversion
// rate, refund rate, etc). None of that reflected the instructor's actual
// courses or students.
//
// This page now pulls real numbers from GET /instructor/stats and
// GET /instructor/courses. Anything the backend doesn't actually track yet
// (traffic sources, geographic demographics, day-by-day/month-by-month
// history, refund rate) has been removed entirely rather than replaced
// with more fake numbers — showing nothing is more honest than showing
// invented data.
// ==========================================
export function InstructorAnalytics() {
  const [stats, setStats] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([instructorApi.getStats(), instructorApi.getCourses()])
      .then(([statsRes, coursesRes]: any) => {
        setStats(statsRes.data);
        setCourses(coursesRes.data || []);
      })
      .catch((err: any) => toast.error(err.message || "Failed to load analytics"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  const statCards = [
    { label: "Total Revenue", value: `$${Number(stats?.totalRevenue || 0).toLocaleString()}`, icon: DollarSign, color: "from-green-500 to-emerald-500" },
    { label: "Total Students", value: Number(stats?.totalStudents || 0).toLocaleString(), icon: Users, color: "from-blue-500 to-cyan-500" },
    { label: "Published Courses", value: `${stats?.publishedCourses || 0} / ${stats?.totalCourses || 0}`, icon: BookOpen, color: "from-purple-500 to-pink-500" },
    { label: "Avg. Course Rating", value: Number(stats?.avgRating || 0).toFixed(1), icon: Star, color: "from-orange-500 to-red-500" },
  ];

  // Real per-course revenue, derived from actual enrolled students * price
  const coursesByRevenue = [...courses]
    .map((c: any) => ({
      id: c.id,
      title: c.title,
      revenue: Number(c.totalStudents || 0) * Number(c.price || 0),
      students: Number(c.totalStudents || 0),
      rating: Number(c.rating || 0),
      status: c.status,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const maxRevenue = Math.max(1, ...coursesByRevenue.map(c => c.revenue));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Analytics Overview</h1>
            <p className="text-lg text-white/90">
              Real performance data for your courses
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl p-6 shadow-md"
            >
              <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center mb-3`}>
                <stat.icon className="text-white" size={24} />
              </div>
              <div className="text-2xl font-bold mb-1">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {courses.length === 0 ? (
          <div className="bg-white rounded-xl p-16 shadow-md text-center">
            <BarChart3 className="mx-auto text-gray-300 mb-4" size={56} />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No courses yet</h3>
            <p className="text-gray-500">Create and publish a course to start seeing real analytics here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Revenue by course — real data, not a fabricated month-by-month trend */}
            <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-md">
              <h2 className="text-xl font-bold mb-6">Revenue by Course</h2>
              <div className="space-y-4">
                {coursesByRevenue.map((c, index) => (
                  <motion.div key={c.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-800 truncate pr-4">{c.title}</span>
                      <span className="font-semibold text-gray-900 flex-shrink-0">${c.revenue.toLocaleString()}</span>
                    </div>
                    <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(c.revenue / maxRevenue) * 100}%` }}
                        transition={{ duration: 0.5, delay: index * 0.05 }}
                        className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"
                      />
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                      <span>{c.students} student{c.students !== 1 ? "s" : ""}</span>
                      <span className="flex items-center gap-1"><Star size={12} className="fill-yellow-400 text-yellow-400" /> {c.rating.toFixed(1)}</span>
                      <span className={`px-2 py-0.5 rounded-full ${c.status === "published" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>{c.status}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl p-6 text-white shadow-md">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><TrendingUp size={20} /> Summary</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-white/20">
                    <span className="text-white/80">Best-selling course</span>
                    <span className="font-bold text-right truncate max-w-[140px]">{coursesByRevenue[0]?.title || "—"}</span>
                  </div>
                  <div className="flex items-center justify-between pb-3 border-b border-white/20">
                    <span className="text-white/80">Avg. Revenue / Student</span>
                    <span className="font-bold">
                      ${stats?.totalStudents > 0 ? (Number(stats.totalRevenue) / stats.totalStudents).toFixed(2) : "0.00"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/80">Published / Total Courses</span>
                    <span className="font-bold">{stats?.publishedCourses || 0} / {stats?.totalCourses || 0}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-md">
                <h3 className="text-lg font-bold mb-4">All Courses</h3>
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {coursesByRevenue.map(c => (
                    <div key={c.id} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700 truncate pr-3">{c.title}</span>
                      <span className="text-gray-500 flex-shrink-0">{c.students} students</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}