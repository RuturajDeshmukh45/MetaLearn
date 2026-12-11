import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart, ShoppingCart, Trash2, Star, Users, BookOpen, ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { wishlistApi, cartApi } from "../lib/api";
import { toast } from "sonner";

export function WishlistPage() {
  const [wishlist, setWishlist] = useState<any[]>([]);

  useEffect(() => { setWishlist(wishlistApi.get()); }, []);

  const removeFromWishlist = (courseId: string) => {
    const updated = wishlistApi.remove(courseId);
    setWishlist(updated);
    window.dispatchEvent(new Event('wishlist:updated'));
    toast.success("Removed from wishlist");
  };

  const moveToCart = (course: any) => {
    cartApi.add(course);
    window.dispatchEvent(new Event('cart:updated'));
    wishlistApi.remove(course.id);
    setWishlist(wishlistApi.get());
    window.dispatchEvent(new Event('wishlist:updated'));
    toast.success("✅ Moved to cart!");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold flex items-center gap-3"><Heart size={32} className="fill-white" /> My Wishlist</h1>
          <p className="text-white/80 mt-1">{wishlist.length} saved course{wishlist.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {wishlist.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-md p-16 text-center">
            <Heart className="mx-auto text-gray-300 mb-4" size={64} />
            <h2 className="text-2xl font-bold text-gray-600 mb-2">Your wishlist is empty</h2>
            <p className="text-gray-500 mb-6">Save courses you love to your wishlist and enroll later</p>
            <Link to="/courses" className="inline-flex items-center gap-2 px-8 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors">
              Browse Courses <ArrowRight size={18} />
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {wishlist.map((course, i) => (
                <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.05 }} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow group">
                  <div className="relative overflow-hidden">
                    <img src={course.thumbnail || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&q=80"}
                      alt={course.title} className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300" />
                    <button onClick={() => removeFromWishlist(course.id)}
                      className="absolute top-3 right-3 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg">
                      <Heart size={16} className="fill-white" />
                    </button>
                    <div className="absolute top-3 left-3">
                      <span className="bg-yellow-500 text-black px-2 py-0.5 rounded text-xs font-semibold">Saved</span>
                    </div>
                  </div>

                  <div className="p-5">
                    <Link to={`/courses/${course.id}`} className="font-bold text-gray-900 hover:text-blue-600 transition-colors line-clamp-2 mb-2 block">{course.title}</Link>
                    <div className="flex items-center gap-3 text-sm text-gray-500 mb-3">
                      <span className="flex items-center gap-1"><Star size={14} className="fill-yellow-400 text-yellow-400" />{Number(course.rating || 4.5).toFixed(1)}</span>
                      <span className="flex items-center gap-1"><Users size={14} />{(course.totalStudents || 0).toLocaleString()}</span>
                      <span className="flex items-center gap-1"><BookOpen size={14} />{course.level || "Beginner"}</span>
                    </div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-bold">${Number(course.price || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => moveToCart(course)}
                        className="flex-1 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 text-sm">
                        <ShoppingCart size={16} /> Add to Cart
                      </button>
                      <button onClick={() => removeFromWishlist(course.id)}
                        className="px-3 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-red-50 hover:border-red-300 hover:text-red-600 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}