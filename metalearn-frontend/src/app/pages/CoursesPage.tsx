import { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { Search, Filter, Loader2 } from "lucide-react";
import { CourseCard } from "../components/CourseCard";
import { coursesApi, categoriesApi } from "../lib/api";
import { toast } from "sonner";

export function CoursesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [courses, setCourses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 12;

  useEffect(() => {
    categoriesApi.getAll().then((res: any) => setCategories(res.data)).catch(() => {});
  }, []);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit };
      if (searchQuery) params.search = searchQuery;
      if (selectedCategory) params.categoryId = selectedCategory;
      if (selectedLevel) params.level = selectedLevel;
      const res: any = await coursesApi.getAll(params);
      setCourses(res.data.courses);
      setTotal(res.data.total);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, selectedCategory, selectedLevel]);

  useEffect(() => {
    const timer = setTimeout(() => fetchCourses(), 300);
    return () => clearTimeout(timer);
  }, [fetchCourses]);

  useEffect(() => { setPage(1); }, [searchQuery, selectedCategory, selectedLevel]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header — search bar white, centered */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-bold mb-4">
            Explore Courses
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-lg md:text-xl text-white/90 mb-6">
            {total.toLocaleString()} courses to help you grow
          </motion.p>
          {/* white search bar centered */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="relative w-full max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-xl bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50 shadow-lg text-base"
            />
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-8 flex flex-wrap gap-4 items-center">
          <Filter className="text-gray-500" size={20} />
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setSelectedCategory("")} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${!selectedCategory ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>All</button>
            {categories.map(cat => (
              <button key={cat.id} onClick={() => setSelectedCategory(selectedCategory === cat.id ? "" : cat.id)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedCategory === cat.id ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
          <div className="ml-auto">
            <select value={selectedLevel} onChange={e => setSelectedLevel(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm">
              <option value="">All Levels</option>
              {["Beginner","Intermediate","Advanced","All Levels"].map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-600" size={40} /></div>
        ) : courses.length === 0 ? (
          <div className="text-center py-20"><p className="text-xl text-gray-500">No courses found. Try adjusting your filters.</p></div>
        ) : (
          <>
            <p className="text-gray-600 mb-6">{total} courses found</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {courses.map((course, index) => {
                const inst = course.instructor;
                return (
                  <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: index * 0.05 }}>
                    <CourseCard
                      id={course.id}
                      title={course.title}
                      instructor={inst ? `${inst.firstName} ${inst.lastName}` : "Instructor"}
                      rating={Number(course.rating)}
                      students={course.totalStudents}
                      price={Number(course.price)}
                      image={course.thumbnail}
                      category={course.category?.name || ""}
                      level={course.level}
                      duration={course.duration}
                    />
                  </motion.div>
                );
              })}
            </div>
            {total > limit && (
              <div className="flex justify-center gap-2 mt-10">
                {Array.from({ length: Math.ceil(total / limit) }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)} className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${p === page ? "bg-blue-600 text-white" : "bg-white text-gray-700 border hover:bg-gray-50"}`}>{p}</button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}