import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { removeFromCart, clearCart } from "../features/cart/cartSlice";
import { placeOrder } from "../features/orders/ordersSlice";
import { useNavigate, Link } from "react-router-dom";

function parsePrice(priceStr) {
  if (!priceStr) return 0;
  return parseInt(priceStr.toString().replace(/[^0-9]/g, ""), 10) || 0;
}

export default function Cart() {
  const cart = useSelector((state) => state.cart.items ?? []);
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [ordered, setOrdered] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: user?.username || "", phone: "", address: "" });
  const [formError, setFormError] = useState("");

  const total = cart.reduce((sum, item) => sum + parsePrice(item.price), 0);

  const handleCheckout = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    setShowForm(true);
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      setFormError("Please fill all fields.");
      return;
    }
    dispatch(placeOrder({
      items: cart,
      total,
      username: user.username,
      customerInfo: form,
    }));
    dispatch(clearCart());
    setOrdered(true);
    setShowForm(false);
  };

  if (ordered) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white px-4">
        <div className="text-center bg-black/60 border border-green-500/30 p-10 rounded-2xl max-w-md">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-3xl font-bold text-green-400 mb-2">Order Placed!</h2>
          <p className="text-gray-400 mb-6">Thank you for your purchase. We'll contact you soon.</p>
          <Link to="/" className="px-6 py-3 bg-yellow-500 text-black font-bold rounded-xl hover:bg-yellow-400 transition">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (!Array.isArray(cart) || cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white px-4">
        <div className="text-center">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold text-gray-400 mb-4">Your cart is empty</h2>
          <Link to="/" className="px-6 py-3 bg-yellow-500 text-black font-bold rounded-xl hover:bg-yellow-400 transition">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 min-h-screen bg-gray-900 text-white">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-4xl font-bold mb-8 text-yellow-400">Your Cart</h2>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Items */}
          <div className="flex-1 space-y-4">
            {cart.map((item) => (
              <div
                key={item.id}
                className="bg-black/50 border border-white/10 rounded-2xl p-4 flex items-center gap-4"
              >
                <img
                  src={item.img}
                  alt={item.name}
                  className="w-20 h-20 object-contain rounded-lg bg-white/5"
                />
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{item.name}</h3>
                  <p className="text-yellow-400 font-bold text-xl">{item.price}</p>
                  <p className="text-gray-400 text-xs mt-1 line-clamp-2">{item.desc}</p>
                </div>
                <button
                  onClick={() => dispatch(removeFromCart(item.id))}
                  className="px-3 py-2 rounded-lg bg-red-600/80 text-white text-sm font-semibold hover:bg-red-500 transition"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:w-80">
            <div className="bg-black/60 border border-yellow-500/20 rounded-2xl p-6 sticky top-24">
              <h3 className="text-xl font-bold text-yellow-400 mb-4">Order Summary</h3>
              <div className="space-y-2 mb-4">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-400 truncate max-w-[160px]">{item.name}</span>
                    <span className="text-white font-semibold">{item.price}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-white/10 pt-4 mb-6">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-yellow-400">{total.toLocaleString()} DA</span>
                </div>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full py-3 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-xl transition hover:shadow-[0_0_20px_rgba(255,215,0,0.4)]"
              >
                Checkout
              </button>
              <button
                onClick={() => dispatch(clearCart())}
                className="w-full mt-3 py-2 bg-white/5 hover:bg-white/10 text-gray-400 text-sm rounded-xl transition"
              >
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
          <div className="bg-gray-900 border border-yellow-500/30 rounded-2xl p-8 w-full max-w-md">
            <h3 className="text-2xl font-bold text-yellow-400 mb-6">Delivery Details</h3>
            {formError && (
              <p className="text-red-400 text-sm mb-4 bg-red-500/10 px-3 py-2 rounded-lg">{formError}</p>
            )}
            <form onSubmit={handlePlaceOrder} className="space-y-4">
              <input
                type="text"
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full p-3 rounded-lg bg-black/60 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full p-3 rounded-lg bg-black/60 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <textarea
                placeholder="Delivery Address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                rows={3}
                className="w-full p-3 rounded-lg bg-black/60 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none"
              />
              <div className="border-t border-white/10 pt-3 flex justify-between items-center">
                <span className="text-gray-400">Total:</span>
                <span className="text-yellow-400 font-black text-xl">{total.toLocaleString()} DA</span>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-xl transition"
                >
                  Place Order ✅
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
