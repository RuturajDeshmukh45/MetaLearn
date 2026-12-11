import { Link } from "react-router";
import { Star, Users, Clock } from "lucide-react";
import { motion } from "motion/react";

interface CourseCardProps {
  id: string;
  title: string;
  instructor: string;
  rating: number;
  students: number;
  price: number;
  image: string;
  category: string;
  level: string;
  duration: string;
}

export function CourseCard({
  id,
  title,
  instructor,
  rating,
  students,
  price,
  image,
  category,
  level,
  duration,
}: CourseCardProps) {
  return (
    <Link to={`/courses/${id}`}>
      <motion.div
        whileHover={{ y: -8 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow h-full flex flex-col"
      >
        {/* Image */}
        <div className="relative overflow-hidden h-48">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover transform hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full text-sm font-semibold text-blue-600">
            ${price}
          </div>
          <div className="absolute top-3 left-3 bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
            {category}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex-1 flex flex-col">
          <h3 className="font-bold text-lg mb-2 line-clamp-2 hover:text-blue-600 transition-colors">
            {title}
          </h3>
          <p className="text-sm text-gray-600 mb-3">{instructor}</p>

          <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
            <div className="flex items-center gap-1">
              <Clock size={16} />
              <span>{duration}</span>
            </div>
            <div className="bg-gray-200 px-2 py-1 rounded text-xs font-medium">
              {level}
            </div>
          </div>

          <div className="flex items-center justify-between mt-auto pt-3 border-t">
            <div className="flex items-center gap-1">
              <Star className="fill-yellow-400 text-yellow-400" size={16} />
              <span className="font-semibold text-sm">{rating}</span>
              <span className="text-gray-500 text-xs">
                ({(students / 1000).toFixed(0)}k)
              </span>
            </div>
            <div className="flex items-center gap-1 text-gray-500 text-xs">
              <Users size={14} />
              <span>{(students / 1000).toFixed(0)}k students</span>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
