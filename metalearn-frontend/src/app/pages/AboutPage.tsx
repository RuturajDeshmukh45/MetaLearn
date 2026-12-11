import { motion } from "motion/react";
import { Target, Users, Globe, TrendingUp, Award, BookOpen, Heart, Zap } from "lucide-react";

import ceoImage from "../assets/images/ceo.jpg";
import ctoImage from "../assets/images/cto.jpg";

export function AboutPage() {
  const values = [
    { icon: Target, title: "Mission Driven", description: "We\'re committed to making quality education accessible to everyone, everywhere.", color: "from-blue-500 to-cyan-500" },
    { icon: Users, title: "Community First", description: "Building a global community of learners who support and inspire each other.", color: "from-purple-500 to-pink-500" },
    { icon: Zap, title: "Innovation", description: "Constantly evolving our platform with the latest technology and teaching methods.", color: "from-orange-500 to-red-500" },
    { icon: Heart, title: "Passion for Learning", description: "We believe in the transformative power of education to change lives.", color: "from-green-500 to-emerald-500" },
  ];

  const milestones = [
    { year: "2015", title: "Founded", description: "MetaLearn was born with a vision" },
    { year: "2017", title: "1M Students", description: "Reached our first million learners" },
    { year: "2020", title: "Global Expansion", description: "Expanded to 150+ countries" },
    { year: "2023", title: "AI Integration", description: "Launched personalized AI learning paths" },
    { year: "2026", title: "2.5M+ Students", description: "Growing stronger every day" },
  ];

  const team = [
    {
      name: "",
      role: "CEO & Founder",
      image: ceoImage,
    },
    {
      name: "",
      role: "CTO",
      image: ctoImage,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">About MetaLearn</h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8">We\'re on a mission to make world-class education accessible to everyone, everywhere, in any language.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[["2.5M+", "Students"], ["50K+", "Courses"], ["15K+", "Instructors"], ["150+", "Countries"]].map(([val, label]) => (
                <div key={label} className="text-center">
                  <div className="text-3xl font-bold mb-1">{val}</div>
                  <div className="text-white/80">{label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Mission */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Our Mission</h2>
            <p className="text-gray-600 text-lg mb-6 leading-relaxed">MetaLearn was founded with a single belief: access to world-class education should be a right, not a privilege. We connect curious people with expert instructors through engaging, practical, and affordable online learning experiences.</p>
            <p className="text-gray-600 text-lg leading-relaxed">From coding to design, business to music — our platform empowers everyone to learn new skills, advance their career, and pursue their passions.</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="grid grid-cols-2 gap-4">
            {values.map((value, i) => (
              <div key={value.title} className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
                <div className={`w-12 h-12 bg-gradient-to-br ${value.color} rounded-lg flex items-center justify-center mb-4`}>
                  <value.icon className="text-white" size={24} />
                </div>
                <h3 className="font-bold mb-2">{value.title}</h3>
                <p className="text-sm text-gray-600">{value.description}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-white py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Journey</h2>
            <p className="text-gray-600 text-lg">From a small startup to a global learning platform</p>
          </div>
          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-gray-200" />
            <div className="space-y-12">
              {milestones.map((m, i) => (
                <motion.div key={m.year} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className={`flex items-center gap-8 ${i % 2 === 0 ? "flex-row" : "flex-row-reverse"}`}>
                  <div className={`flex-1 ${i % 2 === 0 ? "text-right" : "text-left"}`}>
                    <div className="bg-white p-6 rounded-xl shadow-md inline-block">
                      <div className="text-2xl font-bold text-blue-600 mb-1">{m.year}</div>
                      <div className="font-semibold mb-1">{m.title}</div>
                      <div className="text-gray-600 text-sm">{m.description}</div>
                    </div>
                  </div>
                  <div className="w-4 h-4 bg-blue-600 rounded-full z-10 flex-shrink-0" />
                  <div className="flex-1" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Leadership Team</h2>
          <p className="text-gray-600 text-lg">Meet the people behind MetaLearn</p>
        </div>
        <div className="flex justify-center">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-xl w-full">
            {team.map((member, i) => (
              <motion.div key={member.role} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="bg-white rounded-xl shadow-md p-6 text-center hover:shadow-xl transition-shadow">
                <img
                  src={member.image}
                  alt={member.name || member.role}
                  className="w-28 h-28 rounded-full mx-auto mb-4 object-cover object-top border-4 border-blue-100"
                />
                <h3 className="text-xl font-bold mb-1">{member.name}</h3>
                <p className="text-gray-600">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Join Our Mission</h2>
            <p className="text-xl mb-8 text-white/90">Help us make quality education accessible to millions of learners worldwide</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-all transform hover:scale-105 shadow-xl">Start Learning</button>
              <button className="px-8 py-4 border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-all">Become an Instructor</button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}