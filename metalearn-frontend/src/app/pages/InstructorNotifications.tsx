import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bell, CheckCircle2, XCircle, Clock, Users, BookOpen, Check, X } from "lucide-react";
import { notificationsApi, enrollmentsApi, instructorApi } from "../lib/api";
import { toast } from "sonner";

export function InstructorNotifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [processing, setProcessing] = useState<string | null>(null);
  // ==========================================
  // FIXED: enrollment-request notifications are stored in the browser's
  // localStorage, which isn't scoped per logged-in account — every
  // instructor who has ever used this browser saw every student's
  // request for every course, including courses they don't own. Clicking
  // "Approve" on a request for someone else's course correctly got
  // rejected by the backend ("this course does not belong to you"), but
  // the button just looked broken. Now we only show/approve requests for
  // courses that are actually in this instructor's own course list.
  // ==========================================
  const [myCourseIds, setMyCourseIds] = useState<Set<string> | null>(null);

  useEffect(() => {
    instructorApi.getCourses()
      .then((res: any) => setMyCourseIds(new Set((res.data || []).map((c: any) => c.id))))
      .catch(() => setMyCourseIds(new Set()));
  }, []);

  useEffect(() => {
    if (myCourseIds) refresh();
  }, [myCourseIds]);

  const refresh = () => {
    const all = notificationsApi.get().filter((n: any) =>
      n.type === 'enrollment_request' && (!myCourseIds || myCourseIds.has(n.courseId))
    );
    setNotifications(all);
  };

  // ==========================================
  // FIXED: This used to call coursesApi.enroll(notif.courseId), which hits
  // POST /courses/:id/enroll using the INSTRUCTOR's own auth token — so it
  // enrolled the instructor, not the student who actually requested access.
  // The student was marked "approved" in the notification list but never
  // got a real enrollment record, so the course/videos never showed up in
  // their My Learning page. Now we call the dedicated instructor-approval
  // endpoint with the requesting student's userId so THEY get enrolled.
  // ==========================================
  const handleApprove = async (notif: any) => {
    setProcessing(notif.id);
    try {
      await enrollmentsApi.approveForStudent(notif.courseId, notif.userId);
      notificationsApi.approve(notif.id);
      toast.success(`✅ Approved! ${notif.userName} can now access the course videos.`);
    } catch (err: any) {
      toast.error(err.message || "Failed to approve this request. Please try again.");
    } finally {
      setProcessing(null);
      refresh();
    }
  };

  const handleReject = (notif: any) => {
    notificationsApi.reject(notif.id);
    toast.info(`❌ Rejected enrollment request from ${notif.userName}`);
    refresh();
  };

  const handleMarkAllRead = () => {
    notificationsApi.markAllRead();
    refresh();
  };

  const pending = notifications.filter(n => !n.status || n.status === 'pending');
  const resolved = notifications.filter(n => n.status === 'approved' || n.status === 'rejected');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3"><Bell size={32} /> Enrollment Requests</h1>
              <p className="text-white/80 mt-1">{pending.length} pending approval{pending.length !== 1 ? "s" : ""}</p>
            </div>
            {notifications.some(n => !n.read) && (
              <button onClick={handleMarkAllRead} className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors">
                Mark All Read
              </button>
            )}
          </motion.div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Pending Approvals */}
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Clock className="text-yellow-500" size={22} /> Pending Requests
            {pending.length > 0 && <span className="ml-2 bg-yellow-100 text-yellow-700 text-sm px-2 py-0.5 rounded-full">{pending.length}</span>}
          </h2>

          {pending.length === 0 ? (
            <div className="bg-white rounded-xl shadow-md p-10 text-center">
              <CheckCircle2 className="mx-auto text-green-400 mb-3" size={48} />
              <h3 className="text-lg font-semibold text-gray-600">All caught up!</h3>
              <p className="text-gray-400">No pending enrollment requests</p>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {pending.map((notif, i) => (
                  <motion.div key={notif.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 50 }}
                    transition={{ delay: i * 0.05 }}
                    className={`bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-400 ${!notif.read ? 'ring-2 ring-blue-100' : ''}`}>
                    <div className="flex items-start gap-4">
                      {notif.userAvatar ? (
                        <img src={notif.userAvatar} alt={notif.userName} className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                          {notif.userName?.[0] || 'S'}
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-semibold text-gray-900">{notif.userName}</p>
                            <p className="text-sm text-gray-500">{notif.userEmail}</p>
                            <p className="mt-2 text-gray-700">Wants to enroll in <span className="font-semibold text-blue-600">"{notif.courseTitle}"</span></p>
                            <p className="text-xs text-gray-400 mt-1">{new Date(notif.createdAt).toLocaleString()}</p>
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <button onClick={() => handleApprove(notif)} disabled={processing === notif.id}
                              className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 text-sm disabled:opacity-60">
                              {processing === notif.id
                                ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                : <><Check size={16} /> Approve</>}
                            </button>
                            <button onClick={() => handleReject(notif)}
                              className="px-4 py-2 bg-red-50 text-red-600 font-semibold rounded-lg hover:bg-red-100 border border-red-200 transition-colors flex items-center gap-2 text-sm">
                              <X size={16} /> Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* History */}
        {resolved.length > 0 && (
          <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Users className="text-gray-400" size={22} /> History
            </h2>
            <div className="space-y-3">
              {resolved.map((notif, i) => (
                <motion.div key={notif.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className={`bg-white rounded-xl shadow-sm p-5 border-l-4 ${notif.status === 'approved' ? 'border-green-400' : 'border-red-400'}`}>
                  <div className="flex items-center gap-4">
                    {notif.userAvatar ? (
                      <img src={notif.userAvatar} alt={notif.userName} className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                        {notif.userName?.[0] || 'S'}
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{notif.userName} — <span className="text-gray-600">"{notif.courseTitle}"</span></p>
                      <p className="text-xs text-gray-400">{new Date(notif.createdAt).toLocaleString()}</p>
                    </div>
                    <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${notif.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {notif.status === 'approved' ? <><CheckCircle2 size={14} /> Approved</> : <><XCircle size={14} /> Rejected</>}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {notifications.length === 0 && (
          <div className="bg-white rounded-xl shadow-md p-16 text-center">
            <Bell className="mx-auto text-gray-300 mb-4" size={64} />
            <h2 className="text-2xl font-bold text-gray-600 mb-2">No notifications yet</h2>
            <p className="text-gray-500">When students request to enroll in your courses, they'll appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}