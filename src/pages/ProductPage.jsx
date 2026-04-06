import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { productsData } from "../data/products";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../features/cart/cartSlice";

export default function ProductPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const product = productsData.find((p) => p.id === id);
  const cart = useSelector((state) => state.cart.items);
  const inCart = cart.some((item) => item.id === id);

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">
        <div className="text-center">
          <p className="text-5xl mb-4">😕</p>
          <h2 className="text-2xl font-bold text-gray-400 mb-4">Product not found</h2>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-2 bg-yellow-500 text-black font-bold rounded-xl hover:bg-yellow-400 transition"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white p-6">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 text-yellow-400 hover:text-yellow-300 flex items-center gap-2 transition"
        >
          ← Back
        </button>
        <div className="bg-white/5 border border-white/10 p-8 rounded-2xl shadow-lg flex flex-col md:flex-row gap-8">
          <div className="flex items-center justify-center bg-black/30 rounded-xl p-6 md:w-80">
            <img src={product.img} alt={product.name} className="max-h-64 object-contain" />
          </div>
          <div className="flex-1">
            <span className="text-xs uppercase tracking-widest text-yellow-500 font-semibold">
              {product.category}
            </span>
            <h1 className="text-3xl font-bold text-yellow-400 mt-1">{product.name}</h1>
            <p className="mt-2 text-2xl font-black text-white">{product.price}</p>
            <p className="mt-4 text-gray-300 leading-relaxed">{product.desc}</p>

            <div className="mt-6 space-y-3">
              <div className="bg-white/5 rounded-xl p-4">
                <h3 className="font-bold text-yellow-300 mb-1">Why use it?</h3>
                <p className="text-gray-300 text-sm">Quality ingredients formulated to support your specific fitness goals and maximize performance.</p>
              </div>
              <div className="bg-white/5 rounded-xl p-4">
                <h3 className="font-bold text-yellow-300 mb-1">Who needs it?</h3>
                <p className="text-gray-300 text-sm">Athletes, gym-goers, and anyone who wants to improve recovery, performance, and results.</p>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => { if (!inCart) dispatch(addToCart(product)); }}
                disabled={inCart}
                className={`flex-1 px-6 py-3 rounded-xl font-bold transition ${
                  inCart
                    ? "bg-green-600/40 text-green-300 cursor-default"
                    : "bg-yellow-500 hover:bg-yellow-400 text-black hover:shadow-[0_0_20px_rgba(255,215,0,0.4)]"
                }`}
              >
                {inCart ? "✅ In Cart" : "Add to Cart 🛒"}
              </button>
              <button
                onClick={() => navigate("/cart")}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition"
              >
                View Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
