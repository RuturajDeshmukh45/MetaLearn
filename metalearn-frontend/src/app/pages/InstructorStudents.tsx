import { motion, AnimatePresence } from "motion/react";
import { Users, Search, Mail, BookOpen, Clock, TrendingUp, Loader2, Filter } from "lucide-react";
import { useState, useEffect } from "react";
import { instructorApi } from "../lib/api";
import { toast } from "sonner";

export function InstructorStudents() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);

  useEffect(() => {
    instructorApi.getStudents()
      .then((res: any) => setStudents(res.data || []))
      .catch((err: any) => toast.error(err.message || "Failed to load students"))
      .finally(() => setLoading(false));
  }, []);

  // Get unique courses from enrollments
  const courseNames = [...new Set(
    students.flatMap((s: any) => s.enrollments?.map((e: any) => e.course?.title).filter(Boolean) || [])
  )] as string[];

  const filtered = students.filter((s: any) => {
    const name = `${s.firstName} ${s.lastName}`.toLowerCase();
    const email = (s.email || "").toLowerCase();
    const matchSearch = !search || name.includes(search.toLowerCase()) || email.includes(search.toLowerCase());
    const matchCourse = courseFilter === "all" || s.enrollments?.some((e: any) => e.course?.title === courseFilter);
    return matchSearch && matchCourse;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Student Detail Popup */}
      <AnimatePresence>
        {selectedStudent && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={e => e.target === e.currentTarget && setSelectedStudent(null)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full mx-4 max-h-[85vh] overflow-y-auto">
              <div className="flex items-start gap-4 mb-6">
                {selectedStudent.avatar ? (
                  <img src={selectedStudent.avatar} alt={selectedStudent.firstName} className="w-20 h-20 rounded-full object-cover flex-shrink-0 shadow" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0 shadow">
                    {selectedStudent.firstName?.[0]}{selectedStudent.lastName?.[0]}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-bold">{selectedStudent.firstName} {selectedStudent.lastName}</h3>
                  <p className="text-gray-500 text-sm">{selectedStudent.email}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">Student</span>
                </div>
                <button onClick={() => setSelectedStudent(null)} className="text-gray-400 hover:text-gray-600 text-2xl font-light leading-none">&times;</button>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-6">
                {[
                  { label: "Courses", val: selectedStudent.enrollments?.length || 0, icon: BookOpen },
                  { label: "Completed", val: selectedStudent.enrollments?.filter((e: any) => e.status === "completed").length || 0, icon: TrendingUp },
                  { label: "Avg Progress", val: `${Math.round((selectedStudent.enrollments || []).reduce((s: number, e: any) => s + (e.progress || 0), 0) / Math.max(selectedStudent.enrollments?.length || 1, 1))}%`, icon: Clock },
                ].map(stat => (
                  <div key={stat.label} className="bg-gray-50 rounded-xl p-3 text-center">
                    <stat.icon className="mx-auto text-blue-500 mb-1" size={18} />
                    <div className="text-lg font-bold">{stat.val}</div>
                    <div className="text-xs text-gray-500">{stat.label}</div>
                  </div>
                ))}
              </div>

              {selectedStudent.enrollments?.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3">Enrolled Courses</h4>
                  <div className="space-y-3">
                    {selectedStudent.enrollments.map((enr: any, i: number) => (
                      <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        {enr.course?.thumbnail && (
                          <img src={enr.course.thumbnail} alt={enr.course.title} className="w-12 h-10 object-cover rounded-lg flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{enr.course?.title || "Course"}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${enr.progress || 0}%` }} />
                            </div>
                            <span className="text-xs text-gray-500 flex-shrink-0">{enr.progress || 0}%</span>
                          </div>
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${enr.status === "completed" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>
                          {enr.status === "completed" ? "Done" : "Active"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <a href={`mailto:${selectedStudent.email}`}
                className="mt-6 flex items-center justify-center gap-2 w-full py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors">
                <Mail size={18} /> Send Email
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3"><Users size={36} /> My Students</h1>
            <p className="text-lg text-white/90">{students.length} student{students.length !== 1 ? "s" : ""} enrolled in your courses</p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search students by name or email..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          {courseNames.length > 0 && (
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-gray-400" />
              <select value={courseFilter} onChange={e => setCourseFilter(e.target.value)}
                className="px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm">
                <option value="all">All Courses</option>
                {courseNames.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          )}
        </div>

        {students.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-16 text-center">
            <Users className="mx-auto text-gray-300 mb-4" size={64} />
            <h3 className="text-2xl font-bold text-gray-600 mb-2">No students yet</h3>
            <p className="text-gray-500">Students who enroll in your courses will appear here</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <Search className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="text-lg font-semibold text-gray-600">No students match your search</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.map((student: any, index: number) => {
              const enrollCount = student.enrollments?.length || 0;
              const completedCount = student.enrollments?.filter((e: any) => e.status === "completed").length || 0;
              const avgProgress = enrollCount > 0
                ? Math.round(student.enrollments.reduce((s: number, e: any) => s + (e.progress || 0), 0) / enrollCount)
                : 0;

              return (
                <motion.div key={student.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
                  className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group"
                  onClick={() => setSelectedStudent(student)}>
                  <div className="h-16 bg-gradient-to-r from-blue-400 to-purple-500 relative">
                    <div className="absolute -bottom-8 left-5">
                      {student.avatar ? (
                        <img src={student.avatar} alt={`${student.firstName} ${student.lastName}`}
                          className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md group-hover:scale-105 transition-transform" />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 border-4 border-white shadow-md flex items-center justify-center text-white text-xl font-bold group-hover:scale-105 transition-transform">
                          {student.firstName?.[0]}{student.lastName?.[0]}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-10 px-5 pb-5">
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {student.firstName} {student.lastName}
                    </h3>
                    <p className="text-sm text-gray-500 mb-4 truncate">{student.email}</p>

                    <div className="grid grid-cols-3 gap-2 mb-4">
                      {[
                        { label: "Courses", val: enrollCount, color: "text-blue-600" },
                        { label: "Completed", val: completedCount, color: "text-green-600" },
                        { label: "Avg Progress", val: `${avgProgress}%`, color: "text-purple-600" },
                      ].map(stat => (
                        <div key={stat.label} className="text-center">
                          <div className={`text-lg font-bold ${stat.color}`}>{stat.val}</div>
                          <div className="text-xs text-gray-500">{stat.label}</div>
                        </div>
                      ))}
                    </div>

                    {/* Progress bar */}
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-500">Avg Progress</span>
                        <span className="font-medium">{avgProgress}%</span>
                      </div>
                      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500" style={{ width: `${avgProgress}%` }} />
                      </div>
                    </div>

                    {/* Enrolled courses tags */}
                    {student.enrollments?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {student.enrollments.slice(0, 2).map((e: any, i: number) => (
                          <span key={i} className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full truncate max-w-[120px]">
                            {e.course?.title || "Course"}
                          </span>
                        ))}
                        {student.enrollments.length > 2 && (
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">+{student.enrollments.length - 2} more</span>
                        )}
                      </div>
                    )}

                    <button className="mt-4 w-full py-2 bg-blue-50 text-blue-600 font-semibold rounded-lg hover:bg-blue-100 transition-colors text-sm">
                      View Details
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}