import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";
import { useNavigate, Link } from "react-router-dom";

export default function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const orders = useSelector((state) => state.orders.orders);
  const cartItems = useSelector((state) => state.cart.items);

  React.useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  if (!user) return null;

  const userOrders = orders.filter((o) => o.username === user.username);
  const joinDate = user.joinDate
    ? new Date(user.joinDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "Unknown";

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white px-4 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header Card */}
        <div className="bg-black/60 border border-yellow-500/20 rounded-2xl p-8 mb-6 flex flex-col md:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-4xl font-black text-black shadow-lg shadow-yellow-500/30">
            {user.username?.charAt(0).toUpperCase()}
          </div>
          <div className="text-center md:text-left flex-1">
            <h2 className="text-3xl font-bold text-yellow-400">
              {user.username} {user.isAdmin && <span className="text-sm bg-yellow-500 text-black px-2 py-0.5 rounded-full ml-2">ADMIN</span>}
            </h2>
            <p className="text-gray-400 mt-1">Member since {joinDate}</p>
          </div>
          <div className="flex gap-3">
            {user.isAdmin && (
              <Link
                to="/dashboard"
                className="px-5 py-2 bg-yellow-500 text-black font-bold rounded-lg hover:bg-yellow-400 transition"
              >
                Dashboard
              </Link>
            )}
            <button
              onClick={handleLogout}
              className="px-5 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-500 transition"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {[
            { label: "Orders Placed", value: userOrders.length, color: "text-yellow-400" },
            { label: "Items in Cart", value: cartItems.length, color: "text-blue-400" },
            { label: "Total Spent", value: `${userOrders.reduce((sum, o) => sum + (o.total || 0), 0).toLocaleString()} DA`, color: "text-green-400" },
          ].map((stat) => (
            <div key={stat.label} className="bg-black/60 border border-white/10 rounded-xl p-5 text-center">
              <div className={`text-2xl font-black ${stat.color}`}>{stat.value}</div>
              <div className="text-gray-400 text-sm mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Recent Orders */}
        <div className="bg-black/60 border border-white/10 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-yellow-400 mb-4">Recent Orders</h3>
          {userOrders.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <p className="text-4xl mb-3">🛒</p>
              <p>No orders yet. Start shopping!</p>
              <Link to="/" className="mt-3 inline-block px-5 py-2 bg-yellow-500 text-black rounded-lg font-bold hover:bg-yellow-400 transition">
                Shop Now
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {userOrders.slice().reverse().map((order) => (
                <div key={order.id} className="bg-white/5 rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <p className="font-semibold">Order #{order.id}</p>
                    <p className="text-gray-400 text-sm">{new Date(order.date).toLocaleDateString()}</p>
                    <p className="text-sm text-gray-300">{order.items?.length} items</p>
                  </div>
                  <div className="text-right">
                    <p className="text-yellow-400 font-bold">{(order.total || 0).toLocaleString()} DA</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      order.status === "delivered" ? "bg-green-500/20 text-green-400" :
                      order.status === "shipped" ? "bg-blue-500/20 text-blue-400" :
                      "bg-yellow-500/20 text-yellow-400"
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
