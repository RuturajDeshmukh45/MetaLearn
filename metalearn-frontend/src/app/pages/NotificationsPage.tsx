import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bell, BookOpen, CheckCircle2, XCircle, Clock, Sparkles } from "lucide-react";
import { Link } from "react-router";
import { notificationsApi } from "../lib/api";
import { useAuth } from "../context/AuthContext";

// ==========================================
// FIXED: There was previously no student-facing notifications page at all.
// When an instructor published a new course, no student ever found out
// about it — CreateCourse.tsx now fires a `new_course` notification, and
// this page (plus the bell icon in the header) is where students actually
// see it. This page also surfaces the student's own enrollment-request
// updates (approved/rejected) so they know when they've been given access.
// ==========================================
export function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);

  const refresh = () => {
    const all = notificationsApi.get();
    const relevant = all.filter((n: any) =>
      n.type === "new_course" || (n.type === "enrollment_request" && n.userId === user?.id)
    );
    setNotifications(relevant);
  };

  useEffect(() => { refresh(); }, [user?.id]);

  const handleMarkAllRead = () => {
    notificationsApi.markAllRead();
    refresh();
  };

  const handleOpen = (n: any) => {
    if (!n.read) { notificationsApi.markRead(n.id); refresh(); }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3"><Bell size={32} /> Notifications</h1>
              <p className="text-white/80 mt-1">Stay up to date with new courses and enrollment updates</p>
            </div>
            {notifications.some(n => !n.read) && (
              <button onClick={handleMarkAllRead} className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors">
                Mark All Read
              </button>
            )}
          </motion.div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {notifications.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-16 text-center">
            <Bell className="mx-auto text-gray-300 mb-4" size={64} />
            <h2 className="text-2xl font-bold text-gray-600 mb-2">No notifications yet</h2>
            <p className="text-gray-500">New courses from instructors and updates on your enrollment requests will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {notifications.map((n, i) => (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() => handleOpen(n)}
                  className={`bg-white rounded-xl shadow-md p-5 flex items-start gap-4 border-l-4 cursor-pointer ${
                    n.type === "new_course"
                      ? "border-purple-400"
                      : n.status === "approved" ? "border-green-400" : n.status === "rejected" ? "border-red-400" : "border-yellow-400"
                  } ${!n.read ? "ring-2 ring-blue-100" : ""}`}
                >
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 ${
                    n.type === "new_course" ? "bg-purple-100 text-purple-600" :
                    n.status === "approved" ? "bg-green-100 text-green-600" :
                    n.status === "rejected" ? "bg-red-100 text-red-600" : "bg-yellow-100 text-yellow-600"
                  }`}>
                    {n.type === "new_course" ? <Sparkles size={20} /> :
                      n.status === "approved" ? <CheckCircle2 size={20} /> :
                      n.status === "rejected" ? <XCircle size={20} /> : <Clock size={20} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    {n.type === "new_course" ? (
                      <>
                        <p className="font-semibold text-gray-900">New course available!</p>
                        <p className="text-gray-600 mt-1">
                          <span className="font-medium text-purple-600">{n.instructorName || "An instructor"}</span> just published{" "}
                          {n.courseId ? (
                            <Link to={`/courses/${n.courseId}`} className="font-semibold text-blue-600 hover:underline" onClick={e => e.stopPropagation()}>
                              "{n.courseTitle}"
                            </Link>
                          ) : (
                            <span className="font-semibold">"{n.courseTitle}"</span>
                          )}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="font-semibold text-gray-900">
                          {n.status === "approved" ? "Enrollment approved! 🎉" : n.status === "rejected" ? "Enrollment request declined" : "Enrollment request pending"}
                        </p>
                        <p className="text-gray-600 mt-1">
                          Your request to enroll in <span className="font-semibold text-blue-600">"{n.courseTitle}"</span>{" "}
                          {n.status === "approved" ? "was approved — start learning now!" : n.status === "rejected" ? "was declined by the instructor." : "is awaiting instructor approval."}
                        </p>
                        {n.status === "approved" && (
                          <Link to="/my-learning" className="inline-block mt-2 text-sm font-semibold text-blue-600 hover:underline" onClick={e => e.stopPropagation()}>
                            Go to My Learning →
                          </Link>
                        )}
                      </>
                    )}
                    <p className="text-xs text-gray-400 mt-2">{new Date(n.createdAt).toLocaleString()}</p>
                  </div>
                  {n.type === "new_course" && (
                    <BookOpen className="text-gray-300 flex-shrink-0" size={20} />
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}