import { Link } from "react-router";
import { motion } from "motion/react";

interface CategoryCardProps {
  name: string;
  icon: string;
  courses: number;
  color: string;
}

export function CategoryCard({ name, icon, courses, color }: CategoryCardProps) {
  return (
    <Link to={`/courses?category=${encodeURIComponent(name)}`}>
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-shadow cursor-pointer text-center"
      >
        <div
          className={`w-16 h-16 bg-gradient-to-br ${color} rounded-full flex items-center justify-center text-3xl mx-auto mb-3`}
        >
          {icon}
        </div>
        <h3 className="font-semibold mb-1">{name}</h3>
        <p className="text-sm text-gray-500">{courses} courses</p>
      </motion.div>
    </Link>
  );
}
