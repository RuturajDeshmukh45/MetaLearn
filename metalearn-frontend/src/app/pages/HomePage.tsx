import { Link } from "react-router";
import { motion } from "motion/react";
import { BookOpen, Users, Award, TrendingUp, ChevronRight, Play, Loader2 } from "lucide-react";
import { CourseCard } from "../components/CourseCard";
import { CategoryCard } from "../components/CategoryCard";
import { StatCard } from "../components/StatCard";
import { useState, useEffect } from "react";
import { coursesApi, categoriesApi } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export function HomePage() {
  const { user, isAuthenticated, isInstructor } = useAuth();
  const [featuredCourses, setFeaturedCourses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  useEffect(() => {
    Promise.all([
      coursesApi.getFeatured().catch(() => ({ data: [] })),
      categoriesApi.getAll().catch(() => ({ data: [] })),
    ]).then(([coursesRes, catsRes]: any[]) => {
      setFeaturedCourses(coursesRes.data?.slice(0, 4) || []);
      setCategories(catsRes.data || []);
    }).finally(() => setLoadingCourses(false));
  }, []);

  const stats = [
    { label: "Active Students", value: "2.5M+", icon: Users },
    { label: "Expert Instructors", value: "15K+", icon: Award },
    { label: "Total Courses", value: "50K+", icon: BookOpen },
    { label: "Success Rate", value: "95%", icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute bg-white/10 rounded-full"
              style={{ width: Math.random() * 100 + 50, height: Math.random() * 100 + 50, left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
              animate={{ y: [0, -30, 0], opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: Math.random() * 5 + 3, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="text-center max-w-4xl mx-auto">
            {isAuthenticated && user && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-2 text-sm font-medium mb-6">
                👋 Welcome back, {user.firstName}!
                {isInstructor && <span className="bg-yellow-400 text-yellow-900 text-xs px-2 py-0.5 rounded-full">Instructor</span>}
              </motion.div>
            )}
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-4xl md:text-6xl font-bold mb-6">
              Learn Without Limits
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="text-xl md:text-2xl mb-8 text-white/90">
              Join millions of learners worldwide and master new skills with expert-led courses
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/courses" className="px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-all transform hover:scale-105 flex items-center justify-center gap-2 shadow-xl">
                Explore Courses <ChevronRight size={20} />
              </Link>
              {isInstructor ? (
                <Link to="/instructor/dashboard" className="px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                  Instructor Dashboard
                </Link>
              ) : (
                <button className="px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                  <Play size={20} /> Watch Demo
                </button>
              )}
            </motion.div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V120Z" fill="#F9FAFB" />
          </svg>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {stats.map((stat, index) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: index * 0.1 }}>
              <StatCard {...stat} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Explore Top Categories</h2>
          <p className="text-gray-600 text-lg">Discover courses in trending categories</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
          {(categories.length > 0 ? categories : [
            { id: "1", name: "Web Development", icon: "💻", courseCount: 0, color: "from-blue-500 to-cyan-500" },
            { id: "2", name: "Data Science", icon: "📊", courseCount: 0, color: "from-purple-500 to-pink-500" },
            { id: "3", name: "Business", icon: "💼", courseCount: 0, color: "from-orange-500 to-red-500" },
            { id: "4", name: "Design", icon: "🎨", courseCount: 0, color: "from-green-500 to-emerald-500" },
            { id: "5", name: "Marketing", icon: "📈", courseCount: 0, color: "from-yellow-500 to-orange-500" },
            { id: "6", name: "Photography", icon: "📷", courseCount: 0, color: "from-indigo-500 to-purple-500" },
          ]).map((category, index) => (
            <motion.div key={category.id} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: index * 0.1 }}>
              <CategoryCard name={category.name} icon={category.icon} courses={category.courseCount} color={category.color} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Courses */}
      <section className="bg-white py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Courses</h2>
              <p className="text-gray-600 text-lg">Popular courses chosen by our learners</p>
            </div>
            <Link to="/courses" className="hidden md:flex items-center gap-2 text-blue-600 font-semibold hover:gap-3 transition-all">
              View All <ChevronRight size={20} />
            </Link>
          </div>

          {loadingCourses ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-blue-600" size={36} />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredCourses.map((course, index) => {
                const instructor = course.instructor;
                const instructorName = instructor ? `${instructor.firstName} ${instructor.lastName}` : "Instructor";
                return (
                  <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.1 }}>
                    <CourseCard
                      id={course.id}
                      title={course.title}
                      instructor={instructorName}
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
          )}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose MetaLearn?</h2>
          <p className="text-gray-600 text-lg">Experience the future of online learning</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: BookOpen, title: "Expert-Led Content", description: "Learn from industry professionals with real-world experience", color: "bg-blue-100 text-blue-600" },
            { icon: Award, title: "Recognized Certificates", description: "Earn certificates that boost your career prospects", color: "bg-purple-100 text-purple-600" },
            { icon: Users, title: "Learn Together", description: "Join a community of millions of learners worldwide", color: "bg-pink-100 text-pink-600" },
          ].map((feature, index) => (
            <motion.div key={feature.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.2 }} className="text-center p-8 rounded-xl bg-white shadow-lg hover:shadow-xl transition-shadow">
              <div className={`w-16 h-16 ${feature.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <feature.icon size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Start Learning?</h2>
            <p className="text-xl mb-8 text-white/90">Join over 2.5 million students and start your journey today</p>
            <Link to="/courses" className="inline-block px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-all transform hover:scale-105 shadow-xl">
              Get Started Now
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
