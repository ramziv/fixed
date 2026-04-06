import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { updateOrderStatus, deleteOrder } from "../features/orders/ordersSlice";
import { productsData } from "../data/products";

function parsePrice(priceStr) {
  if (!priceStr) return 0;
  return parseInt(priceStr.toString().replace(/[^0-9]/g, ""), 10) || 0;
}

const TABS = ["Overview", "Orders", "Products", "Customers"];

export default function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const orders = useSelector((state) => state.orders.orders);
  const [activeTab, setActiveTab] = useState("Overview");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  // Auth guard
  React.useEffect(() => {
    if (!user) navigate("/login");
    else if (!user.isAdmin) navigate("/profile");
  }, [user, navigate]);

  if (!user || !user.isAdmin) return null;

  // ── Stats ──────────────────────────────────────────────────
  const totalRevenue = orders.reduce((s, o) => s + (o.total || 0), 0);
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const shippedOrders = orders.filter((o) => o.status === "shipped").length;
  const deliveredOrders = orders.filter((o) => o.status === "delivered").length;

  // unique customers
  const uniqueCustomers = [...new Set(orders.map((o) => o.username))];

  // top products by order count
  const productCount = {};
  orders.forEach((o) => o.items?.forEach((item) => {
    productCount[item.id] = (productCount[item.id] || 0) + 1;
  }));
  const topProducts = Object.entries(productCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, count]) => ({ ...productsData.find((p) => p.id === id), count }))
    .filter(Boolean);

  // ── Filtered orders ────────────────────────────────────────
  const filteredOrders = orders.filter((o) => {
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const matchSearch =
      search === "" ||
      o.username?.toLowerCase().includes(search.toLowerCase()) ||
      String(o.id).includes(search) ||
      o.customerInfo?.name?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  }).slice().reverse();

  const statusColors = {
    pending: "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30",
    shipped: "bg-blue-500/20 text-blue-400 border border-blue-500/30",
    delivered: "bg-green-500/20 text-green-400 border border-green-500/30",
    cancelled: "bg-red-500/20 text-red-400 border border-red-500/30",
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Sidebar + Main layout */}
      <div className="flex">

        {/* Sidebar */}
        <aside className="w-64 min-h-screen bg-black/80 border-r border-white/5 flex flex-col fixed top-0 left-0 z-30 pt-0">
          <div className="px-6 py-5 border-b border-white/5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-purple-600 flex items-center justify-center font-black text-lg">T</div>
            <div>
              <p className="font-bold text-white text-sm">Titan Supps</p>
              <p className="text-purple-400 text-xs">Admin Panel</p>
            </div>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-1">
            {TABS.map((tab) => {
              const icons = { Overview: "📊", Orders: "📦", Products: "🏋️", Customers: "👥" };
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all font-medium text-sm ${
                    activeTab === tab
                      ? "bg-purple-600/30 text-purple-300 border border-purple-500/30"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span>{icons[tab]}</span>
                  {tab}
                </button>
              );
            })}
          </nav>

          <div className="px-4 pb-6">
            <button
              onClick={() => navigate("/")}
              className="w-full px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white text-sm transition flex items-center gap-2"
            >
              ← Back to Store
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="ml-64 flex-1 p-8 min-h-screen">

          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-black text-white">{activeTab}</h1>
              <p className="text-gray-500 text-sm mt-1">
                Welcome back, <span className="text-purple-400">{user.username}</span>
              </p>
            </div>
            <div className="text-right text-sm text-gray-500">
              {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </div>
          </div>

          {/* ── OVERVIEW TAB ── */}
          {activeTab === "Overview" && (
            <div className="space-y-8">
              {/* Stat Cards */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-5">
                {[
                  { label: "Total Revenue", value: `${totalRevenue.toLocaleString()} DA`, icon: "💰", color: "from-yellow-600/20 to-yellow-500/5", border: "border-yellow-500/20", text: "text-yellow-400" },
                  { label: "Total Orders", value: orders.length, icon: "📦", color: "from-blue-600/20 to-blue-500/5", border: "border-blue-500/20", text: "text-blue-400" },
                  { label: "Customers", value: uniqueCustomers.length, icon: "👥", color: "from-purple-600/20 to-purple-500/5", border: "border-purple-500/20", text: "text-purple-400" },
                  { label: "Pending Orders", value: pendingOrders, icon: "⏳", color: "from-orange-600/20 to-orange-500/5", border: "border-orange-500/20", text: "text-orange-400" },
                ].map((stat) => (
                  <div key={stat.label} className={`bg-gradient-to-br ${stat.color} border ${stat.border} rounded-2xl p-5`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl">{stat.icon}</span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full bg-white/5 ${stat.text}`}>
                        LIVE
                      </span>
                    </div>
                    <p className={`text-2xl font-black ${stat.text}`}>{stat.value}</p>
                    <p className="text-gray-400 text-sm mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Order Status Breakdown */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
                  <h3 className="font-bold text-lg mb-5 text-white">Order Status Breakdown</h3>
                  <div className="space-y-4">
                    {[
                      { label: "Pending", count: pendingOrders, color: "bg-yellow-400", total: orders.length },
                      { label: "Shipped", count: shippedOrders, color: "bg-blue-400", total: orders.length },
                      { label: "Delivered", count: deliveredOrders, color: "bg-green-400", total: orders.length },
                      { label: "Cancelled", count: orders.filter(o => o.status === "cancelled").length, color: "bg-red-400", total: orders.length },
                    ].map((s) => (
                      <div key={s.label}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-300">{s.label}</span>
                          <span className="text-gray-400">{s.count} / {s.total}</span>
                        </div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${s.color} rounded-full transition-all duration-700`}
                            style={{ width: s.total ? `${(s.count / s.total) * 100}%` : "0%" }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Products */}
                <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
                  <h3 className="font-bold text-lg mb-5 text-white">Top Selling Products</h3>
                  {topProducts.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No sales data yet</p>
                  ) : (
                    <div className="space-y-3">
                      {topProducts.map((p, i) => (
                        <div key={p.id} className="flex items-center gap-3">
                          <span className="text-gray-600 font-bold w-5 text-right text-sm">#{i + 1}</span>
                          <img src={p.img} alt={p.name} className="w-10 h-10 object-contain rounded-lg bg-white/5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate text-white">{p.name}</p>
                            <p className="text-xs text-gray-500">{p.price}</p>
                          </div>
                          <span className="bg-purple-500/20 text-purple-300 text-xs px-2 py-0.5 rounded-full font-semibold">
                            {p.count}x
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Orders Preview */}
              <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg text-white">Recent Orders</h3>
                  <button onClick={() => setActiveTab("Orders")} className="text-purple-400 text-sm hover:text-purple-300 transition">
                    View All →
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No orders yet</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-gray-500 border-b border-white/5">
                          <th className="text-left pb-3 font-medium">Order ID</th>
                          <th className="text-left pb-3 font-medium">Customer</th>
                          <th className="text-left pb-3 font-medium">Total</th>
                          <th className="text-left pb-3 font-medium">Status</th>
                          <th className="text-left pb-3 font-medium">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {orders.slice().reverse().slice(0, 5).map((order) => (
                          <tr key={order.id} className="hover:bg-white/[0.02] transition">
                            <td className="py-3 text-gray-400 font-mono text-xs">#{String(order.id).slice(-6)}</td>
                            <td className="py-3 font-medium">{order.customerInfo?.name || order.username}</td>
                            <td className="py-3 text-yellow-400 font-bold">{(order.total || 0).toLocaleString()} DA</td>
                            <td className="py-3">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColors[order.status] || statusColors.pending}`}>
                                {order.status}
                              </span>
                            </td>
                            <td className="py-3 text-gray-500 text-xs">{new Date(order.date).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── ORDERS TAB ── */}
          {activeTab === "Orders" && (
            <div className="space-y-6">
              {/* Filters */}
              <div className="flex flex-wrap gap-4">
                <input
                  type="text"
                  placeholder="Search by name, ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 min-w-[200px] px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-sm"
                />
                <div className="flex gap-2">
                  {["all", "pending", "shipped", "delivered", "cancelled"].map((s) => (
                    <button
                      key={s}
                      onClick={() => setStatusFilter(s)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition capitalize ${
                        statusFilter === s
                          ? "bg-purple-600 text-white"
                          : "bg-white/5 text-gray-400 hover:bg-white/10"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-12 text-center">
                  <p className="text-5xl mb-3">📭</p>
                  <p className="text-gray-500">No orders found</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredOrders.map((order) => (
                    <div key={order.id} className="bg-white/[0.03] border border-white/5 hover:border-white/10 rounded-2xl p-5 transition">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="font-mono text-xs text-gray-500">#{String(order.id).slice(-6)}</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColors[order.status] || statusColors.pending}`}>
                              {order.status}
                            </span>
                          </div>
                          <p className="font-bold text-white">{order.customerInfo?.name || order.username}</p>
                          <p className="text-gray-500 text-sm">{order.customerInfo?.phone} • {order.customerInfo?.address}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {order.items?.map((item) => (
                              <div key={item.id} className="flex items-center gap-1.5 bg-white/5 rounded-lg px-2 py-1">
                                <img src={item.img} alt={item.name} className="w-6 h-6 object-contain" />
                                <span className="text-xs text-gray-300 truncate max-w-[120px]">{item.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-yellow-400 font-black text-xl">{(order.total || 0).toLocaleString()} DA</p>
                          <p className="text-gray-500 text-xs mt-1">{new Date(order.date).toLocaleString()}</p>
                          {/* Status Updater */}
                          <div className="mt-3 flex gap-2 justify-end flex-wrap">
                            {["pending", "shipped", "delivered", "cancelled"].map((s) => (
                              <button
                                key={s}
                                onClick={() => dispatch(updateOrderStatus({ id: order.id, status: s }))}
                                disabled={order.status === s}
                                className={`px-3 py-1 rounded-lg text-xs font-semibold transition capitalize ${
                                  order.status === s
                                    ? "bg-white/10 text-gray-600 cursor-default"
                                    : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                                }`}
                              >
                                {s}
                              </button>
                            ))}
                            <button
                              onClick={() => dispatch(deleteOrder(order.id))}
                              className="px-3 py-1 rounded-lg text-xs font-semibold bg-red-500/10 text-red-400 hover:bg-red-500/20 transition"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── PRODUCTS TAB ── */}
          {activeTab === "Products" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
                {["burn","mass","perform"].map((cat) => {
                  const count = productsData.filter(p => p.category === cat).length;
                  return (
                    <div key={cat} className="bg-white/[0.03] border border-white/5 rounded-xl p-4 text-center">
                      <p className="text-2xl font-black text-yellow-400">{count}</p>
                      <p className="text-gray-500 text-sm capitalize">{cat} products</p>
                    </div>
                  );
                })}
                <div className="bg-white/[0.03] border border-white/5 rounded-xl p-4 text-center">
                  <p className="text-2xl font-black text-purple-400">{productsData.length}</p>
                  <p className="text-gray-500 text-sm">Total Products</p>
                </div>
              </div>

              {["burn", "mass", "perform"].map((cat) => (
                <div key={cat} className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
                  <h3 className="font-bold text-lg mb-4 text-white capitalize">
                    {cat === "burn" ? "🔥 Fat Burners" : cat === "mass" ? "💪 Mass Gainers" : "⚡ Performance"}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {productsData.filter(p => p.category === cat).map((product) => {
                      const soldCount = productCount[product.id] || 0;
                      return (
                        <div key={product.id} className="flex items-center gap-3 bg-white/[0.03] border border-white/5 rounded-xl p-3 hover:border-white/10 transition">
                          <img src={product.img} alt={product.name} className="w-12 h-12 object-contain rounded-lg bg-black/40" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-white truncate">{product.name}</p>
                            <p className="text-yellow-400 text-xs font-bold">{product.price}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-xs text-gray-500">sold</span>
                            <p className="text-white font-bold text-sm">{soldCount}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── CUSTOMERS TAB ── */}
          {activeTab === "Customers" && (
            <div className="space-y-4">
              {uniqueCustomers.length === 0 ? (
                <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-12 text-center">
                  <p className="text-5xl mb-3">👥</p>
                  <p className="text-gray-500">No customers yet</p>
                </div>
              ) : (
                uniqueCustomers.map((username) => {
                  const userOrders = orders.filter(o => o.username === username);
                  const totalSpent = userOrders.reduce((s, o) => s + (o.total || 0), 0);
                  const lastOrder = userOrders.slice().sort((a, b) => b.date - a.date)[0];
                  return (
                    <div key={username} className="bg-white/[0.03] border border-white/5 hover:border-white/10 rounded-2xl p-5 flex items-center gap-5 transition">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center font-black text-xl text-white flex-shrink-0">
                        {username?.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-white text-lg">{username}</p>
                        <p className="text-gray-500 text-sm">
                          {userOrders.length} order{userOrders.length !== 1 ? "s" : ""} •
                          Last order: {lastOrder ? new Date(lastOrder.date).toLocaleDateString() : "—"}
                        </p>
                        {lastOrder?.customerInfo && (
                          <p className="text-gray-600 text-xs mt-0.5">
                            📞 {lastOrder.customerInfo.phone} • 📍 {lastOrder.customerInfo.address}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-yellow-400 font-black text-xl">{totalSpent.toLocaleString()} DA</p>
                        <p className="text-gray-500 text-xs">total spent</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
