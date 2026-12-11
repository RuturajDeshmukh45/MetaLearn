import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useNavigate, useParams } from "react-router";
import { Upload, Plus, X, Save, Eye, Image as ImageIcon, Loader2, Video, Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";
import { coursesApi, categoriesApi, notificationsApi } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export function CreateCourse() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { courseId } = useParams(); // for edit mode
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);

  const [courseData, setCourseData] = useState({
    title: "", subtitle: "", description: "",
    categoryId: "", level: "", price: "", language: "English", duration: "",
  });

  const [curriculum, setCurriculum] = useState([
    { section: "", lectures: [{ title: "", duration: "", videoUrl: "", videoFile: "" as string }] },
  ]);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const levels = ["Beginner", "Intermediate", "Advanced", "All Levels"];

  useEffect(() => {
    categoriesApi.getAll()
      .then((res: any) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  // Edit mode: load existing course
  useEffect(() => {
    if (!courseId) return;
    coursesApi.getById(courseId).then((res: any) => {
      const c = res.data;
      setCourseData({
        title: c.title || "", subtitle: c.shortDescription || "",
        description: c.description || "", categoryId: c.categoryId || "",
        level: c.level || "", price: String(c.price || ""),
        language: c.language || "English", duration: c.duration?.replace(" hours","") || "",
      });
      if (c.thumbnail) setSelectedImage(c.thumbnail);

      // ==========================================
      // FIXED: Edit mode never loaded the course's existing sections/lessons
      // (videos) into the `curriculum` state — it always started from the
      // empty default. Saving the edit then sent that empty/default
      // curriculum back to the server, which wiped out every previously
      // uploaded video. Now we hydrate `curriculum` from the course's
      // existing sections so editing preserves already-uploaded videos.
      // ==========================================
      if (Array.isArray(c.sections) && c.sections.length > 0) {
        const loadedCurriculum = [...c.sections]
          .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0))
          .map((section: any) => ({
            section: section.title || "",
            lectures: (section.lessons && section.lessons.length > 0
              ? [...section.lessons].sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0))
              : [{ title: "", duration: "", videoUrl: "", videoFile: "" }]
            ).map((lesson: any) => ({
              title: lesson.title || "",
              duration: lesson.duration || "",
              videoUrl: lesson.videoUrl || "",
              videoFile: "",
            })),
          }));
        setCurriculum(loadedCurriculum);
      }
    }).catch(() => {});
  }, [courseId]);

  const handleInputChange = (field: string, value: string) =>
    setCourseData(prev => ({ ...prev, [field]: value }));

  const addSection = () => setCurriculum([...curriculum, { section: "", lectures: [{ title: "", duration: "", videoUrl: "", videoFile: "" }] }]);
  const addLecture = (si: number) => { const c = [...curriculum]; c[si].lectures.push({ title: "", duration: "", videoUrl: "", videoFile: "" }); setCurriculum(c); };
  const removeSection = (si: number) => setCurriculum(curriculum.filter((_, i) => i !== si));
  const removeLecture = (si: number, li: number) => { const c = [...curriculum]; c[si].lectures = c[si].lectures.filter((_, i) => i !== li); setCurriculum(c); };
  const updateSection = (si: number, val: string) => { const c = [...curriculum]; c[si].section = val; setCurriculum(c); };
  const updateLecture = (si: number, li: number, field: string, val: string) => {
    const c = [...curriculum]; c[si].lectures[li] = { ...c[si].lectures[li], [field]: val }; setCurriculum(c);
  };

  const handleVideoUpload = (si: number, li: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => { updateLecture(si, li, "videoFile", reader.result as string); toast.success(`Video "${file.name}" ready`); };
    reader.readAsDataURL(file);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setSelectedImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const buildPayload = (status: "draft" | "published") => ({
    title: courseData.title.trim(),
    shortDescription: courseData.subtitle.trim() || courseData.title.trim(),
    description: courseData.description.trim() || courseData.subtitle.trim() || courseData.title.trim(),
    categoryId: courseData.categoryId,
    level: courseData.level || "Beginner",
    price: parseFloat(courseData.price) || 0,
    duration: courseData.duration ? `${courseData.duration} hours` : "1 hour",
    language: courseData.language,
    thumbnail: selectedImage || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80",
    status, tags: [], whatYouLearn: [], requirements: [],
    curriculum: curriculum.map(s => ({
      section: s.section,
      lectures: s.lectures.map(l => ({
        title: l.title,
        duration: l.duration,
        videoUrl: l.videoFile || l.videoUrl || "",
        type: "video",
        isFree: false,
        order: 0,
      })),
    })),
  });

  const handleSaveDraft = async () => {
    if (!courseData.title.trim()) { toast.error("Course title is required"); return; }
    setSaving(true);
    try {
      if (courseId) {
        await coursesApi.update(courseId, buildPayload("draft"));
        toast.success("✅ Draft updated!");
      } else {
        await coursesApi.create(buildPayload("draft"));
        toast.success("✅ Saved as draft!");
      }
      navigate("/instructor/dashboard");
    } catch (err: any) { toast.error(err.message || "Failed to save"); }
    finally { setSaving(false); }
  };

  const handlePublish = async () => {
    if (!courseData.title.trim()) { toast.error("Course title is required"); return; }
    if (!courseData.categoryId) { toast.error("Please select a category"); return; }
    if (!courseData.level) { toast.error("Please select a level"); return; }
    if (!courseData.price) { toast.error("Please enter a price"); return; }
    setPublishing(true);
    try {
      let publishedCourseId = courseId;
      if (courseId) {
        await coursesApi.update(courseId, buildPayload("published"));
        toast.success("🎉 Course updated and published!");
      } else {
        const res: any = await coursesApi.create(buildPayload("published"));
        publishedCourseId = res?.data?.id;
        toast.success("🎉 Course published!");
      }

      // ==========================================
      // FIXED: publishing a course never told students it existed. Students
      // had no notifications page/bell at all before, so a new course was
      // invisible until someone happened to browse to the Courses page.
      // Now every student gets a "new_course" notification they can see via
      // the bell icon / Notifications page.
      // ==========================================
      notificationsApi.add({
        type: "new_course",
        courseId: publishedCourseId,
        courseTitle: courseData.title.trim(),
        instructorId: user?.id,
        instructorName: user ? `${user.firstName} ${user.lastName}` : "Your instructor",
        message: `${user ? `${user.firstName} ${user.lastName}` : "An instructor"} published a new course "${courseData.title.trim()}"`,
      });
      window.dispatchEvent(new Event("notifications:updated"));

      navigate("/instructor/dashboard");
    } catch (err: any) { toast.error(err.message || "Failed to publish"); }
    finally { setPublishing(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-1">{courseId ? "Edit Course" : "Create New Course"}</h1>
              <p className="text-white/80">Share your knowledge with students worldwide</p>
            </div>
            <div className="flex gap-3">
              <button onClick={handleSaveDraft} disabled={saving}
                className="px-6 py-3 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg transition-colors flex items-center gap-2 disabled:opacity-60">
                {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}{saving ? "Saving..." : "Save Draft"}
              </button>
              <button onClick={handlePublish} disabled={publishing}
                className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-all shadow-lg flex items-center gap-2 disabled:opacity-60">
                {publishing ? <Loader2 size={18} className="animate-spin" /> : <Eye size={18} />}{publishing ? "Publishing..." : "Publish"}
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-xl p-6 shadow-md">
          <h2 className="text-xl font-bold mb-6">Basic Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Course Title *</label>
              <input type="text" value={courseData.title} onChange={e => handleInputChange("title", e.target.value)}
                placeholder="e.g., Complete Web Development Bootcamp"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle</label>
              <input type="text" value={courseData.subtitle} onChange={e => handleInputChange("subtitle", e.target.value)}
                placeholder="Brief description"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea value={courseData.description} onChange={e => handleInputChange("description", e.target.value)}
                placeholder="Detailed course description..." rows={5}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                <select value={courseData.categoryId} onChange={e => handleInputChange("categoryId", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select category</option>
                  {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Level *</label>
                <select value={courseData.level} onChange={e => handleInputChange("level", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select level</option>
                  {levels.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Price (USD) *</label>
                <input type="number" min="0" step="0.01" value={courseData.price} onChange={e => handleInputChange("price", e.target.value)}
                  placeholder="99.99" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
                <input type="text" value={courseData.language} onChange={e => handleInputChange("language", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration (hours)</label>
                <input type="number" min="0" value={courseData.duration} onChange={e => handleInputChange("duration", e.target.value)}
                  placeholder="e.g., 52" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Thumbnail */}
        <div className="bg-white rounded-xl p-6 shadow-md">
          <h2 className="text-xl font-bold mb-6">Course Thumbnail</h2>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-400 transition-colors">
            {selectedImage ? (
              <div className="relative inline-block">
                <img src={selectedImage} alt="Thumbnail" className="max-h-48 mx-auto rounded-lg shadow" />
                <button onClick={() => setSelectedImage(null)} className="absolute -top-2 -right-2 w-7 h-7 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"><X size={14} /></button>
              </div>
            ) : (
              <label className="cursor-pointer">
                <div className="flex flex-col items-center">
                  <ImageIcon className="text-gray-400 mb-3" size={48} />
                  <p className="text-gray-600 mb-1">Click to upload course image</p>
                  <p className="text-sm text-gray-400">PNG, JPG up to 10MB</p>
                </div>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            )}
          </div>
        </div>

        {/* Curriculum with video upload */}
        <div className="bg-white rounded-xl p-6 shadow-md">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Curriculum & Videos</h2>
            <button onClick={addSection} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
              <Plus size={16} /> Add Section
            </button>
          </div>

          <p className="text-sm text-gray-500 mb-4 flex items-center gap-2">
            <Video size={16} /> You can upload video files OR paste YouTube/direct video URLs for each lecture
          </p>

          <div className="space-y-6">
            {curriculum.map((section, si) => (
              <div key={si} className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="bg-gray-50 p-4 flex items-center gap-3">
                  <input type="text" value={section.section} onChange={e => updateSection(si, e.target.value)}
                    placeholder={`Section ${si + 1}: e.g., Introduction`}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white" />
                  {curriculum.length > 1 && (
                    <button onClick={() => removeSection(si)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><X size={16} /></button>
                  )}
                </div>

                <div className="p-4 space-y-4">
                  {section.lectures.map((lecture, li) => (
                    <div key={li} className="border border-gray-100 rounded-xl p-4 bg-gray-50/50">
                      <div className="flex items-center gap-3 mb-3">
                        <input type="text" value={lecture.title} onChange={e => updateLecture(si, li, "title", e.target.value)}
                          placeholder={`Lecture ${li + 1} title`}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white" />
                        <input type="text" value={lecture.duration} onChange={e => updateLecture(si, li, "duration", e.target.value)}
                          placeholder="e.g. 10min" className="w-28 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white" />
                        {section.lectures.length > 1 && (
                          <button onClick={() => removeLecture(si, li)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><X size={14} /></button>
                        )}
                      </div>

                      {/* Video options */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {/* URL input */}
                        <div className="flex items-center gap-2">
                          <LinkIcon size={16} className="text-gray-400 flex-shrink-0" />
                          <input type="url" value={lecture.videoUrl} onChange={e => updateLecture(si, li, "videoUrl", e.target.value)}
                            placeholder="Paste video URL (YouTube, direct MP4...)"
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white" />
                        </div>

                        {/* File upload */}
                        <label className="flex items-center gap-2 cursor-pointer">
                          <Video size={16} className="text-gray-400 flex-shrink-0" />
                          <div className={`flex-1 px-3 py-2 border rounded-lg text-sm cursor-pointer transition-colors ${lecture.videoFile ? "border-green-400 bg-green-50 text-green-700" : "border-gray-300 bg-white text-gray-500 hover:border-blue-400"}`}>
                            {lecture.videoFile ? "✅ Video uploaded" : "Upload video file"}
                          </div>
                          <input type="file" accept="video/*" className="hidden" onChange={e => handleVideoUpload(si, li, e)} />
                        </label>
                      </div>

                      {lecture.videoFile && (
                        <div className="mt-2 flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                          <span className="text-xs text-green-700">Video ready for upload</span>
                          <button onClick={() => updateLecture(si, li, "videoFile", "")} className="text-red-400 hover:text-red-600 text-xs">Remove</button>
                        </div>
                      )}
                    </div>
                  ))}

                  <button onClick={() => addLecture(si)} className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium px-2 py-1 hover:bg-blue-50 rounded-lg transition-colors">
                    <Plus size={14} /> Add Lecture
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Buttons */}
        <div className="flex justify-end gap-4 pb-8">
          <button onClick={handleSaveDraft} disabled={saving}
            className="px-8 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 disabled:opacity-60">
            <Save size={18} />{saving ? "Saving..." : "Save as Draft"}
          </button>
          <button onClick={handlePublish} disabled={publishing}
            className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-60">
            <Eye size={18} />{publishing ? "Publishing..." : "Publish Course"}
          </button>
        </div>
      </div>
    </div>
  );
}