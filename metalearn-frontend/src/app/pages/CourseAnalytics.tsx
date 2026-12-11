import { useParams } from "react-router";
import { motion } from "motion/react";
import {
  Users,
  DollarSign,
  TrendingUp,
  Star,
  Clock,
  Award,
  PlayCircle,
  CheckCircle2,
} from "lucide-react";
import * as Progress from "@radix-ui/react-progress";

export function CourseAnalytics() {
  const { courseId } = useParams();

  const courseData = {
    title: "Complete Web Development Bootcamp",
    totalStudents: 1250,
    activeStudents: 890,
    completedStudents: 312,
    totalRevenue: 8950,
    avgRating: 4.8,
    totalReviews: 456,
    completionRate: 72,
    avgWatchTime: "28.5 hours",
  };

  const enrolledStudents = [
    {
      id: 1,
      name: "John Smith",
      email: "john@example.com",
      avatar: "https://i.pravatar.cc/150?img=1",
      progress: 85,
      enrolledDate: "Jan 15, 2026",
      lastActive: "2 hours ago",
      completedLectures: 132,
      totalLectures: 156,
      status: "Active",
    },
    {
      id: 2,
      name: "Sarah Johnson",
      email: "sarah@example.com",
      avatar: "https://i.pravatar.cc/150?img=2",
      progress: 100,
      enrolledDate: "Dec 28, 2025",
      lastActive: "1 day ago",
      completedLectures: 156,
      totalLectures: 156,
      status: "Completed",
    },
    {
      id: 3,
      name: "Michael Chen",
      email: "michael@example.com",
      avatar: "https://i.pravatar.cc/150?img=3",
      progress: 45,
      enrolledDate: "Feb 1, 2026",
      lastActive: "3 hours ago",
      completedLectures: 70,
      totalLectures: 156,
      status: "Active",
    },
    {
      id: 4,
      name: "Emily Davis",
      email: "emily@example.com",
      avatar: "https://i.pravatar.cc/150?img=4",
      progress: 62,
      enrolledDate: "Jan 20, 2026",
      lastActive: "5 hours ago",
      completedLectures: 97,
      totalLectures: 156,
      status: "Active",
    },
    {
      id: 5,
      name: "David Wilson",
      email: "david@example.com",
      avatar: "https://i.pravatar.cc/150?img=5",
      progress: 100,
      enrolledDate: "Nov 10, 2025",
      lastActive: "1 week ago",
      completedLectures: 156,
      totalLectures: 156,
      status: "Completed",
    },
    {
      id: 6,
      name: "Lisa Anderson",
      email: "lisa@example.com",
      avatar: "https://i.pravatar.cc/150?img=6",
      progress: 28,
      enrolledDate: "Feb 10, 2026",
      lastActive: "1 day ago",
      completedLectures: 44,
      totalLectures: 156,
      status: "Active",
    },
    {
      id: 7,
      name: "Robert Taylor",
      email: "robert@example.com",
      avatar: "https://i.pravatar.cc/150?img=7",
      progress: 91,
      enrolledDate: "Dec 15, 2025",
      lastActive: "4 hours ago",
      completedLectures: 142,
      totalLectures: 156,
      status: "Active",
    },
    {
      id: 8,
      name: "Jennifer Martinez",
      email: "jennifer@example.com",
      avatar: "https://i.pravatar.cc/150?img=8",
      progress: 100,
      enrolledDate: "Oct 5, 2025",
      lastActive: "3 days ago",
      completedLectures: 156,
      totalLectures: 156,
      status: "Completed",
    },
  ];

  const revenueByMonth = [
    { month: "Oct", revenue: 1200 },
    { month: "Nov", revenue: 1450 },
    { month: "Dec", revenue: 1680 },
    { month: "Jan", revenue: 1920 },
    { month: "Feb", revenue: 2100 },
    { month: "Mar", revenue: 2300 },
  ];

  const maxRevenue = Math.max(...revenueByMonth.map((m) => m.revenue));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">{courseData.title}</h1>
            <p className="text-lg text-white/90">Course Analytics & Student Progress</p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-6 shadow-md"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center mb-3">
              <Users className="text-white" size={24} />
            </div>
            <div className="text-2xl font-bold mb-1">{courseData.totalStudents}</div>
            <div className="text-sm text-gray-600">Total Students</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl p-6 shadow-md"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center mb-3">
              <DollarSign className="text-white" size={24} />
            </div>
            <div className="text-2xl font-bold mb-1">${courseData.totalRevenue.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Total Revenue</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-6 shadow-md"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center mb-3">
              <Star className="text-white" size={24} />
            </div>
            <div className="text-2xl font-bold mb-1">{courseData.avgRating}</div>
            <div className="text-sm text-gray-600">Average Rating</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl p-6 shadow-md"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mb-3">
              <Award className="text-white" size={24} />
            </div>
            <div className="text-2xl font-bold mb-1">{courseData.completionRate}%</div>
            <div className="text-sm text-gray-600">Completion Rate</div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Revenue Chart */}
            <div className="bg-white rounded-xl p-6 shadow-md">
              <h2 className="text-xl font-bold mb-6">Revenue Trend</h2>
              <div className="h-64 flex items-end justify-between gap-4">
                {revenueByMonth.map((data, index) => (
                  <div key={data.month} className="flex-1 flex flex-col items-center">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${(data.revenue / maxRevenue) * 100}%` }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="w-full bg-gradient-to-t from-blue-500 to-purple-500 rounded-t-lg relative group"
                    >
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
                        ${data.revenue}
                      </div>
                    </motion.div>
                    <div className="text-sm text-gray-600 mt-2">{data.month}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Student List */}
            <div className="bg-white rounded-xl p-6 shadow-md">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Enrolled Students</h2>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-gray-600">
                    Active: <span className="font-semibold text-blue-600">{courseData.activeStudents}</span>
                  </span>
                  <span className="text-gray-600">
                    Completed: <span className="font-semibold text-green-600">{courseData.completedStudents}</span>
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Student
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Progress
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Enrolled
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Last Active
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {enrolledStudents.map((student, index) => (
                      <motion.tr
                        key={student.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={student.avatar}
                              alt={student.name}
                              className="w-10 h-10 rounded-full"
                            />
                            <div>
                              <div className="font-semibold">{student.name}</div>
                              <div className="text-sm text-gray-600">{student.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="w-32">
                            <div className="flex justify-between text-xs mb-1">
                              <span>{student.progress}%</span>
                              <span className="text-gray-500">
                                {student.completedLectures}/{student.totalLectures}
                              </span>
                            </div>
                            <Progress.Root
                              className="relative overflow-hidden bg-gray-200 rounded-full h-2"
                              value={student.progress}
                            >
                              <Progress.Indicator
                                className={`h-full transition-transform duration-500 ${
                                  student.progress === 100
                                    ? "bg-green-500"
                                    : "bg-gradient-to-r from-blue-500 to-purple-500"
                                }`}
                                style={{ transform: `translateX(-${100 - student.progress}%)` }}
                              />
                            </Progress.Root>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {student.enrolledDate}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {student.lastActive}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                              student.status === "Completed"
                                ? "bg-green-100 text-green-700"
                                : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            {student.status === "Completed" ? (
                              <CheckCircle2 size={14} />
                            ) : (
                              <PlayCircle size={14} />
                            )}
                            {student.status}
                          </span>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Engagement Stats */}
            <div className="bg-white rounded-xl p-6 shadow-md">
              <h3 className="text-lg font-bold mb-4">Engagement Metrics</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Active Students</span>
                  <span className="font-semibold">{courseData.activeStudents}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Completed</span>
                  <span className="font-semibold text-green-600">
                    {courseData.completedStudents}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Avg. Watch Time</span>
                  <span className="font-semibold">{courseData.avgWatchTime}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total Reviews</span>
                  <span className="font-semibold">{courseData.totalReviews}</span>
                </div>
              </div>
            </div>

            {/* Performance */}
            <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl p-6 text-white shadow-md">
              <h3 className="text-lg font-bold mb-4">Performance</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Completion Rate</span>
                    <span className="font-semibold">{courseData.completionRate}%</span>
                  </div>
                  <Progress.Root
                    className="relative overflow-hidden bg-white/20 rounded-full h-2"
                    value={courseData.completionRate}
                  >
                    <Progress.Indicator
                      className="bg-white h-full transition-transform duration-500"
                      style={{ transform: `translateX(-${100 - courseData.completionRate}%)` }}
                    />
                  </Progress.Root>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Student Satisfaction</span>
                    <span className="font-semibold">96%</span>
                  </div>
                  <Progress.Root
                    className="relative overflow-hidden bg-white/20 rounded-full h-2"
                    value={96}
                  >
                    <Progress.Indicator
                      className="bg-white h-full transition-transform duration-500"
                      style={{ transform: `translateX(-${100 - 96}%)` }}
                    />
                  </Progress.Root>
                </div>
              </div>
            </div>

            {/* Top Performers */}
            <div className="bg-white rounded-xl p-6 shadow-md">
              <h3 className="text-lg font-bold mb-4">Top Performers</h3>
              <div className="space-y-3">
                {enrolledStudents
                  .filter((s) => s.progress === 100)
                  .slice(0, 3)
                  .map((student, index) => (
                    <div key={student.id} className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {index + 1}
                      </div>
                      <img
                        src={student.avatar}
                        alt={student.name}
                        className="w-10 h-10 rounded-full"
                      />
                      <div className="flex-1">
                        <div className="font-semibold text-sm">{student.name}</div>
                        <div className="text-xs text-gray-600">100% Complete</div>
                      </div>
                      <Award className="text-yellow-500" size={20} />
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
