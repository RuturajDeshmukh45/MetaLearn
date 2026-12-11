import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Star, Users, BookOpen, Award, X, Mail, Globe } from "lucide-react";

const instructors = [
  { id: "1", name: "Angela Yu", title: "Lead Instructor, App Brewery", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80", rating: 4.8, students: 350000, courses: 12, expertise: ["Web Development","Mobile Development","Python"], bio: "Developer and Lead Instructor at London App Brewery. Passionate about teaching coding to beginners. I've helped hundreds of thousands of students learn to code worldwide.", email: "angela@metalearn.com", website: "londonappbrewery.com" },
  { id: "2", name: "Kirill Eremenko", title: "Data Science Expert", image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80", rating: 4.7, students: 280000, courses: 18, expertise: ["Data Science","Machine Learning","AI"], bio: "Data Scientist and Founder of SuperDataScience. Helping people break into Data Science through practical, real-world projects and datasets.", email: "kirill@metalearn.com", website: "superdatascience.com" },
  { id: "3", name: "Daniel Walter Scott", title: "UI/UX Design Instructor", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80", rating: 4.9, students: 195000, courses: 15, expertise: ["UI/UX Design","Adobe Creative Suite","Figma"], bio: "Award-winning designer and instructor teaching design to over 195,000 students worldwide. Adobe Certified Instructor.", email: "daniel@metalearn.com", website: "danlovesadobe.com" },
  { id: "4", name: "Phil Ebiner", title: "Video & Marketing Expert", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80", rating: 4.6, students: 425000, courses: 24, expertise: ["Digital Marketing","Video Production","Photography"], bio: "Video creator and online instructor teaching creative skills to hundreds of thousands. Passionate about visual storytelling.", email: "phil@metalearn.com", website: "videoschool.com" },
  { id: "5", name: "Jose Portilla", title: "Data Science & Programming", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&q=80", rating: 4.8, students: 310000, courses: 16, expertise: ["Python","Data Science","Machine Learning"], bio: "Head of Data Science at Pierian Data Inc. Professional trainer helping students master Python and data science.", email: "jose@metalearn.com", website: "pieriantraining.com" },
  { id: "6", name: "Stephen Grider", title: "Engineering Architect", image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80", rating: 4.7, students: 265000, courses: 20, expertise: ["React","Node.js","JavaScript"], bio: "Experienced software engineer with a passion for teaching modern web development to thousands of students.", email: "stephen@metalearn.com", website: "rallycoding.com" },
];

export function InstructorsPage() {
  const [selectedInstructor, setSelectedInstructor] = useState<typeof instructors[0] | null>(null);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Profile Modal */}
      <AnimatePresence>
        {selectedInstructor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={e => e.target === e.currentTarget && setSelectedInstructor(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-6 text-white relative">
                <button onClick={() => setSelectedInstructor(null)} className="absolute top-4 right-4 p-1 hover:bg-white/20 rounded-lg transition-colors">
                  <X size={20} />
                </button>
                <div className="flex items-center gap-4">
                  <img src={selectedInstructor.image} alt={selectedInstructor.name} className="w-20 h-20 rounded-full border-4 border-white object-cover" />
                  <div>
                    <h2 className="text-2xl font-bold">{selectedInstructor.name}</h2>
                    <p className="text-blue-100">{selectedInstructor.title}</p>
                  </div>
                </div>
              </div>
              {/* Stats */}
              <div className="grid grid-cols-3 divide-x border-b">
                {[
                  { label: "Rating", value: selectedInstructor.rating, icon: <Star className="fill-yellow-400 text-yellow-400" size={16} /> },
                  { label: "Students", value: `${(selectedInstructor.students/1000).toFixed(0)}k`, icon: <Users size={16} className="text-blue-600" /> },
                  { label: "Courses", value: selectedInstructor.courses, icon: <BookOpen size={16} className="text-purple-600" /> },
                ].map(s => (
                  <div key={s.label} className="p-4 text-center">
                    <div className="flex items-center justify-center gap-1 mb-1">{s.icon}<span className="font-bold">{s.value}</span></div>
                    <p className="text-xs text-gray-500">{s.label}</p>
                  </div>
                ))}
              </div>
              {/* Body */}
              <div className="p-6 space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">About</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{selectedInstructor.bio}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Expertise</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedInstructor.expertise.map(skill => (
                      <span key={skill} className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">{skill}</span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <a href={`mailto:${selectedInstructor.email}`} className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                    <Mail size={16} />{selectedInstructor.email}
                  </a>
                  <a href={`https://${selectedInstructor.website}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                    <Globe size={16} />Website
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-bold mb-4">Expert Instructors</motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-lg md:text-xl text-white/90">Learn from industry leaders and experienced professionals</motion.p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Stats */}
        <div className="bg-white rounded-xl shadow-md p-8 mb-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[["15,000+","Expert Instructors","text-blue-600"],["50,000+","Courses","text-purple-600"],["2.5M+","Students Taught","text-pink-600"],["4.7","Average Rating","text-orange-600"]].map(([val,label,cls]) => (
              <div key={label}><div className={`text-3xl font-bold ${cls} mb-2`}>{val}</div><div className="text-gray-600">{label}</div></div>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {instructors.map((instructor, index) => (
            <motion.div key={instructor.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow">
              <div className="relative h-32 bg-gradient-to-br from-blue-500 to-purple-500">
                <img src={instructor.image} alt={instructor.name} className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 w-24 h-24 rounded-full border-4 border-white object-cover" />
              </div>
              <div className="pt-16 pb-6 px-6 text-center">
                <h3 className="text-xl font-bold mb-1">{instructor.name}</h3>
                <p className="text-gray-600 mb-4">{instructor.title}</p>
                <div className="grid grid-cols-3 gap-4 mb-4 py-4 border-y">
                  <div><div className="flex items-center justify-center gap-1 mb-1"><Star className="fill-yellow-400 text-yellow-400" size={16} /><span className="font-semibold text-sm">{instructor.rating}</span></div><p className="text-xs text-gray-600">Rating</p></div>
                  <div><div className="flex items-center justify-center gap-1 mb-1"><Users size={16} className="text-gray-600" /><span className="font-semibold text-sm">{(instructor.students/1000).toFixed(0)}k</span></div><p className="text-xs text-gray-600">Students</p></div>
                  <div><div className="flex items-center justify-center gap-1 mb-1"><BookOpen size={16} className="text-gray-600" /><span className="font-semibold text-sm">{instructor.courses}</span></div><p className="text-xs text-gray-600">Courses</p></div>
                </div>
                <p className="text-sm text-gray-700 mb-4 line-clamp-2">{instructor.bio}</p>
                <div className="flex flex-wrap gap-2 mb-6 justify-center">
                  {instructor.expertise.map(skill => <span key={skill} className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">{skill}</span>)}
                </div>
                {/* View Profile — now opens modal */}
                <button
                  onClick={() => setSelectedInstructor(instructor)}
                  className="w-full py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View Profile
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl text-white p-8 md:p-12 mt-16 text-center">
          <Award className="w-16 h-16 mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-4">Become an Instructor</h2>
          <p className="text-xl mb-6 text-white/90 max-w-2xl mx-auto">Share your knowledge with millions of students worldwide and earn money teaching what you love</p>
          <button className="px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-all transform hover:scale-105 shadow-xl">Start Teaching Today</button>
        </motion.div>
      </div>
    </div>
  );
}