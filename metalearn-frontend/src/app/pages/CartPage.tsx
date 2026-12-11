import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ShoppingCart, Trash2, ArrowRight, Tag, Star, Users, ShoppingBag, CheckCircle2, X } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { cartApi, coursesApi, notificationsApi } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";

export function CartPage() {
  const [cart, setCart] = useState<any[]>([]);
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [showCheckoutPopup, setShowCheckoutPopup] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { setCart(cartApi.get()); }, []);

  const removeFromCart = (courseId: string) => {
    const updated = cartApi.remove(courseId);
    setCart(updated);
    window.dispatchEvent(new Event('cart:updated'));
    toast.success("Removed from cart");
  };

  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === "META20") { setDiscount(20); toast.success("🎉 Coupon applied! 20% off"); }
    else if (coupon.trim().toUpperCase() === "LEARN50") { setDiscount(50); toast.success("🎉 Coupon applied! 50% off"); }
    else toast.error("Invalid coupon code");
  };

  const subtotal = cart.reduce((s, c) => s + (Number(c.price) || 0), 0);
  const discountAmt = (subtotal * discount) / 100;
  const total = subtotal - discountAmt;

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setPurchasing(true);
    try {
      for (const course of cart) {
        // Fire enrollment request notification to instructor
        notificationsApi.add({
          type: 'enrollment_request',
          courseId: course.id,
          courseTitle: course.title,
          userId: user?.id,
          userName: `${user?.firstName} ${user?.lastName}`,
          userEmail: user?.email,
          userAvatar: user?.avatar,
          status: 'pending',
          message: `${user?.firstName} ${user?.lastName} wants to enroll in "${course.title}"`,
        });
      }
      cartApi.clear();
      setCart([]);
      window.dispatchEvent(new Event('cart:updated'));
      window.dispatchEvent(new Event('notifications:updated'));
      setShowCheckoutPopup(true);
    } catch (err: any) {
      toast.error(err.message || "Checkout failed");
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Success Popup */}
      <AnimatePresence>
        {showCheckoutPopup && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8 }}
              className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="text-green-500" size={40} />
              </div>
              <h2 className="text-2xl font-bold mb-2">Request Sent!</h2>
              <p className="text-gray-600 mb-6">Your enrollment request has been sent to the instructor for approval. You'll get access to the course videos once approved.</p>
              <div className="flex gap-3">
                <button onClick={() => { setShowCheckoutPopup(false); navigate("/my-learning"); }}
                  className="flex-1 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors">
                  Go to My Learning
                </button>
                <button onClick={() => setShowCheckoutPopup(false)}
                  className="flex-1 py-3 border border-gray-300 font-semibold rounded-xl hover:bg-gray-50 transition-colors">
                  Continue Shopping
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold flex items-center gap-3"><ShoppingCart size={32} /> Shopping Cart</h1>
          <p className="text-white/80 mt-1">{cart.length} course{cart.length !== 1 ? "s" : ""} in cart</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {cart.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-md p-16 text-center">
            <ShoppingBag className="mx-auto text-gray-300 mb-4" size={64} />
            <h2 className="text-2xl font-bold text-gray-600 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-6">Explore courses and add them to your cart</p>
            <Link to="/courses" className="inline-flex items-center gap-2 px-8 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors">
              Browse Courses <ArrowRight size={18} />
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              <AnimatePresence>
                {cart.map((course, i) => (
                  <motion.div key={course.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: i * 0.05 }} className="bg-white rounded-xl shadow-md overflow-hidden flex gap-4 p-4 hover:shadow-lg transition-shadow">
                    <img src={course.thumbnail || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=300&q=80"}
                      alt={course.title} className="w-28 h-20 object-cover rounded-lg flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <Link to={`/courses/${course.id}`} className="font-semibold text-gray-900 hover:text-blue-600 transition-colors line-clamp-2">{course.title}</Link>
                      <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                        <span className="flex items-center gap-1"><Star size={14} className="fill-yellow-400 text-yellow-400" />{Number(course.rating || 4.5).toFixed(1)}</span>
                        <span className="flex items-center gap-1"><Users size={14} />{(course.totalStudents || 0).toLocaleString()} students</span>
                      </div>
                      <span className="inline-block mt-1 px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-full">{course.level || "Beginner"}</span>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <span className="text-xl font-bold text-gray-900">${Number(course.price || 0).toFixed(2)}</span>
                      <button onClick={() => removeFromCart(course.id)}
                        className="flex items-center gap-1 text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded-lg transition-colors text-sm">
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Summary */}
            <div className="space-y-4">
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold mb-4">Order Summary</h2>
                <div className="space-y-2 mb-4 text-sm">
                  <div className="flex justify-between"><span className="text-gray-600">Subtotal ({cart.length} items)</span><span>${subtotal.toFixed(2)}</span></div>
                  {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount ({discount}%)</span><span>-${discountAmt.toFixed(2)}</span></div>}
                  <div className="border-t pt-2 flex justify-between font-bold text-lg"><span>Total</span><span>${total.toFixed(2)}</span></div>
                </div>

                <button onClick={handleCheckout} disabled={purchasing}
                  className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 text-lg">
                  {purchasing ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><ArrowRight size={20} /> Checkout</>}
                </button>

                <p className="text-xs text-gray-400 text-center mt-3">Your enrollment request will be sent to instructor for approval</p>
              </div>

              {/* Coupon */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2"><Tag size={16} /> Coupon Code</h3>
                <div className="flex gap-2">
                  <input type="text" value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="Enter code (e.g. META20)"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                  <button onClick={applyCoupon} className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium">Apply</button>
                </div>
                <p className="text-xs text-gray-400 mt-2">Try: META20 or LEARN50</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}